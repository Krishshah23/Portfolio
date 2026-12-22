"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Project } from "@/data/projects";
import { statusDot, statusLabel } from "@/hooks/useSystemStatus";
import Lightbox from "./ui/Lightbox";
import { useStatus } from "./StatusProvider";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="display text-[22px] md:text-[24px] mb-4">{title}</h3>
      {children}
    </section>
  );
}

export default function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const [shot, setShot] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shotOpen = useRef(false);
  const onCloseRef = useRef(onClose);
  const st = useStatus(project.url);
  const cs = project.caseStudy;

  useEffect(() => {
    onCloseRef.current = onClose;
    shotOpen.current = shot !== null;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (shotOpen.current) return; // the lightbox handles its own keys
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab" && panelRef.current) {
        // keep focus inside the dialog
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/50 overflow-y-auto overscroll-contain" onClick={onClose}>
        <div className="min-h-full flex items-start justify-center p-0 md:p-8">
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            className="relative w-full max-w-5xl bg-bg md:rounded-[32px] overflow-hidden cursor-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`tone tone-${project.tone} px-6 pt-6 pb-9 sm:px-10 md:px-12 md:pt-8 md:pb-12`}>
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow">
                  Case study · {project.period}
                  {project.badge && ` · ${project.badge}`}
                </p>
                <button ref={closeRef} onClick={onClose} aria-label="Close project details" className="icon-btn -mr-2">
                  <X size={20} strokeWidth={1.75} aria-hidden />
                </button>
              </div>

              <h2 id="project-dialog-title" className="display mt-4 text-[clamp(2.4rem,5.4vw,4rem)] leading-[1]">
                {project.name}
              </h2>
              <p className="mt-2 text-[18px] font-medium tone-soft">{project.tagline}</p>
              <p className="mt-5 text-[17px] leading-[1.65] tone-soft max-w-3xl">{project.summary}</p>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Open live site ↗
                </a>
                {project.repo && (
                  <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    Source on GitHub ↗
                  </a>
                )}
                <span className="flex items-center gap-2 text-[14px] font-medium tone-soft ml-1">
                  <span className={`dot ${statusDot[st]}`} aria-hidden /> {statusLabel[st]}
                </span>
              </div>

              {project.stats && (
                <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-5">
                  {project.stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse justify-end">
                      <dt className="text-[14px] tone-soft">{s.label}</dt>
                      <dd className="display text-[34px] leading-[1.1] tabular-nums">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="px-6 py-10 sm:px-10 md:px-12 md:py-12 space-y-12">
              <Section title="Screenshots">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                  {project.screenshots.map((s, i) => {
                    // With an odd count, the first one takes the full width.
                    const wide = i === 0 && project.screenshots.length % 2 === 1;
                    return (
                      <button
                        key={s.src}
                        type="button"
                        onClick={() => setShot(i)}
                        aria-label={`Enlarge ${s.label} screenshot`}
                        className={`text-left cursor-zoom-in group ${wide ? "sm:col-span-2" : ""}`}
                      >
                        <div className="shot">
                          <Image
                            src={s.src}
                            alt={`${project.name} ${s.label}`}
                            {...project.shotSize}
                            sizes={wide ? "(min-width: 1024px) 930px, 100vw" : "(min-width: 768px) 460px, 100vw"}
                            className="block w-full h-auto"
                          />
                        </div>
                        <p className="mt-2.5 text-[14px] leading-[1.5]">
                          <span className="font-semibold text-text group-hover:underline underline-offset-2">{s.label}</span>
                          {s.caption && <span className="text-text-secondary"> · {s.caption}</span>}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </Section>

              <Section title="What it does">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.highlights.map((h) => (
                    <li key={h} className="card !rounded-2xl px-5 py-4 text-[15px] leading-[1.55] text-text-secondary">
                      {h}
                    </li>
                  ))}
                </ul>
              </Section>

              {cs?.architecture && (
                <Section title="Architecture">
                  <ol className="grid grid-cols-1 md:grid-flow-col md:auto-cols-fr gap-3">
                    {cs.architecture.map((a, i) => (
                      <li key={a.title} className="card !rounded-2xl p-5">
                        <span className="text-[13px] font-medium text-text-muted">Step {i + 1}</span>
                        <div className="text-[16px] font-semibold text-text mt-1">{a.title}</div>
                        <div className="text-[14px] text-text-secondary mt-1 leading-[1.5]">{a.detail}</div>
                      </li>
                    ))}
                  </ol>
                  {cs.architectureNote && <p className="text-[14px] text-text-muted mt-3">{cs.architectureNote}</p>}
                </Section>
              )}

              {cs?.timeline && (
                <Section title="How it evolved">
                  <ol className="border-t border-rule">
                    {cs.timeline.map((m) => (
                      <li key={m.version} className="grid grid-cols-[72px_1fr] md:grid-cols-[84px_120px_1fr] gap-x-4 py-4 border-b border-rule">
                        <span className="display text-[17px]">{m.version}</span>
                        <span className="text-[14px] text-text-muted hidden md:block pt-[2px]">{m.date}</span>
                        <div>
                          <div className="text-[16px] font-semibold text-text">
                            {m.title} <span className="md:hidden text-[13px] font-normal text-text-muted">· {m.date}</span>
                          </div>
                          <p className="text-[15px] text-text-secondary leading-[1.55] mt-0.5">{m.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {cs?.decisions && (
                <Section title="Engineering decisions">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cs.decisions.map((d) => (
                      <div key={d.question} className="rounded-2xl p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
                        <h4 className="text-[16px] font-semibold text-text">{d.question}</h4>
                        <p className="text-[15px] text-text-secondary leading-[1.6] mt-1.5">{d.answer}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {project.lesson && (
                <Section title="What I learned">
                  <p className={`tone tone-${project.tone} rounded-2xl px-6 py-6 md:px-8 md:py-7 text-[18px] md:text-[20px] leading-[1.55] font-medium`}>
                    {project.lesson}
                  </p>
                </Section>
              )}

              <Section title="Built with">
                <ul className="flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <li key={t} className="chip">{t}</li>
                  ))}
                </ul>
              </Section>
            </div>
          </div>
        </div>
      </div>

      {shot !== null && <Lightbox items={project.screenshots} index={shot} onClose={() => setShot(null)} />}
    </>
  );
}
