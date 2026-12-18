"use client";

import { certifications, education, experience, journey, principles, stack } from "@/data/site";
import SR from "./ui/ScrollReveal";
import SectionHeader from "./ui/SectionHeader";

export default function About() {
  return (
    <section id="experience" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <SectionHeader
          index="02"
          eyebrow="Experience"
          title="From client work to my own products"
          description="Freelancing taught me to deliver on someone else's deadline. My own projects taught me what happens after launch."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4">
          {/* Freelance */}
          <SR className="lg:col-span-7 h-full">
            <div className="card p-6 md:p-8 h-full">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <span className="eyebrow">Experience</span>
                  <h3 className="text-[22px] font-bold tracking-[-0.02em] text-text mt-2">{experience.title}</h3>
                  <p className="text-[13px] text-text-muted mt-0.5">
                    {experience.org} · {experience.period}
                  </p>
                </div>
                <dl className="flex gap-6">
                  {experience.stats.map((s) => (
                    <div key={s.label} className="text-right">
                      <dd className="text-[26px] font-bold text-text leading-none">{s.value}</dd>
                      <dt className="text-[11px] text-text-muted mt-1">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
              <ul className="mt-6 space-y-3">
                {experience.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-[14px] text-text-secondary leading-[1.65]">
                    <span className="text-accent shrink-0" aria-hidden>→</span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5 mt-6">
                {["Java", "Python", "Databases", "Web Technologies"].map((d) => (
                  <span key={d} className="chip">{d}</span>
                ))}
              </div>
            </div>
          </SR>

          {/* Education + certifications */}
          <SR delay={0.05} className="lg:col-span-5 h-full">
            <div className="card p-6 md:p-8 h-full flex flex-col">
              <div className="flex items-start justify-between gap-4">
                <span className="eyebrow">Education</span>
                <span className="text-[12px] font-mono text-text-muted">{education.period}</span>
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.02em] text-text mt-2 leading-snug">{education.degree}</h3>
              <p className="text-[14px] text-text-secondary mt-1">
                {education.school} · {education.place}
              </p>
              <div className="mt-6 pt-5 border-t border-border">
                <span className="eyebrow">Certifications</span>
                <ul className="mt-3 space-y-3">
                  {certifications.map((c) => (
                    <li key={c.name} className="flex gap-2.5">
                      <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent shrink-0" aria-hidden />
                      <div>
                        <div className="text-[14px] font-medium text-text leading-snug">{c.name}</div>
                        <div className="text-[12px] text-text-muted mt-0.5">{c.issuer}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SR>

          {/* Stack */}
          <SR id="stack" className="lg:col-span-7 h-full">
            <div className="card p-6 md:p-8 h-full">
              <span className="eyebrow">Stack</span>
              <div className="mt-5 space-y-3.5">
                {Object.entries(stack).map(([cat, items]) => (
                  <div key={cat} className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4">
                    <span className="text-[12px] font-medium text-text-muted w-32 shrink-0">{cat}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((t) => (
                        <span key={t} className="chip">{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SR>

          {/* Journey */}
          <SR delay={0.05} className="lg:col-span-5 h-full">
            <div className="card p-6 md:p-8 h-full">
              <span className="eyebrow">Timeline</span>
              <ol className="mt-5 relative">
                <span className="absolute left-[3px] top-2 bottom-2 w-px bg-border" aria-hidden />
                {journey.map((j, i) => (
                  <li key={j.title} className="relative pl-6 pb-4 last:pb-0">
                    <span
                      className={`absolute left-0 top-[7px] w-[7px] h-[7px] rounded-full ring-4 ring-bg-elevated ${
                        i === journey.length - 1 ? "bg-accent" : "bg-border-hover"
                      }`}
                      aria-hidden
                    />
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] font-mono text-text-muted w-[62px] shrink-0">{j.date}</span>
                      <span className="text-[14px] font-medium text-text">{j.title}</span>
                    </div>
                    <p className="text-[12.5px] text-text-secondary leading-snug mt-0.5 pl-[74px]">{j.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SR>

          {/* Principles */}
          <SR className="lg:col-span-12">
            <div className="card p-6 md:p-8">
              <span className="eyebrow">How I build</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
                {principles.map((p, i) => (
                  <div key={p.title}>
                    <span className="text-[12px] font-mono text-accent">0{i + 1}</span>
                    <h3 className="text-[15px] font-semibold text-text mt-1.5">{p.title}</h3>
                    <p className="text-[13px] text-text-secondary leading-[1.65] mt-1.5">{p.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </SR>
        </div>
      </div>
    </section>
  );
}
