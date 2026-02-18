"use client";

import { useCallback, useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  opacity: number;
}

interface FlameEffectProps {
  width?: number;
  height?: number;
  intensity?: number;
  flickerSpeed?: number;
  className?: string;
  velocityX?: number;
  velocityY?: number;
}

const COLORS = [
  { r: 255, g: 255, b: 220 }, // white-hot core
  { r: 255, g: 220, b: 80 }, // bright yellow
  { r: 255, g: 160, b: 20 }, // orange
  { r: 255, g: 80, b: 10 }, // red-orange
  { r: 200, g: 30, b: 0 }, // deep red
];

function lerpColor(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number },
  t: number,
) {
  return {
    r: Math.round(c1.r + (c2.r - c1.r) * t),
    g: Math.round(c1.g + (c2.g - c1.g) * t),
    b: Math.round(c1.b + (c2.b - c1.b) * t),
  };
}

function getFlameColor(lifeRatio: number) {
  const idx = lifeRatio * (COLORS.length - 1);
  const low = Math.floor(idx);
  const high = Math.min(low + 1, COLORS.length - 1);
  const t = idx - low;
  return lerpColor(COLORS[low], COLORS[high], t);
}

export default function FlameEffect({
  width = 40,
  height = 60,
  intensity = 1,
  flickerSpeed = 1,
  className = "",
  velocityX = 0,
  velocityY = 0,
}: FlameEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef(0);

  const spawnParticle = useCallback(
    (baseX: number, baseY: number, velX: number): Particle => {
      const spread = width * 0.15;
      const maxLife = 20 + Math.random() * 25;
      return {
        x: baseX + (Math.random() - 0.5) * spread,
        y: baseY,
        vx: (Math.random() - 0.5) * 0.8 - velX * 0.03,
        vy: -(1.5 + Math.random() * 2.0) * intensity,
        life: 0,
        maxLife,
        size: (3 + Math.random() * 4) * intensity,
        opacity: 0.8 + Math.random() * 0.2,
      };
    },
    [width, intensity],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr =
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const baseX = width / 2;
    const baseY = height * 0.85;

    const animate = () => {
      timeRef.current += 0.016 * flickerSpeed;
      ctx.clearRect(0, 0, width, height);

      // Laminar Flame Instability — flickering intensity
      const flicker =
        0.85 +
        0.15 *
          (Math.sin(timeRef.current * 12) *
            Math.sin(timeRef.current * 7.3) *
            Math.cos(timeRef.current * 3.7));

      // Spawn particles — rate varies with flicker
      const spawnCount = Math.floor(2 * intensity * (0.7 + flicker * 0.3));
      for (let i = 0; i < spawnCount; i++) {
        particlesRef.current.push(spawnParticle(baseX, baseY, velocityX));
      }

      // Wake effect: cursor velocity biases particle drift
      const wakeStrength = Math.min(Math.abs(velocityX), 15);
      const oxygenFactor = Math.max(0.3, 1 - wakeStrength / 20);

      // Update & draw particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life > p.maxLife) continue;

        const lifeRatio = p.life / p.maxLife;

        // Wind / wake effect on particles
        p.vx += (Math.random() - 0.5) * 0.3;
        p.vx -= velocityX * 0.005;
        p.vy *= 0.98;
        p.x += p.vx;
        p.y += p.vy;

        // Oxygen starvation: at high speed, head thins, tail brightens
        const sizeMul =
          lifeRatio < 0.3
            ? oxygenFactor * (0.6 + lifeRatio * 1.3)
            : 1 - (lifeRatio - 0.3) * 0.8;
        const currentSize = Math.max(0.5, p.size * sizeMul * flicker);

        // Color from life ratio
        const color = getFlameColor(lifeRatio);
        const alpha =
          p.opacity *
          (1 - lifeRatio) *
          flicker *
          (lifeRatio < 0.3 ? oxygenFactor : 1 + (1 - oxygenFactor) * 0.5);

        // Glow layer
        const gradient = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          currentSize * 2,
        );
        gradient.addColorStop(
          0,
          `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`,
        );
        gradient.addColorStop(
          0.4,
          `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.5})`,
        );
        gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, currentSize * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        alive.push(p);
      }
      particlesRef.current = alive;

      // Central glow core
      const coreGlow = ctx.createRadialGradient(
        baseX,
        baseY - 6,
        0,
        baseX,
        baseY - 6,
        12 * intensity * flicker,
      );
      coreGlow.addColorStop(0, `rgba(255, 240, 180, ${0.6 * flicker})`);
      coreGlow.addColorStop(0.5, `rgba(255, 180, 50, ${0.2 * flicker})`);
      coreGlow.addColorStop(1, "rgba(255, 100, 0, 0)");
      ctx.beginPath();
      ctx.arc(baseX, baseY - 6, 12 * intensity * flicker, 0, Math.PI * 2);
      ctx.fillStyle = coreGlow;
      ctx.fill();

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      particlesRef.current = [];
    };
  }, [
    width,
    height,
    intensity,
    flickerSpeed,
    velocityX,
    velocityY,
    spawnParticle,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        pointerEvents: "none",
      }}
    />
  );
}
