import { useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";
import type { SystemStatus } from "@/hooks/useSystemStatus";

const NBSP = "\u00A0";

/** The sentence form of a dish's status, used on phones, in the sheet and for screen readers. */
export function serveLine(status: SystemStatus, ms?: number) {
  switch (status) {
    case "up":
      if (!ms) return "Serving";
      if (ms < 1000) return `Served in ${ms}${NBSP}ms`;
      // Free-tier hosts sleep when idle, so a reply this slow was probably a cold start.
      if (ms > 3000) return `Served in ${Math.round(ms / 1000)}${NBSP}s, likely after waking up`;
      return `Served in ${(ms / 1000).toFixed(1)}${NBSP}s`;
    case "waking":
      return "Slow to answer, may be waking up";
    case "down":
      return "Not serving right now";
    default:
      return "Checking the kitchen";
  }
}

/** What goes in the price column of the menu: a measured time, or a word. */
export function price(
  status: SystemStatus,
  ms?: number
): { text: string; unit?: "ms" | "s"; dagger?: boolean; word?: boolean } {
  switch (status) {
    case "up":
      if (!ms) return { text: "Serving", word: true };
      if (ms < 1000) return { text: String(ms), unit: "ms" };
      if (ms > 3000) return { text: String(Math.round(ms / 1000)), unit: "s", dagger: true };
      return { text: (ms / 1000).toFixed(1), unit: "s" };
    case "waking":
      return { text: "Slow to answer", word: true };
    case "down":
      return { text: "Not serving", word: true };
    default:
      return { text: "Checking", word: true };
  }
}

/** The one-line caption under a dish's plate. */
export function plateCaption(status: SystemStatus, host: string) {
  if (status === "waking") return "Slow to answer, may be waking up";
  if (status === "down") return "Not answering right now";
  return `Opens ${host}`;
}

/** The caption under the Order button in the dish sheet. */
export function sheetCaption(status: SystemStatus, host: string) {
  if (status === "waking")
    return "It hasn’t answered yet. Apps on free hosting sleep when idle, and waking one can take a minute or more.";
  if (status === "down") return "It isn’t answering right now, so it may not load.";
  return `Opens ${host} in a new tab.`;
}

export type Tally = { up: number; waking: number; down: number; checking: number; total: number };

export function tally(s: Record<string, SystemStatus>, urls: string[]): Tally {
  const t: Tally = { up: 0, waking: 0, down: 0, checking: 0, total: urls.length };
  for (const u of urls) t[s[u] ?? "checking"]++;
  return t;
}

export type Service = "checking" | "open" | "warming" | "closed";

export const service = (t: Tally): Service =>
  t.up > 0 ? "open" : t.checking > 0 ? "checking" : t.waking > 0 ? "warming" : "closed";

export const serviceWord: Record<Service, string> = {
  checking: "Checking the kitchen",
  open: "Open now",
  warming: "Slow to answer",
  closed: "No answer from here",
};

/** What the screen-reader live region says once every dish has answered or timed out. */
export function liveSummary(t: Tally) {
  let s = `${t.up} of ${t.total} dishes serving now`;
  if (t.waking) s += `, ${t.waking} slow to answer`;
  if (t.down) s += `, ${t.down} not answering`;
  return `${s}.`;
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/*
 * The time the pings went out, for "pinged from your browser at 14:32". Read
 * through useSyncExternalStore so the server render says "just now" and the
 * client fills in the real time after hydration, with no mismatch.
 */
let pingedAt: string | null = null;
const noSubscribe = () => () => {};
export function usePingTime() {
  return useSyncExternalStore(
    noSubscribe,
    () => (pingedAt ??= new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })),
    () => null
  );
}
export const resetPingTime = () => {
  pingedAt = null;
};

/** Start loading the exact image the dish sheet will ask for, so it opens crisp. */
export function preloadShot(src: string) {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: "(min-width: 768px) 752px, 100vw" });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes });
}
