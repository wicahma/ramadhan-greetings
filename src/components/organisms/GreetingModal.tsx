"use client";

import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Share2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface GreetingModalProps {
  isOpen: boolean;
  recipientName?: string;
}

const QURAN_QUOTES = [
  {
    arabic:
      "شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ",
    translation:
      "The month of Ramadan in which the Quran was revealed, a guidance for the people.",
    reference: "Al-Baqarah 2:185",
  },
  {
    arabic: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ",
    translation:
      "And when My servants ask you concerning Me, indeed I am near.",
    reference: "Al-Baqarah 2:186",
  },
  {
    arabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    translation: "Indeed, Allah is with the patient.",
    reference: "Al-Baqarah 2:153",
  },
  {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    translation: "For indeed, with hardship will be ease.",
    reference: "Ash-Sharh 94:5",
  },
  {
    arabic: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا",
    translation: "And whoever fears Allah — He will make for him a way out.",
    reference: "At-Talaq 65:2",
  },
  {
    arabic: "ادْعُونِي أَسْتَجِبْ لَكُمْ",
    translation: "Call upon Me; I will respond to you.",
    reference: "Ghafir 40:60",
  },
];

export default function GreetingModal({
  isOpen,
  recipientName,
}: GreetingModalProps) {
  const [shareeName, setShareeName] = useState("");
  const [shareLink, setShareLink] = useState("");
  const hasConfettiFired = useRef(false);

  const selectedQuote = useMemo(
    () => QURAN_QUOTES[Math.floor(Math.random() * QURAN_QUOTES.length)],
    [],
  );

  const fireConfetti = useCallback(() => {
    if (hasConfettiFired.current) return;
    hasConfettiFired.current = true;

    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ["#F7D060", "#E8A020", "#FFD700", "#FF8C00", "#FFF5CC"];

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    // Initial big burst
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { x: 0.5, y: 0.5 },
      colors,
      startVelocity: 45,
    });

    frame();
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(fireConfetti, 600);
      return () => clearTimeout(timer);
    }

    hasConfettiFired.current = false;
  }, [isOpen, fireConfetti]);

  const handleCreateLink = () => {
    if (!shareeName.trim()) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}?name=${encodeURIComponent(shareeName.trim())}`;
    setShareLink(link);
  };

  const handleShareWhatsApp = () => {
    const message = `🌙 Ramadan Mubarak, ${shareeName}! ✨ I made this special Ramadan greeting just for you. Light the lanterns and feel the magic!\n\n${shareLink}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Bloom flash */}
          <motion.div
            className="pointer-events-none fixed inset-0"
            style={{ zIndex: 98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            transition={{ duration: 1.2, times: [0, 0.3, 1] }}
          >
            <div
              className="h-full w-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(255,240,180,0.9) 0%, rgba(255,200,80,0.3) 40%, transparent 70%)",
              }}
            />
          </motion.div>

          {/* Modal backdrop + content */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center p-3 sm:p-4"
            style={{ zIndex: 99 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 backdrop-blur-md"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.10)" }}
            />

            {/* Card */}
            <motion.div
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-amber-300/20 bg-gradient-to-b from-amber-950/90 to-stone-950/95 p-5 shadow-2xl sm:rounded-3xl sm:p-8"
              initial={{ scale: 0.8, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 30, opacity: 0 }}
              transition={{
                type: "spring",
                damping: 20,
                stiffness: 200,
                delay: 0.5,
              }}
            >
              {/* Decorative top glow */}
              <div
                className="pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,200,60,0.3) 0%, transparent 70%)",
                  filter: "blur(20px)",
                }}
              />

              {/* Crescent & Star decorative */}
              <div className="mb-3 text-center text-4xl sm:mb-4 sm:text-5xl">
                🌙
              </div>

              {/* Main greeting */}
              <h1
                className="mb-2 text-center font-amiri text-3xl font-bold text-amber-200 sm:text-4xl"
                style={{ textShadow: "0 0 20px rgba(255,200,60,0.4)" }}
              >
                Ramadan Mubarak
              </h1>

              {recipientName && (
                <motion.p
                  className="mb-1 text-center font-amiri text-xl text-amber-300/90 sm:text-2xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  {recipientName}
                </motion.p>
              )}

              <motion.p
                className="mb-4 text-center text-xs leading-relaxed text-amber-100/60 sm:mb-6 sm:text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                May this blessed month bring you peace, joy, and countless
                blessings. ✨
              </motion.p>

              {/* Quran Quote */}
              <motion.div
                className="mb-4 rounded-xl bg-amber-900/20 px-4 py-3 text-center sm:mb-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 }}
              >
                <p
                  className="mb-2 font-amiri text-lg leading-loose text-amber-200/90 sm:text-xl"
                  dir="rtl"
                >
                  {selectedQuote.arabic}
                </p>
                <p className="mb-1 text-xs italic text-amber-100/50 sm:text-sm">
                  &ldquo;{selectedQuote.translation}&rdquo;
                </p>
                <p className="text-[10px] text-amber-400/40 sm:text-xs">
                  — {selectedQuote.reference}
                </p>
              </motion.div>

              {/* Divider */}
              <div className="mx-auto mb-4 h-px w-24 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent sm:mb-6" />

              {/* Share section */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
              >
                <p className="mb-3 text-center text-[10px] font-medium uppercase tracking-widest text-amber-400/70 sm:text-xs">
                  Send a greeting to someone special
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter their name..."
                    value={shareeName}
                    onChange={(e) => {
                      setShareeName(e.target.value);
                      setShareLink("");
                    }}
                    className="flex-1 rounded-xl border border-amber-700/30 bg-amber-950/50 px-3 py-2 text-sm text-amber-100 placeholder-amber-600/50 outline-none transition-colors focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 sm:px-4 sm:py-2.5"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateLink();
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleCreateLink}
                    disabled={!shareeName.trim()}
                    className="rounded-xl bg-amber-600/80 px-3 py-2 text-amber-50 transition-all hover:bg-amber-500/80 disabled:opacity-30 disabled:cursor-not-allowed sm:px-4 sm:py-2.5"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                {/* Share link result */}
                <AnimatePresence>
                  {shareLink && (
                    <motion.div
                      className="mt-3 flex flex-col items-center gap-2 sm:mt-4 sm:gap-3"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <p className="rounded-lg bg-amber-900/30 px-3 py-1.5 text-xs text-amber-300/80 break-all select-all">
                        {shareLink}
                      </p>

                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-xs font-medium text-white transition-all hover:bg-green-500 hover:shadow-lg hover:shadow-green-500/20 sm:px-5 sm:py-2.5 sm:text-sm"
                      >
                        <Share2 className="h-4 w-4" />
                        Share via WhatsApp
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
