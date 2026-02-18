"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Lantern from "~/components/atoms/Lantern";
import MatchstickCursor from "~/components/atoms/MatchstickCursor";
import GreetingModal from "~/components/organisms/GreetingModal";

interface LanternData {
  id: number;
  x: number;
  ropeLength: number;
}

const LANTERNS_DESKTOP: LanternData[] = [
  { id: 0, x: 8, ropeLength: 70 },
  { id: 1, x: 22, ropeLength: 110 },
  { id: 2, x: 35, ropeLength: 55 },
  { id: 3, x: 50, ropeLength: 90 },
  { id: 4, x: 65, ropeLength: 65 },
  { id: 5, x: 78, ropeLength: 120 },
  { id: 6, x: 92, ropeLength: 80 },
];

const LANTERNS_MOBILE: LanternData[] = [
  { id: 0, x: 12, ropeLength: 50 },
  { id: 1, x: 35, ropeLength: 80 },
  { id: 2, x: 58, ropeLength: 40 },
  { id: 3, x: 82, ropeLength: 65 },
];

const LIGHT_THRESHOLD = 55;

function HomeContent() {
  const searchParams = useSearchParams();
  const recipientName = searchParams.get("name") || undefined;

  const containerRef = useRef<HTMLDivElement>(null);
  const cursorPosRef = useRef({ x: -100, y: -100 });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const LANTERNS = isMobile ? LANTERNS_MOBILE : LANTERNS_DESKTOP;

  const [statuses, setStatuses] = useState<Record<number, "off" | "lit">>(
    () => {
      const initial: Record<number, "off" | "lit"> = {};
      for (const l of LANTERNS_DESKTOP) {
        initial[l.id] = "off";
      }
      return initial;
    },
  );

  const litCount = LANTERNS.filter((l) => statuses[l.id] === "lit").length;
  const allLit = litCount === LANTERNS.length;

  const lightLantern = useCallback((id: number) => {
    setStatuses((prev) => {
      if (prev[id] === "lit") return prev;
      return { ...prev, [id]: "lit" };
    });
  }, []);

  const handleCursorMove = useCallback(
    (x: number, y: number) => {
      cursorPosRef.current = { x, y };

      if (allLit) return;

      const container = containerRef.current;
      if (!container) return;

      for (const lantern of LANTERNS) {
        if (statuses[lantern.id] === "lit") continue;

        // Calculate lantern center position in pixels
        const lanternX = (lantern.x / 100) * container.clientWidth;
        const lanternY = lantern.ropeLength + 40; // rope + half lantern body

        const dx = x - lanternX;
        const dy = y - lanternY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < LIGHT_THRESHOLD) {
          lightLantern(lantern.id);
        }
      }
    },
    [statuses, allLit, lightLantern],
  );

  return (
    <div
      ref={containerRef}
      className="night-sky relative min-h-screen w-full overflow-hidden"
      style={{ cursor: "none" }}
    >
      {/* Stars */}
      <div className="stars-container pointer-events-none absolute inset-0" />

      {/* Progress indicator */}
      <div className="absolute top-4 left-1/2 z-40 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full bg-black/30 px-4 py-2 backdrop-blur-sm">
          {LANTERNS.map((l) => (
            <div
              key={l.id}
              className={`h-2 w-2 rounded-full transition-all duration-500 ${
                statuses[l.id] === "lit"
                  ? "bg-amber-400 shadow-[0_0_6px_rgba(255,180,50,0.8)]"
                  : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Instruction text */}
      {!allLit && litCount === 0 && (
        <div className="pointer-events-none absolute top-16 left-1/2 z-30 w-full max-w-xs -translate-x-1/2 px-4 text-center sm:top-20 sm:max-w-none">
          <p className="animate-pulse font-amiri text-base text-amber-200/60 sm:text-lg md:text-xl">
            {isMobile
              ? "Tap the lanterns to light them ✨"
              : "Move your flame to light the lanterns ✨"}
          </p>
        </div>
      )}

      {/* Lanterns */}
      {LANTERNS.map((l) => (
        <Lantern
          key={l.id}
          id={l.id}
          status={statuses[l.id]}
          x={l.x}
          ropeLength={l.ropeLength}
          onLight={lightLantern}
        />
      ))}

      {/* Matchstick cursor */}
      <MatchstickCursor
        containerRef={containerRef}
        onPositionChange={handleCursorMove}
      />

      {/* Greeting Modal */}
      <GreetingModal isOpen={allLit} recipientName={recipientName} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="night-sky flex min-h-screen items-center justify-center">
          <div className="animate-pulse font-amiri text-xl text-amber-200/60">
            Loading...
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
