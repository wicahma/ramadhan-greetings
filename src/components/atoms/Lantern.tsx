"use client";

import { motion } from "framer-motion";
import FlameEffect from "~/components/atoms/FlameEffect";

interface LanternProps {
  id: number;
  status: "off" | "lit";
  x: number;
  ropeLength: number;
  onLight: (id: number) => void;
}

export default function Lantern({
  id,
  status,
  x,
  ropeLength,
  onLight,
}: LanternProps) {
  const isLit = status === "lit";

  return (
    <div
      className="absolute top-0 flex flex-col items-center"
      style={{
        left: `${x}%`,
        transform: "translateX(-50%)",
      }}
    >
      {/* Rope */}
      <div
        className="w-[2px] bg-gradient-to-b from-amber-900/60 to-amber-700/40"
        style={{ height: `${ropeLength}px` }}
      />

      {/* Swinging lantern body */}
      <motion.div
        className="relative flex flex-col items-center"
        style={{ transformOrigin: "top center" }}
        initial={false}
        animate={
          isLit
            ? {
                rotate: [0, 8, -6, 4, -3, 1.5, -0.5, 0],
              }
            : { rotate: 0 }
        }
        transition={
          isLit
            ? {
                duration: 2,
                ease: "easeOut",
                times: [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1],
              }
            : undefined
        }
      >
        {/* Ambient glow behind lantern when lit */}
        {isLit && (
          <motion.div
            className="absolute -inset-6 rounded-full"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              background:
                "radial-gradient(circle, rgba(255,180,50,0.35) 0%, rgba(255,120,0,0.15) 40%, transparent 70%)",
              filter: "blur(8px)",
              zIndex: 0,
            }}
          />
        )}

        {/* Flame above lantern — absolutely positioned to avoid layout shift */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{ top: "-28px", zIndex: 2, overflow: "visible" }}
        >
          {isLit && (
            <FlameEffect
              width={28}
              height={44}
              intensity={0.7}
              flickerSpeed={0.5}
            />
          )}
        </div>

        {/* Lantern SVG */}
        <svg
          width="48"
          height="72"
          viewBox="0 0 48 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`relative transition-all duration-500 ${
            isLit ? "drop-shadow-lantern-glow" : "opacity-40 grayscale"
          }`}
          style={{ zIndex: 1, cursor: isLit ? "default" : "none" }}
          onClick={() => {
            if (!isLit) onLight(id);
          }}
        >
          {/* Top cap */}
          <rect
            x="16"
            y="0"
            width="16"
            height="5"
            rx="2"
            fill={isLit ? "#D4A530" : "#555"}
          />
          {/* Top ring */}
          <ellipse
            cx="24"
            cy="7"
            rx="12"
            ry="3"
            fill={isLit ? "#C4942A" : "#444"}
          />
          {/* Body upper */}
          <path
            d="M12 10 C12 10, 8 26, 8 36 C8 46, 12 56, 24 56 C36 56, 40 46, 40 36 C40 26, 36 10, 36 10 Z"
            fill={isLit ? "url(#lanternGradient)" : "#333"}
            stroke={isLit ? "#D4A530" : "#555"}
            strokeWidth="1.5"
          />
          {/* Decorative pattern lines */}
          <path
            d="M14 18 L34 18"
            stroke={isLit ? "#E8C84A" : "#444"}
            strokeWidth="0.8"
            opacity="0.6"
          />
          <path
            d="M12 28 L36 28"
            stroke={isLit ? "#E8C84A" : "#444"}
            strokeWidth="0.8"
            opacity="0.6"
          />
          <path
            d="M12 38 L36 38"
            stroke={isLit ? "#E8C84A" : "#444"}
            strokeWidth="0.8"
            opacity="0.6"
          />
          <path
            d="M14 48 L34 48"
            stroke={isLit ? "#E8C84A" : "#444"}
            strokeWidth="0.8"
            opacity="0.6"
          />
          {/* Inner glow when lit */}
          {isLit && (
            <ellipse
              cx="24"
              cy="33"
              rx="10"
              ry="16"
              fill="url(#innerGlow)"
              opacity="0.5"
            />
          )}
          {/* Bottom cap */}
          <ellipse
            cx="24"
            cy="56"
            rx="10"
            ry="3"
            fill={isLit ? "#C4942A" : "#444"}
          />
          {/* Bottom finial */}
          <path d="M22 59 L24 68 L26 59" fill={isLit ? "#D4A530" : "#555"} />
          {/* Gradient definitions */}
          <defs>
            <linearGradient
              id="lanternGradient"
              x1="24"
              y1="10"
              x2="24"
              y2="56"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F7D060" />
              <stop offset="50%" stopColor="#E8A020" />
              <stop offset="100%" stopColor="#C47A10" />
            </linearGradient>
            <radialGradient id="innerGlow" cx="0.5" cy="0.4" r="0.5">
              <stop offset="0%" stopColor="#FFF5CC" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#FFD666" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FF9900" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>
    </div>
  );
}
