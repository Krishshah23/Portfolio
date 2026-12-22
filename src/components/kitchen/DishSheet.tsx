"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { dishes, hostOf, type Dish } from "@/data/kitchen";
import Lightbox from "../ui/Lightbox";
import { useAllLatency, useStatus } from "../StatusProvider";
import { PickSeal } from "./marks";
import { serveLine, sheetCaption } from "./status";
import { Lit } from "./table/Lit";
import Tray, { garnishFor, PlatedTray } from "./Tray";
import { typeset } from "./typeset";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="k-block">
      <h3 className="k-block-title">{title}</h3>
      {children}
    </section>
  );
}

/** One dish with the whole table to itself: the app on its tray, then everything about it. */
export default function DishSheet({
  dish, onClose, onOrder, onNext,
}: { dish: Dish; onClose: () => void; onOrder: () => void; onNext: (d: Dish) => void }) {
  const [current, setCurrent] = useState(0);
  const [shot, setShot] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shotOpen = useRef(false);
  // The sheet goes inert while the lightbox is open, which blurs the zoom button; remember it to refocus on close.
  const zoomFrom = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const st = useStatus(dish.url);
  const ms = useAllLatency()[dish.url];
  const cs = dish.caseStudy;
  const view = dish.screenshots[current];
  const next = dishes[(dishes.findIndex((d) => d.slug === dish.slug) + 1) % dishes.length];

  useEffect(() => {
    onCloseRef.current = onClose;
    shotOpen.current = shot !== null;
  });

  useEffect(() => {
    if (shot !== null || !zoomFrom.current) return;
    zoomFrom.current.focus();
    zoomFrom.current = null;
  }, [shot]);

  // Focus moves in on open; the page puts it back on the opener after close (see Kitchen.tsx).
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (shotOpen.current) return; // the lightbox handles its own keys
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab" && panelRef.current) {
        // keep focus inside the sheet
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
    };
  }, []);

  const actions = (
    <>
      <a href={dish.url} target="_blank" rel="noopener noreferrer" onClick={onOrder} className="k-btn k-btn-brand k-btn--lg"
        aria-label={`Order ${dish.name}: opens the live app in a new tab`}>
        Order
      </a>
      {dish.repo && (
        <a href={dish.repo} target="_blank" rel="noopener noreferrer" className="k-btn k-btn-quiet k-btn--lg">
          Source code
        </a>
      )}
    </>
  );

  return (
    <>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="dish-title" className="k-served" inert={shot !== null}>
        <div className="k-served-bar">
          <div className="k-wrap">
            <button ref={closeRef} type="button" onClick={onClose} className="k-back">
              <ArrowLeft size={18} strokeWidth={2} aria-hidden />
              Back to the menu
            </button>
          </div>
        </div>

        <div className="k-wrap k-served-in">
          <div className="k-served-top">
            <div className="k-served-media" style={{ "--shot": `${dish.shotSize.width} / ${dish.shotSize.height}` } as CSSProperties}>
              <button
                type="button"
                onClick={(e) => {
                  zoomFrom.current = e.currentTarget;
                  setShot(current);
                }}
                aria-label={`Enlarge the ${view.label} screenshot`}
                className="k-served-shot"
              >
                <Tray garnish={garnishFor(dish.slug, "page")}>
                  <Image src={view.src} alt={`${dish.name} ${view.label}`} fill sizes="(min-width: 1000px) 680px, 100vw" loading="eager" />
                </Tray>
              </button>
              <p className="k-served-cap">{view.caption ? `${view.label}: ${typeset(view.caption)}` : view.label}</p>

              {dish.screenshots.length > 1 && (
                <ul className="k-thumbs" aria-label="Screenshots">
                  {dish.screenshots.map((s, i) => (
                    <li key={s.src}>
                      <button
                        type="button"
                        onClick={() => setCurrent(i)}
                        aria-label={`Show the ${s.label} screenshot`}
                        aria-pressed={i === current}
                        className="k-thumb"
                      >
                        <Image src={s.src} alt="" fill sizes="110px" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="k-served-text">
              <div className="k-served-meta">
                <span className="k-mark k-mark--sm" data-status={st} aria-hidden />
                <span className="k-served-serve" data-status={st}>{serveLine(st, ms)}</span>
                {dish.tag === "Chef's pick" && (
                  <span className="k-served-tag">
                    <PickSeal />
                    Chef’s pick
                  </span>
                )}
                {dish.tag === "New" && <span className="k-new">New</span>}
              </div>
              <h2 id="dish-title" className="k-served-title">{dish.name}</h2>
              <p className="k-served-summary">{typeset(dish.summary)}</p>
              <p className="k-served-tech">
                {dish.tech.map((t) => (
                  <span key={t} className="k-chip">{t}</span>
                ))}
              </p>
              <div className="k-served-actions">{actions}</div>
              <p className="k-served-note">{sheetCaption(st, hostOf(dish.url))}</p>
            </div>
          </div>

          {dish.stats && (
            <div className="k-stats">
              <Lit kind="plate" />
              <dl style={{ "--n": dish.stats.length } as CSSProperties}>
                {dish.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className={dish.lesson ? "k-served-pair" : undefined}>
            <Block title="What’s in it">
              <ul className="k-bullets">
                {dish.highlights.map((h) => (
                  <li key={h}>{typeset(h)}</li>
                ))}
              </ul>
            </Block>
            {dish.lesson && (
              <aside className="k-note k-paper" aria-labelledby="lesson-title">
                <h3 id="lesson-title" className="k-note-title">What I learned</h3>
                <p>{typeset(dish.lesson)}</p>
              </aside>
            )}
          </div>

          {cs?.architecture && (
            <Block title="How it’s made">
              <ol className="k-flow">
                {cs.architecture.map((a) => (
                  <li key={a.title}>
                    <p className="k-flow-title">{a.title}</p>
                    <p className="k-flow-detail">{typeset(a.detail)}</p>
                  </li>
                ))}
              </ol>
              {cs.architectureNote && <p className="k-flow-note">{typeset(cs.architectureNote)}</p>}
            </Block>
          )}

          {cs?.decisions && (
            <Block title="Kitchen decisions">
              <dl className="k-decisions">
                {cs.decisions.map((d) => (
                  <div key={d.question}>
                    <dt>{typeset(d.question)}</dt>
                    <dd>{typeset(d.answer)}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          )}

          <button type="button" onClick={() => onNext(next)} className="k-next">
            <span className="k-next-text">
              <span className="k-next-label">Next on the menu</span>
              <span className="k-next-name">
                {next.name}
                <ArrowRight size={26} strokeWidth={1.75} aria-hidden />
              </span>
              <span className="k-next-line">{typeset(next.oneLiner)}</span>
            </span>
            <PlatedTray dish={next} sizes="280px" />
          </button>
        </div>

        {/* On phones the way in stays in reach, like an app's add-to-order bar. */}
        <div className="k-served-dock">{actions}</div>
      </div>

      {shot !== null && <Lightbox items={dish.screenshots} index={shot} onClose={() => setShot(null)} />}
    </>
  );
}
