"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { liveSystems } from "@/data/projects";
import { profile, quickStats, RESUME_PATH } from "@/data/site";
import { statusDot, statusLabel } from "@/hooks/useSystemStatus";
import { useAllStatus } from "./StatusProvider";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.25, 0.4, 0.25, 1] as const },
});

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

function LiveSystemsCard() {
  const status = useAllStatus();
  const values = liveSystems.map((s) => status[s.href] ?? "checking");
  const online = values.filter((v) => v === "up").length;
  const settled = values.every((v) => v === "up" || v === "down");

  return (
    <div className="card p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="eyebrow">Live systems</span>
        <span className="text-[12px] text-text-muted tabular-nums" aria-live="polite">
          {settled || online > 0 ? `${online}/${liveSystems.length} online` : "checking…"}
        </span>
      </div>
      <ul className="-mx-2 divide-y divide-border">
        {liveSystems.map((s, i) => {
          const st = values[i];
          return (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 px-2 py-3 rounded-lg hover:bg-bg-hover transition-colors"
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[st]}`} aria-hidden />
                <span className="text-[13px] text-text truncate group-hover:text-accent transition-colors">{s.host}</span>
                <span className="sr-only">({statusLabel[st]})</span>
                {st === "waking" && <span className="text-[11px] text-text-muted shrink-0">waking up…</span>}
                {st === "down" && <span className="text-[11px] text-red-500 shrink-0">offline</span>}
                <span className="ml-auto text-[13px] text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all">↗</span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-auto pt-4 text-[11px] text-text-muted leading-relaxed">
        Checked live from your browser. Apps on free hosting can take up to a minute to wake.
      </p>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="pt-24 md:pt-28 pb-6">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4">
          {/* Intro */}
          <motion.div {...rise(0.05)} className="col-span-2 lg:col-span-8 lg:row-span-2">
            <div className="card p-6 md:p-9 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <Image
                  src={profile.photo}
                  alt={profile.name}
                  width={128}
                  height={128}
                  priority
                  className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover border border-border"
                  style={{ objectPosition: "50% 20%" }}
                />
                <div>
                  <p className="text-[12px] md:text-[13px] font-medium text-accent">{profile.role}</p>
                  <p className="text-[12px] text-text-muted">{profile.location}</p>
                </div>
              </div>

              <h1 className="text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1] tracking-[-0.04em] text-text mb-6">
                Krish Shah
              </h1>

              <p className="text-[16px] md:text-[17px] text-text-secondary leading-[1.7] max-w-2xl">{profile.intro}</p>
              <p className="text-[15px] text-text leading-[1.6] mt-3 max-w-2xl">{profile.focus}</p>

              <div className="mt-auto pt-8 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-dim text-success text-[12px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-success pulse-soft" aria-hidden />
                  Open to a {profile.seeking}
                </span>
              </div>
              <div className="pt-4 flex flex-wrap items-center gap-2.5">
                <a href="#work" className="px-5 py-2.5 text-[13px] font-medium text-on-accent bg-accent rounded-full hover:opacity-90 transition-opacity">
                  See my work
                </a>
                <a href="#contact" className="px-5 py-2.5 text-[13px] font-medium text-text border border-border rounded-full hover:border-border-hover hover:bg-bg-hover transition-colors">
                  Get in touch
                </a>
                <a href={RESUME_PATH} download className="px-4 py-2.5 text-[13px] font-medium text-text-secondary hover:text-text transition-colors">
                  Résumé ↓
                </a>
              </div>
            </div>
          </motion.div>

          {/* Live systems */}
          <motion.div {...rise(0.12)} className="col-span-2 lg:col-span-4 lg:row-span-2">
            <LiveSystemsCard />
          </motion.div>

          {/* Stats */}
          {quickStats.map((s, i) => (
            <motion.div key={s.label} {...rise(0.18 + i * 0.05)} className="col-span-1 lg:col-span-3">
              <div className="card p-5 h-full">
                <div className="text-[30px] md:text-[34px] font-bold tracking-[-0.03em] text-text leading-none">{s.value}</div>
                <div className="text-[12px] text-text-muted mt-2">{s.label}</div>
              </div>
            </motion.div>
          ))}

          {/* Local time */}
          <motion.div {...rise(0.33)} className="col-span-1 lg:col-span-3">
            <div className="card p-5 h-full">
              <div className="text-[30px] md:text-[34px] font-bold tracking-[-0.03em] text-text leading-none">
                <LocalTime />
              </div>
              <div className="text-[12px] text-text-muted mt-2">
                in Ahmedabad · {profile.timezone}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
