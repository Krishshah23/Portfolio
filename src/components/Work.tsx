"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { projects, type Project } from "@/data/projects";
import { statusDot, statusLabel } from "@/hooks/useSystemStatus";
import SR from "./ui/ScrollReveal";
import ProjectDialog from "./ProjectDialog";
import { useStatus } from "./StatusProvider";

const span: Record<Project["size"], string> = {
  hero: "md:col-span-2 lg:col-span-8 lg:row-span-2",
  tall: "md:col-span-1 lg:col-span-4 lg:row-span-2",
  wide: "md:col-span-1 lg:col-span-6",
  regular: "md:col-span-1 lg:col-span-6",
};

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const st = useStatus(project.url);
  const big = project.size === "hero";
  const cover = project.screenshots[0];

  return (
    <article className="card card-interactive group h-full flex flex-col">
      <div className={`relative z-0 p-5 ${big ? "md:p-8" : "md:p-6"} pb-0 md:pb-0`}>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {project.badge && (
            <span className="px-2 py-0.5 rounded-full bg-accent-dim text-accent text-[11px] font-medium">{project.badge}</span>
          )}
          <span className="text-[12px] text-text-muted">{project.period}</span>
          <span className="ml-auto flex items-center gap-1.5 text-[11px] text-text-muted">
            <span className={`w-1.5 h-1.5 rounded-full ${statusDot[st]}`} aria-hidden />
            {statusLabel[st]}
          </span>
        </div>

        <h3 className={`${big ? "text-[28px] md:text-[34px]" : "text-[22px]"} font-bold tracking-[-0.03em] text-text leading-tight`}>
          {/* Stretched button: makes the whole card open the details dialog */}
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none after:rounded-[20px] focus-visible:after:outline-2 focus-visible:after:outline-accent focus-visible:after:outline-offset-2 cursor-pointer"
            aria-label={`${project.name}: open project details`}
          >
            {project.name}
          </button>
        </h3>
        <p className="text-[13px] text-accent font-medium mt-1">{project.tagline}</p>
        <p className={`text-[14px] text-text-secondary leading-[1.65] mt-3 ${big ? "max-w-xl" : "line-clamp-3"}`}>
          {project.summary}
        </p>

        {big && project.stats && (
          <dl className="flex flex-wrap gap-x-8 gap-y-3 mt-5">
            {project.stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[11px] text-text-muted uppercase tracking-wider">{s.label}</dt>
                <dd className="text-[20px] font-bold text-text leading-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex items-center gap-1.5 flex-wrap mt-4">
          {project.tech.slice(0, big ? 8 : 4).map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
          {!big && project.tech.length > 4 && <span className="chip">+{project.tech.length - 4}</span>}
        </div>

        <div className="relative z-20 flex items-center gap-4 mt-4 text-[13px]">
          <a href={project.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline underline-offset-4">
            {project.url.replace("https://", "")} ↗
          </a>
          <span className="text-text-muted group-hover:text-text transition-colors" aria-hidden>
            Details →
          </span>
        </div>
      </div>

      {/* Screenshot peeking out of the bottom edge */}
      <div className={`relative mt-6 flex-1 ${big ? "min-h-[220px] md:min-h-[320px]" : "min-h-[190px]"}`}>
        <div
          className={`shot-frame absolute top-0 bottom-[-24px] transition-transform duration-500 group-hover:-translate-y-1.5 ${
            big ? "inset-x-5 md:inset-x-8" : "inset-x-5 md:inset-x-6"
          }`}
        >
          <div className="relative w-full h-full">
            <Image
              src={cover.src}
              alt={`${project.name} ${cover.label} screenshot`}
              fill
              sizes={big ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 520px, (min-width: 768px) 50vw, 100vw"}
              className="object-cover object-left-top"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Work() {
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <section id="work" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <SR>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
            <div>
              <span className="eyebrow">Selected work</span>
              <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold tracking-[-0.035em] text-text leading-tight mt-2">
                Things I&apos;ve built and shipped
              </h2>
            </div>
            <p className="text-[14px] text-text-secondary max-w-sm">
              All six are live. Open any card for screenshots, features and what I learned.
            </p>
          </div>
        </SR>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[minmax(300px,auto)] gap-3 md:gap-4">
          {projects.map((p, i) => (
            <SR key={p.slug} delay={Math.min(i, 3) * 0.05} className={`h-full ${span[p.size]}`}>
              <ProjectCard project={p} onOpen={() => setOpen(p)} />
            </SR>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
}
