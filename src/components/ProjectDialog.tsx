"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/data/projects";
import { statusDot, statusLabel } from "@/hooks/useSystemStatus";
import Lightbox from "./ui/Lightbox";
import { lockScroll, unlockScroll } from "./ui/SmoothScroll";
import { useStatus } from "./StatusProvider";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9">
      <h3 className="eyebrow mb-4">{title}</h3>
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
    lockScroll();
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
      unlockScroll();
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm overflow-y-auto overscroll-contain"
        data-lenis-prevent
        onClick={onClose}
      >
        <div className="min-h-full flex items-start md:items-center justify-center p-3 md:p-8">
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative w-full max-w-4xl card rounded-3xl p-6 md:p-10 cursor-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 md:top-6 md:right-6 w-9 h-9 rounded-full border border-border text-text-muted hover:text-text hover:border-border-hover flex items-center justify-center cursor-pointer transition-colors"
            >
              ✕
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap pr-12">
              {project.badge && (
                <span className="px-2 py-0.5 rounded-full bg-accent-dim text-accent text-[11px] font-medium">{project.badge}</span>
              )}
              <span className="text-[12px] text-text-muted">{project.period}</span>
              <span className="flex items-center gap-1.5 text-[12px] text-text-muted">
                · <span className={`w-1.5 h-1.5 rounded-full ${statusDot[st]}`} aria-hidden /> {statusLabel[st]}
              </span>
            </div>
            <h2 id="project-dialog-title" className="text-[32px] md:text-[44px] font-bold tracking-[-0.04em] text-text leading-[1.05] mt-3">
              {project.name}
            </h2>
            <p className="text-[15px] text-accent font-medium mt-1.5">{project.tagline}</p>
            <p className="text-[16px] text-text-secondary leading-[1.7] mt-4 max-w-2xl">{project.summary}</p>

            <div className="flex flex-wrap gap-2.5 mt-6">
              <a href={project.url} target="_blank" rel="noopener noreferrer"
                className="px-4 py-2 text-[13px] font-medium text-on-accent bg-accent rounded-full hover:opacity-90 transition-opacity">
                Open live site ↗
              </a>
              {project.repo && (
                <a href={project.repo} target="_blank" rel="noopener noreferrer"
                  className="px-4 py-2 text-[13px] font-medium text-text border border-border rounded-full hover:border-border-hover hover:bg-bg-hover transition-colors">
                  Source on GitHub ↗
                </a>
              )}
            </div>

            {project.stats && (
              <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
                {project.stats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-bg-panel border border-border p-4">
                    <dt className="text-[11px] text-text-muted uppercase tracking-wider">{s.label}</dt>
                    <dd className="text-[22px] font-bold text-text leading-tight mt-1">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Gallery */}
            <Section title={`Screenshots · ${project.screenshots.length}`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.screenshots.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setShot(i)}
                    aria-label={`Enlarge ${s.label} screenshot`}
                    className={`group text-left cursor-zoom-in ${i === 0 && project.screenshots.length % 2 === 1 ? "sm:col-span-2" : ""}`}
                  >
                    <div className="shot-frame">
                      <div className="relative aspect-[16/10]">
                        <Image src={s.src} alt={`${project.name} ${s.label}`} fill sizes="(min-width: 768px) 440px, 100vw"
                          className="object-cover object-top group-hover:scale-[1.015] transition-transform duration-500" />
                      </div>
                    </div>
                    <div className="mt-2 text-[12px]">
                      <span className="text-text font-medium">{s.label}</span>
                      {s.caption && <span className="text-text-muted"> · {s.caption}</span>}
                    </div>
                  </button>
                ))}
              </div>
            </Section>

            <Section title="What it does">
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5 text-[14px] text-text-secondary leading-[1.6]">
                    <span className="text-accent shrink-0" aria-hidden>→</span>
                    {h}
                  </li>
                ))}
              </ul>
            </Section>

            {cs?.architecture && (
              <Section title="Architecture">
                <div className="flex flex-col md:flex-row md:items-stretch gap-2">
                  {cs.architecture.map((a, i) => (
                    <div key={a.title} className="flex flex-col md:flex-row items-center gap-2 flex-1">
                      <div className="w-full rounded-2xl bg-bg-panel border border-border p-4 h-full">
                        <div className="text-[14px] font-semibold text-text">{a.title}</div>
                        <div className="text-[12px] text-text-secondary mt-0.5">{a.detail}</div>
                      </div>
                      {i < cs.architecture!.length - 1 && <span className="text-accent md:rotate-0 rotate-90" aria-hidden>→</span>}
                    </div>
                  ))}
                </div>
                {cs.architectureNote && <p className="text-[13px] text-text-muted mt-3">{cs.architectureNote}</p>}
              </Section>
            )}

            {cs?.timeline && (
              <Section title="How it evolved">
                <ol className="relative border-l border-border ml-1.5 space-y-5">
                  {cs.timeline.map((m, i) => (
                    <li key={m.version} className="pl-5 relative">
                      <span className={`absolute -left-[5px] top-1.5 w-[9px] h-[9px] rounded-full border-2 ${
                        i === cs.timeline!.length - 1 ? "bg-accent border-accent" : "bg-bg-elevated border-border-hover"
                      }`} aria-hidden />
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className="text-[12px] font-mono text-accent">{m.version}</span>
                        <span className="text-[12px] text-text-muted">{m.date}</span>
                        <span className="text-[14px] font-semibold text-text">{m.title}</span>
                      </div>
                      <p className="text-[13px] text-text-secondary leading-[1.6] mt-1">{m.desc}</p>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {cs?.decisions && (
              <Section title="Engineering decisions">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {cs.decisions.map((d) => (
                    <div key={d.question} className="rounded-2xl bg-bg-panel border border-border p-5">
                      <h4 className="text-[14px] font-semibold text-text mb-1.5">{d.question}</h4>
                      <p className="text-[13px] text-text-secondary leading-[1.65]">{d.answer}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {project.lesson && (
              <Section title="What I learned">
                <p className="text-[15px] text-text leading-[1.7] pl-4 border-l-2 border-accent">{project.lesson}</p>
              </Section>
            )}

            <Section title="Built with">
              <div className="flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </div>
            </Section>
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {shot !== null && <Lightbox items={project.screenshots} index={shot} onClose={() => setShot(null)} />}
      </AnimatePresence>
    </>
  );
}
