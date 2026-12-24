"use client";

import { useEffect, useState } from "react";

export type SystemStatus = "checking" | "waking" | "up" | "down";

const SLOW_AFTER_MS = 3000; // free-tier hosts that are asleep take ~30s or more to answer
const GIVE_UP_AFTER_MS = 120000; // Crictalx's cold start was measured at ~72s
const RECHECK_AFTER_MS = [20000, 40000]; // a host can send a 502 or two while it wakes, then recover

/** Asks our server whether the page really loads. Null when it couldn't tell. */
async function isServing(url: string, signal: AbortSignal): Promise<boolean | null> {
  try {
    const res = await fetch(`/api/status?url=${encodeURIComponent(url)}`, { signal });
    return res.ok ? ((await res.json()).serving ?? null) : null;
  } catch {
    return null;
  }
}

/**
 * Pings each URL once on mount. The ping is `no-cors`: it times the host from this
 * browser and starts waking sleeping free-tier apps before the visitor clicks
 * through, but it can't tell a working page from an error page. So once a host
 * answers, `/api/status` checks what it answered with. If that check can't tell,
 * the ping's word stands.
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
        .then(async () => {
          const ms = Math.round(performance.now() - started);
          if ((await isServing(url, ctrl.signal)) !== false) {
            if (!cancelled) setLatency((prev) => ({ ...prev, [url]: ms }));
            set(url, "up");
            return;
          }
          set(url, "down");
          if (cancelled) return;
          for (const wait of RECHECK_AFTER_MS) {
            timers.push(
              setTimeout(async () => {
                if (await isServing(url, ctrl.signal)) set(url, "up", "down");
              }, wait)
            );
          }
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
