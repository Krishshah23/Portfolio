"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

export type Shot = { src: string; label: string };

/**
 * Full-screen image viewer. Closes on Esc / backdrop click,
 * ← → cycle through `items`, and focus moves into the dialog while open.
 */
export default function Lightbox({
  items,
  index,
  onClose,
}: {
  items: Shot[];
  index: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(index);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const many = items.length > 1;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      else if (many && e.key === "ArrowRight") setIdx((i) => (i + 1) % items.length);
      else if (many && e.key === "ArrowLeft") setIdx((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [items.length, many]);

  const s = items[idx];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${s.label} screenshot`}
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 md:p-8 cursor-pointer"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        key={idx}
        className="relative max-w-5xl w-full cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={s.src}
          alt={s.label}
          width={1400}
          height={900}
          className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] text-white/80">{s.label}</span>
          <div className="flex items-center gap-4">
            {many && (
              <span className="text-[12px] text-white/50">
                {idx + 1}/{items.length}
              </span>
            )}
            <button
              ref={closeRef}
              onClick={onClose}
              className="text-[12px] text-white/70 hover:text-white cursor-pointer"
            >
              Close <span className="text-white/40">(Esc)</span>
            </button>
          </div>
        </div>
        {many && (
          <>
            <button
              aria-label="Previous screenshot"
              onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer transition-colors"
            >
              ‹
            </button>
            <button
              aria-label="Next screenshot"
              onClick={() => setIdx((i) => (i + 1) % items.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer transition-colors"
            >
              ›
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

/** Props that make a non-button element behave like a button for keyboard users. */
export function clickable(onActivate: () => void, label: string) {
  return {
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    onClick: onActivate,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    },
  };
}
