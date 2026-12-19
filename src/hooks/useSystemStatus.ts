"use client";

import { useEffect, useState } from "react";

export type SystemStatus = "checking" | "waking" | "up" | "down";

const SLOW_AFTER_MS = 3000; // free-tier hosts that are asleep take ~30s or more to answer
const GIVE_UP_AFTER_MS = 120000; // Crictalx's cold start was measured at ~72s

/**
 * Pings each URL once on mount. Requests are `no-cors`, so we only learn whether
 * the host answered (and how long it took), which is all we need. Side effect:
 * sleeping free-tier apps start waking before the visitor clicks through.
 */
export function useSystemStatus(urls: string[]) {
  const [status, setStatus] = useState<Record<string, SystemStatus>>(() =>
    Object.fromEntries(urls.map((u) => [u, "checking" as SystemStatus]))
  );
  // Round-trip time in ms for each host that answered, measured from this browser.
  const [latency, setLatency] = useState<Record<string, number>>({});
  const key = urls.join("|");

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const controllers: AbortController[] = [];
    const set = (url: string, next: SystemStatus, onlyIf?: SystemStatus) => {
      if (cancelled) return;
      setStatus((prev) => (onlyIf && prev[url] !== onlyIf ? prev : { ...prev, [url]: next }));
    };

    for (const url of key.split("|")) {
      const ctrl = new AbortController();
      controllers.push(ctrl);
      timers.push(setTimeout(() => set(url, "waking", "checking"), SLOW_AFTER_MS));
      timers.push(setTimeout(() => ctrl.abort(), GIVE_UP_AFTER_MS));
      const started = performance.now();
      fetch(url, { mode: "no-cors", cache: "no-store", signal: ctrl.signal })
        .then(() => {
          if (!cancelled) setLatency((prev) => ({ ...prev, [url]: Math.round(performance.now() - started) }));
          set(url, "up");
        })
        .catch(() => set(url, "down"));
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      controllers.forEach((c) => c.abort());
    };
  }, [key]);

  return { status, latency };
}

export const statusDot: Record<SystemStatus, string> = {
  checking: "bg-text-muted",
  waking: "bg-warning",
  up: "bg-success",
  down: "bg-danger",
};

export const statusLabel: Record<SystemStatus, string> = {
  checking: "checking",
  waking: "waking up…",
  up: "online",
  down: "offline",
};
