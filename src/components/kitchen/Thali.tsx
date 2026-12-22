"use client";

import { useEffect } from "react";
import { dishes, dishUrls, thaliLayout, type Dish } from "@/data/kitchen";
import type { SystemStatus } from "@/hooks/useSystemStatus";
import { useAllLatency, useAllStatus } from "../StatusProvider";
import { MAPS } from "./table/gl";
import { liveSummary, plural, preloadShot, resetPingTime, serveLine, tally, usePingTime } from "./status";

// Where each bowl sits on the plate: the five mains, then the two sides.
export const bowls = thaliLayout.flatMap((p) => {
  const dish = dishes.find((d) => d.slug === p.slug);
  return dish ? [{ ...p, dish }] : [];
});

const legend: { status: SystemStatus; label: string }[] = [
  { status: "up", label: "Serving" },
  { status: "waking", label: "Slow to answer" },
  { status: "down", label: "Not serving" },
];

/**
 * Today's thali, the page's centrepiece: a hammered brass plate with one katori
 * per app and rice in the middle. The table scene behind it draws the plate and
 * what's in the bowls (table/TableCanvas.tsx); this places the buttons and name
 * tags over them, and a photograph of that scene for until it's ready.
 * The mark on a bowl's name tag is that app's live answer to this browser.
 * Tapping a katori opens the dish.
 */
export default function Thali({ onOpen }: { onOpen: (d: Dish) => void }) {
  const status = useAllStatus();
  const latency = useAllLatency();
  const time = usePingTime();
  const t = tally(status, dishUrls);
  const checking = t.checking > 0 && t.up === 0;

  // A later visit to /kitchen pings again, so it should stamp a new time.
  useEffect(() => resetPingTime, []);

  return (
    <div className="k-thali-box">
      <h2 id="live-title" className="sr-only">Today’s thali: every app, live</h2>
      <div className="k-thali">
        {/* Taken by scripts/table/still.js; already as small as it gets, so it skips the image optimizer */}
        <picture className="k-still">
          <source media="(min-width: 900px)" type="image/avif" srcSet={`${MAPS}/still-wide.avif`} />
          <source media="(min-width: 900px)" type="image/webp" srcSet={`${MAPS}/still-wide.webp`} />
          <source type="image/avif" srcSet={`${MAPS}/still-narrow.avif`} />
          <img src={`${MAPS}/still-narrow.webp`} alt="" fetchPriority="high" />
        </picture>
        <ul className="k-katoris" aria-labelledby="live-title">
          {bowls.map(({ dish: d, x, y, size }) => {
            const st = status[d.url] ?? "checking";
            return (
              <li key={d.slug} className="k-katori-slot" style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }}>
                <button
                  type="button"
                  className="k-katori"
                  data-status={st}
                  aria-label={`${d.name}: ${serveLine(st, latency[d.url])}. See details`}
                  onClick={() => onOpen(d)}
                  onPointerEnter={() => preloadShot(d.screenshots[0].src)}
                  onFocus={() => preloadShot(d.screenshots[0].src)}
                >
                  <span className="k-katori-name" aria-hidden>
                    <span className="k-ring" data-status={st} />
                    {d.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="k-thali-foot">
        <p className="k-thali-note">
          <strong>{checking ? `Checking ${plural(t.total, "dish", "dishes")}…` : `${t.up} of ${t.total} serving now`}</strong>
          <br />
          Pinged from your browser {time ? `at\u00A0${time}` : "just now"}
        </p>
        <ul className="k-legend" aria-hidden>
          {legend.map((l) => (
            <li key={l.status}>
              <span className="k-ring" data-status={l.status} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="sr-only" aria-live="polite">{t.checking > 0 ? "" : liveSummary(t)}</p>
    </div>
  );
}
