"use client";

import Image from "next/image";
import { useState } from "react";
import { projects, type Project } from "@/data/projects";
import { statusDot, statusLabel } from "@/hooks/useSystemStatus";
import SectionHeader from "./ui/SectionHeader";
import ProjectDialog from "./ProjectDialog";
import { useStatus } from "./StatusProvider";

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const st = useStatus(project.url);
  const cover = project.screenshots[0];

  return (
    <article
      className={`tone tone-${project.tone} elevated rounded-[24px] md:rounded-[28px] p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-8 lg:gap-12 items-center`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="eyebrow">{[project.badge, project.period].filter(Boolean).join(" · ")}</p>
          <p className="flex items-center gap-2 text-[13.5px] font-medium tone-soft">
            <span className={`dot ${statusDot[st]}`} aria-hidden />
            {statusLabel[st]}
          </p>
        </div>

        <h3 className="display mt-4 text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.02]">{project.name}</h3>
        <p className="mt-2 text-[17px] font-medium tone-soft">{project.tagline}</p>
        <p className="mt-4 text-[16px] leading-[1.65] tone-soft">{project.summary}</p>

        {project.stats && (
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
            {project.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end">
                <dt className="text-[13.5px] tone-soft">{s.label}</dt>
                <dd className="display text-[28px] leading-[1.1] tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Built with">
          {project.tech.map((t) => (
            <li key={t} className="chip">{t}</li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={onOpen} className="btn btn-primary">
            Case study
          </button>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
            aria-label={`${project.name} live site (${project.url.replace("https://", "")})`}
          >
            Live site ↗
          </a>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${project.name} case study`}
        className="block text-left cursor-zoom-in group"
      >
        <div className="frame">
          <div className="frame-bar" aria-hidden>
            <i />
            <i />
            <i />
            <span className="frame-url">{project.url.replace("https://", "")}</span>
          </div>
          <div className="relative aspect-[16/10]">
            <Image
              src={cover.src}
              alt={`${project.name}: ${cover.label}`}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover object-left-top"
            />
          </div>
        </div>
        <p className="mt-3 flex justify-between gap-4 text-[14px] tone-soft">
          <span>{cover.label}</span>
          <span className="group-hover:underline underline-offset-2">{project.screenshots.length} screenshots</span>
        </p>
      </button>
    </article>
  );
}

export default function Work() {
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <section id="work" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeader
          eyebrow="Selected work"
          title="Six things I've shipped"
          description="All six are live right now. Open a case study for screenshots, how it's built and what I learned."
        />
        <div className="space-y-4 md:space-y-5">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} onOpen={() => setOpen(p)} />
          ))}
        </div>
      </div>

      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
