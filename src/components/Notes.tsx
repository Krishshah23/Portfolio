"use client";

import { notes } from "@/data/site";
import SR from "./ui/ScrollReveal";

// Bento footprint per note on large screens (3-column grid).
const spans = ["lg:col-span-2", "", "", "", "", "md:col-span-2 lg:col-span-3"];

export default function Notes() {
  return (
    <section id="notes" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <SR>
          <span className="eyebrow">Building notes</span>
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold tracking-[-0.035em] text-text leading-tight mt-2">
            Lessons from shipping
          </h2>
          <p className="text-[14px] text-text-secondary mt-2 mb-8">Things I learned by watching real users, not by reading.</p>
        </SR>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {notes.map((n, i) => {
            const featured = i === 0;
            return (
              <SR key={n.title} delay={Math.min(i, 3) * 0.04} className={`h-full ${spans[i] ?? ""} ${featured ? "md:col-span-2" : ""}`}>
                <article className={`card h-full p-6 ${featured ? "md:p-9 bg-accent-dim" : "md:p-7"} flex flex-col`}>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] font-mono text-text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[11px] text-accent px-2 py-0.5 rounded-full bg-accent-dim">{n.tag}</span>
                  </div>
                  <h3 className={`${featured ? "text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.2]" : "text-[17px] leading-snug"} font-semibold tracking-[-0.02em] text-text mt-4`}>
                    {n.title}
                  </h3>
                  <p className={`${featured ? "text-[15px] max-w-xl" : "text-[14px]"} text-text-secondary leading-[1.7] mt-3`}>{n.body}</p>
                  <span className="text-[12px] text-text-muted mt-auto pt-5">{n.source}</span>
                </article>
              </SR>
            );
          })}
        </div>
      </div>
    </section>
  );
}
