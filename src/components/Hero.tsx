"use client";

import { useEffect, useState } from "react";
import { liveSystems } from "@/data/projects";
import { experience, profile } from "@/data/site";
import { statusDot, type SystemStatus } from "@/hooks/useSystemStatus";
import { useAllLatency, useAllStatus } from "./StatusProvider";

const currentRole = experience.find((r) => r.current);

function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  const time = now
    ? new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(now)
    : "--:--";
  return <span className="tabular-nums">{time}</span>;
}

function reading(st: SystemStatus, ms: number | undefined) {
  if (st === "up") {
    if (ms === undefined) return "online";
    return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
  }
  return { checking: "checking", waking: "waking up", down: "offline" }[st];
}

/** Every live project with its status, pinged from the visitor's browser. */
function LiveProjects() {
  const status = useAllStatus();
  const latency = useAllLatency();
  const values = liveSystems.map((s) => status[s.href] ?? "checking");
  const online = values.filter((v) => v === "up").length;
  const settled = values.every((v) => v === "up" || v === "down");

  return (
    <aside aria-labelledby="live-projects" className="panel-ink rounded-[24px] p-2">
      <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-3.5">
        <h2 id="live-projects" className="text-[13px] font-medium uppercase tracking-[0.08em] text-text-muted">
          Live projects
        </h2>
        <p className="flex items-center gap-2 text-[13px] text-text-secondary" aria-live="polite">
          <span className={`dot ${online > 0 ? "bg-success" : "bg-text-muted"}`} aria-hidden />
          <span className="tabular-nums">
            {settled || online > 0 ? `${online} of ${liveSystems.length} online` : "Checking…"}
          </span>
        </p>
      </div>

      <ul className="panel-list rounded-[18px] overflow-hidden">
        {liveSystems.map((s) => {
          const st = status[s.href] ?? "checking";
          return (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="panel-row flex items-center justify-between gap-4 px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block text-[15.5px] font-semibold leading-tight">{s.name}</span>
                  <span className="block mt-1 font-mono text-[12.5px] text-text-muted truncate">{s.host}</span>
                </span>
                <span className="flex items-center gap-2.5 shrink-0 font-mono text-[12.5px] text-text-secondary tabular-nums">
                  {reading(st, latency[s.href])}
                  <span className={`dot ${statusDot[st]}`} aria-hidden />
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <p className="px-4 pt-3 pb-2 text-[12.5px] text-text-muted">Pinged from your browser when this page loaded.</p>
    </aside>
  );
}

export default function Hero() {
  return (
    <section className="pt-12 md:pt-20 pb-10 md:pb-14">
      <div className="max-w-6xl mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-14 items-center">
        <div>
          {currentRole && (
            <p className="inline-flex items-center gap-2 rounded-[18px] bg-surface px-3 sm:px-3.5 py-1.5 text-[12.5px] sm:text-[14px] text-text-secondary shadow-[0_0_0_1px_var(--ring-card),var(--shadow-card)]">
              <span className="dot bg-success" aria-hidden />
              <span>
                <span className="font-semibold text-text">{currentRole.title}</span> at {currentRole.org}
              </span>
            </p>
          )}
          <h1 className="display mt-7 text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[1] text-balance">
            <span className="sr-only">{profile.name}: </span>
            {profile.headline.before} {profile.headline.highlight}
            {profile.headline.after}
          </h1>
          <p className="mt-7 text-[18px] md:text-[19px] leading-[1.6] text-text-secondary max-w-[36rem]">{profile.intro}</p>
          <p className="mt-3 text-[16px] leading-[1.6] text-text-muted max-w-[36rem]">{profile.focus}</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn btn-primary">See the work</a>
            <a href="#contact" className="btn btn-outline">Get in touch</a>
          </div>
          <p className="mt-9 text-[14px] text-text-muted">
            {profile.role} · {profile.location} · <LocalTime /> {profile.timezone}
          </p>
        </div>

        <LiveProjects />
      </div>
    </section>
  );
}
