"use client";

import { useEffect, useRef } from "react";
import { layFloor, place, type Garnish, type Kind } from "./stage";

const NOTHING: readonly Garnish[] = [];

/**
 * Gives its parent a body: a brass tray, plate or rail in the parent's shape,
 * and whatever lies on it. The parent must be positioned. `garnish` must be a
 * constant, since a new list means drawing the piece from scratch.
 */
export function Lit({ kind = "none", garnish = NOTHING, pad = 44 }: { kind?: Kind; garnish?: readonly Garnish[]; pad?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, box = canvas?.parentElement;
    if (canvas && box) return place({ canvas, box, kind, garnish, pad });
  }, [kind, garnish, pad]);
  return (
    <canvas ref={ref} aria-hidden className={`k-lit k-lit--${kind}`}
      style={{ left: -pad, top: -pad, width: `calc(100% + ${pad * 2}px)`, height: `calc(100% + ${pad * 2}px)` }} />
  );
}

/** The stone the whole page lies on, fixed behind it. An open dish scrolls in its own box, over the same stone. */
export function Floor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const stop = new AbortController();
    const scrolled = () => scrollY + (document.querySelector(".k-served")?.scrollTop ?? 0);
    if (ref.current) layFloor(ref.current, scrolled, stop.signal).catch(() => {});
    return () => stop.abort();
  }, []);
  return <canvas ref={ref} aria-hidden className="k-floor" />;
}
