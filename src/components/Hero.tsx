"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { liveSystems } from "@/data/projects";
import { experience, profile } from "@/data/site";
import { useAllStatus } from "./StatusProvider";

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

function SystemsLine() {
  const status = useAllStatus();
  const values = liveSystems.map((s) => status[s.href] ?? "checking");
  const online = values.filter((v) => v === "up").length;
  const settled = values.every((v) => v === "up" || v === "down");
  return (
    <p className="flex items-center gap-2 text-[14px] text-text-muted" aria-live="polite">
      <span className={`dot ${online > 0 ? "bg-success" : "bg-text-muted"}`} aria-hidden />
      <span>
        <span className="text-text-secondary font-medium">
          {settled || online > 0 ? `${online} of ${liveSystems.length} apps online` : "Checking apps…"}
        </span>
        , checked from your browser just now
      </span>
    </p>
  );
}

export default function Hero() {
  return (
    <section className="pt-4 md:pt-6 pb-4">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="tone tone-peach rounded-[28px] md:rounded-[32px] px-6 py-8 sm:px-10 sm:py-10 md:px-12 md:py-12 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-7 md:gap-12 items-center">
          <div className="relative md:order-last w-24 h-24 sm:w-28 sm:h-28 md:w-[230px] md:h-[288px] lg:w-[250px] lg:h-[312px] rounded-[20px] md:rounded-[24px] overflow-hidden">
            <Image
              src={profile.photo}
              alt={profile.name}
              fill
              priority
              sizes="(min-width: 1024px) 250px, (min-width: 768px) 230px, 112px"
              className="object-cover"
              style={{ objectPosition: "50% 25%" }}
            />
          </div>

          <div>
            <p className="text-[14.5px] font-medium tone-soft">
              {profile.role} · {profile.location} · <LocalTime /> {profile.timezone}
            </p>
            <h1 className="display mt-4 text-[clamp(2.5rem,5.6vw,4.4rem)] leading-[1.02] text-balance">
              <span className="sr-only">{profile.name}: </span>
              {profile.headline.before} {profile.headline.highlight}
              {profile.headline.after}
            </h1>
            <p className="mt-6 text-[18px] md:text-[19px] leading-[1.6] tone-soft max-w-[38rem]">{profile.intro}</p>
            <p className="mt-3 text-[16px] leading-[1.6] tone-soft max-w-[38rem]">{profile.focus}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#work" className="btn btn-primary">See the work</a>
              <a href="#contact" className="btn btn-outline">Get in touch</a>
            </div>
            {currentRole && (
              <p className="mt-7 flex items-center gap-2 text-[15px] tone-soft">
                <span className="dot bg-success" aria-hidden />
                <span>
                  Now: <span className="font-semibold text-[color:var(--tone-fg)]">{currentRole.title}</span> at {currentRole.org}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-5">
          <SystemsLine />
        </div>
      </div>
    </section>
  );
}
