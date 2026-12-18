"use client";

import { useEffect, useRef, useState } from "react";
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${s.label} screenshot`}
      className="fixed inset-0 z-[70] bg-[#141310]/92 flex items-center justify-center p-4 md:p-8 cursor-pointer"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl w-full cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={s.src}
          alt={s.label}
          width={1400}
          height={900}
          className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[15px] font-medium text-white/90">{s.label}</span>
          <div className="flex items-center gap-4">
            {many && (
              <span className="text-[14px] text-white/60 tabular-nums">
                {idx + 1}/{items.length}
              </span>
            )}
            <button
              ref={closeRef}
              onClick={onClose}
              className="text-[14px] font-medium text-white/80 hover:text-white rounded-full px-3 py-1.5 hover:bg-white/10 cursor-pointer"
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
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 flex items-center justify-center text-white text-[22px] leading-none cursor-pointer"
            >
              ‹
            </button>
            <button
              aria-label="Next screenshot"
              onClick={() => setIdx((i) => (i + 1) % items.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 flex items-center justify-center text-white text-[22px] leading-none cursor-pointer"
            >
              ›
            </button>
          </>
        )}
      </div>
    </div>
  );
}
