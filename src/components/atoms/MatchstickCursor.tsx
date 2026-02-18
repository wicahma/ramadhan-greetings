"use client";

import { useCallback, useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  opacity: number;
}

interface MatchstickCursorProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  onPositionChange?: (x: number, y: number) => void;
}

const TRAIL_MAX_AGE = 12;
const TRAIL_SPAWN_INTERVAL = 2;

export default function MatchstickCursor({
  containerRef,
  onPositionChange,
}: MatchstickCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const prevPosRef = useRef({ x: -100, y: -100 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const trailRef = useRef<TrailPoint[]>([]);
  const frameCountRef = useRef(0);
  const animFrameRef = useRef(0);
  const particlesRef = useRef<
    {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
    }[]
  >([]);

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      prevPosRef.current = { ...posRef.current };
      posRef.current = { x, y };
      velocityRef.current = {
        x: x - prevPosRef.current.x,
        y: y - prevPosRef.current.y,
      };

      onPositionChange?.(x, y);
    },
    [containerRef, onPositionChange],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    container.addEventListener("mousemove", onMouseMove, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("touchmove", onTouchMove);
    };
  }, [containerRef, handleMove]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = container.clientWidth * dpr;
      canvas.height = container.clientHeight * dpr;
      canvas.style.width = `${container.clientWidth}px`;
      canvas.style.height = `${container.clientHeight}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      frameCountRef.current++;
      const w = container.clientWidth;
      const h = container.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const { x, y } = posRef.current;
      const vx = velocityRef.current.x;
      const vy = velocityRef.current.y;
      const speed = Math.sqrt(vx * vx + vy * vy);
      const clampedSpeed = Math.min(speed, 30);

      // Wake effect factors
      const wakeFactor = Math.min(clampedSpeed / 15, 1);
      const oxygenFactor = Math.max(0.25, 1 - wakeFactor * 0.75);

      // Trail of vapors: spawn trail points
      if (
        frameCountRef.current % TRAIL_SPAWN_INTERVAL === 0 &&
        x > 0 &&
        y > 0
      ) {
        trailRef.current.push({
          x,
          y,
          age: 0,
          opacity: 0.5 + wakeFactor * 0.3,
        });
      }

      // Update and draw trail (vapor residue)
      const aliveTrail: TrailPoint[] = [];
      for (const tp of trailRef.current) {
        tp.age++;
        if (tp.age > TRAIL_MAX_AGE) continue;
        const t = tp.age / TRAIL_MAX_AGE;
        const alpha = tp.opacity * (1 - t) * 0.4;
        const size = 6 + t * 10;

        const gradient = ctx.createRadialGradient(
          tp.x,
          tp.y,
          0,
          tp.x,
          tp.y,
          size,
        );
        gradient.addColorStop(0, `rgba(255, 160, 40, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(255, 80, 10, ${alpha * 0.4})`);
        gradient.addColorStop(1, "rgba(255, 50, 0, 0)");
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        aliveTrail.push(tp);
      }
      trailRef.current = aliveTrail;

      // Spawn flame particles at cursor
      if (x > 0 && y > 0) {
        const spawnCount = 3 + Math.floor(wakeFactor * 2);
        for (let i = 0; i < spawnCount; i++) {
          particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 6,
            y: y - 10,
            vx: (Math.random() - 0.5) * 1.5 - vx * 0.08,
            vy: -(2 + Math.random() * 3),
            life: 0,
            maxLife: 15 + Math.random() * 15,
            size: (2.5 + Math.random() * 3) * (0.7 + wakeFactor * 0.3),
          });
        }
      }

      // Update and draw particles
      const aliveParticles: typeof particlesRef.current = [];
      for (const p of particlesRef.current) {
        p.life++;
        if (p.life > p.maxLife) continue;

        const lifeRatio = p.life / p.maxLife;
        p.vx += (Math.random() - 0.5) * 0.4;
        p.vy *= 0.97;
        p.x += p.vx;
        p.y += p.vy;

        // Oxygen starvation: head thins at high speed
        const sizeMul =
          lifeRatio < 0.3
            ? oxygenFactor * (0.5 + lifeRatio * 1.7)
            : Math.max(0, 1 - (lifeRatio - 0.3) * 1.2);
        const currentSize = Math.max(0.3, p.size * sizeMul);

        // Flicker
        const flicker =
          0.85 + 0.15 * Math.sin(frameCountRef.current * 0.5 + p.x * 0.1);

        // Color from life
        const r = 255;
        const g = Math.round(255 - lifeRatio * 200);
        const b = Math.round(Math.max(0, 100 - lifeRatio * 150));
        const alpha = (1 - lifeRatio) * 0.8 * flicker;

        const grad = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          currentSize * 2.5,
        );
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        grad.addColorStop(
          0.5,
          `rgba(${r}, ${Math.max(0, g - 50)}, ${Math.max(0, b - 30)}, ${alpha * 0.4})`,
        );
        grad.addColorStop(1, `rgba(${r}, 30, 0, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentSize * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        aliveParticles.push(p);
      }
      particlesRef.current = aliveParticles;

      // Matchstick body
      if (x > 0 && y > 0) {
        const stickAngle = Math.atan2(vy, vx) + Math.PI / 2;
        const stickLen = 28;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(speed > 2 ? stickAngle : 0);

        // Stick
        const stickGrad = ctx.createLinearGradient(0, 0, 0, stickLen);
        stickGrad.addColorStop(0, "#8B5E3C");
        stickGrad.addColorStop(1, "#6B3F22");
        ctx.beginPath();
        ctx.roundRect(-2, 2, 4, stickLen, 1);
        ctx.fillStyle = stickGrad;
        ctx.fill();

        // Match tip (charred)
        ctx.beginPath();
        ctx.arc(0, 2, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#2A1A0A";
        ctx.fill();

        ctx.restore();

        // Cursor glow halo
        const haloGrad = ctx.createRadialGradient(x, y - 12, 0, x, y - 12, 30);
        haloGrad.addColorStop(0, "rgba(255, 200, 80, 0.25)");
        haloGrad.addColorStop(0.5, "rgba(255, 130, 20, 0.08)");
        haloGrad.addColorStop(1, "rgba(255, 80, 0, 0)");
        ctx.beginPath();
        ctx.arc(x, y - 12, 30, 0, Math.PI * 2);
        ctx.fillStyle = haloGrad;
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      resizeObserver.disconnect();
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: 50 }}
    />
  );
}
