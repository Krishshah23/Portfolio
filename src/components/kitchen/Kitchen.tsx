"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import { courses, cuisines, dishes, dishUrls, kitchenIntro, type Dish } from "@/data/kitchen";
import {
  certifications,
  channels,
  currently,
  education,
  experience,
  principles,
  profile,
  RESUME_PATH,
} from "@/data/site";
import { StatusProvider, useAllLatency, useAllStatus, useStatus } from "../StatusProvider";
import DishSheet from "./DishSheet";
import { PickSeal, ThaliMark } from "./marks";
import OrderSlip from "./OrderSlip";
import { plural, preloadShot, price, serveLine, service, serviceWord, tally } from "./status";
import Pantry from "./Pantry";
import { Floor, Lit } from "./table/Lit";
import TableCanvas, { type SceneState } from "./table/TableCanvas";
import type { Garnish } from "./table/stage";
import Thali, { bowls } from "./Thali";
import { garnishFor, PlatedTray } from "./Tray";
import { typeset } from "./typeset";

const tabs = [
  { id: "menu", label: "Menu" },
  { id: "chef", label: "The chef" },
  { id: "pantry", label: "Pantry" },
  { id: "order", label: "Custom order" },
];

const NBSP = "\u00A0";
/** Keeps "Tailwind CSS" or "Oct 2026" on one line. */
const nb = (s: string) => s.replace(/ /g, NBSP);
/** "Product Engineering Intern" → "Product engineering intern", for this page's sentence case. */
const sentence = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ block: "start" });

export default function Kitchen() {
  return (
    <StatusProvider urls={dishUrls}>
      <KitchenPage />
    </StatusProvider>
  );
}

/** Which section is in the middle band of the screen, for the tab bar. */
function useActiveSection(dep: string) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const ids = ["top", ...tabs.map((t) => t.id)];
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const current = ids.filter((id) => visible.has(id)).pop();
        if (current) setActive(current === "top" ? null : current);
      },
      { rootMargin: "-35% 0px -60% 0px" }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [dep]);
  return active;
}

function KitchenPage() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Dish | null>(null);
  // Dishes the visitor opened during this visit; they show up in "Your order" and at checkout.
  const [tried, setTried] = useState<Dish[]>([]);
  const order = (d: Dish) => setTried((prev) => (prev.some((p) => p.slug === d.slug) ? prev : [...prev, d]));
  const active = useActiveSection(query);

  /*
   * The page goes inert in the same render that opens a dish, and inert blurs
   * whatever had focus. So the opener is remembered here, at click time, and
   * gets focus back once the sheet is gone and the page is live again.
   */
  const returnTo = useRef<HTMLElement | null>(null);
  const openDish = (d: Dish) => {
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // An open dish is a history entry, so the phone's Back button closes it instead of leaving the page.
    history.pushState({ kitchenDish: d.slug }, "");
    setOpen(d);
  };
  const closeDish = () => {
    if (history.state?.kitchenDish) history.back(); // popstate below does the closing
    else setOpen(null);
  };
  /** From one dish straight to the next: still the same single step back to the menu. */
  const serveNext = (d: Dish) => {
    history.replaceState({ kitchenDish: d.slug }, "");
    setOpen(d);
  };
  useEffect(() => {
    const onPop = () => setOpen(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (open || !returnTo.current) return;
    returnTo.current.focus();
    returnTo.current = null;
  }, [open]);

  const pick = (q: string) => {
    setQuery(q);
    jumpTo("menu");
    // Focus follows the jump, landing on the line that says what matched; no keyboard pops up on phones.
    requestAnimationFrame(() => document.getElementById("menu-results")?.focus({ preventScroll: true }));
  };

  return (
    <div className="kitchen">
      <Floor />
      {/* An open dish has the table to itself: the page is cleared away, and out of reach, until it closes. */}
      <div inert={open !== null} className="k-page" data-away={open ? "" : undefined}>
        <a href="#menu" className="k-skip">Skip to the menu</a>
        <AppBar />

        <main id="main">
          <Restaurant onOpen={openDish} />
          <Tabs active={active} />

          <div className="k-wrap">
            <section id="menu" aria-labelledby="menu-title" className="k-menu">
              <div className="k-menu-head">
                <h2 id="menu-title" className="k-h2">The menu</h2>
                <SearchField query={query} setQuery={setQuery} />
              </div>
              <Menu query={query} setQuery={setQuery} onOpen={openDish} onOrder={order} tried={tried} />
            </section>

            <Chef />
            <Pantry onPick={pick} />
            <CustomOrder tried={tried} />
          </div>
        </main>

        <Footer />
        <CartBar tried={tried} />
      </div>

      {open && <DishSheet key={open.slug} dish={open} onClose={closeDish} onOrder={() => order(open)} onNext={serveNext} />}
    </div>
  );
}

/* ───────────────────────────── App bar and restaurant header ───────────────────────────── */

function AppBar() {
  return (
    <header className="k-appbar">
      <div className="k-wrap k-appbar-in">
        <a href="#top" className="k-brand">
          <ThaliMark size={26} />
          Krish’s Kitchen
        </a>
      </div>
    </header>
  );
}

/** The bowls as the table scene needs them; it reloads if this changes, so it lives outside the component. */
const tableBowls = bowls.map(({ x, y, size, dish }) => ({ x, y, size, picture: dish.plating.bowl }));

/** Without JavaScript there's no scene and no fallback swap, so plain CSS lays the thali. */
const noScriptThali =
  ".k-thali{background:url(/kitchen/thali.webp) center/cover}.k-hero .k-katori-name{visibility:visible!important}" +
  bowls.map(({ dish }, i) => `.k-katori-slot:nth-child(${i + 1}) .k-katori{padding:8.5%;background:url(${dish.plating.bowl}) center/cover content-box;border-radius:50%}`).join("");

function Restaurant({ onOpen }: { onOpen: (d: Dish) => void }) {
  const svc = service(tally(useAllStatus(), dishUrls));
  const now = experience.find((r) => r.current);
  const [scene, setScene] = useState<SceneState>("pending");

  return (
    <section id="top" aria-labelledby="kitchen-title">
      <div className="k-hero" data-scene={scene}>
        <noscript>
          <style>{noScriptThali}</style>
        </noscript>
        <TableCanvas bowls={tableBowls} onState={setScene} />
        <div className="k-wrap k-hero-in">
          <div className="k-hero-text">
            <h1 id="kitchen-title" className="k-name">Krish’s Kitchen</h1>
            <p className="k-cuisine">
              {cuisines.map((c, i) => (
                <Fragment key={c}>
                  {i > 0 && <span className="k-dot" aria-hidden>{`${NBSP}· `}</span>}
                  {i > 0 && <span className="sr-only">, </span>}
                  <span className="whitespace-nowrap">{c}</span>
                </Fragment>
              ))}
            </p>
            <p className="k-where">
              {profile.location}
              <span className="k-dot" aria-hidden> · </span>
              <span className="k-service" data-service={svc}>{serviceWord[svc]}</span>
            </p>
            <p className="k-lead">
              Apps by Krish Shah, a CS student and product engineer. Every bowl on this thali is a live app, checked
              from your browser as the page loaded. Tap one to see what’s in it.
            </p>
            <div className="k-rest-cta">
              <a href="#menu" className="k-btn k-btn-gold">See the menu</a>
              <a href="#order" className="k-btn k-btn-ghost">Place a custom order</a>
            </div>
          </div>
          <Thali onOpen={onOpen} still={scene === "static"} />
        </div>
      </div>

      <div className="k-wrap">
        <div className="k-facts">
          <Lit kind="plate" />
          <dl>
            {now && (
              <div>
                <dt>Now cooking at</dt>
                <dd>
                  <span className="k-fact-main">{now.org}</span>
                  <span className="k-fact-sub">{sentence(now.title)} since {nb(now.period.split(" – ")[0])}</span>
                </dd>
              </div>
            )}
            <div>
              <dt>Open to</dt>
              <dd>
                <span className="k-fact-main">Internships</span>
                <span className="k-fact-sub">and projects alongside them</span>
              </dd>
            </div>
            <div className="k-facts-cv">
              <dt className="sr-only">Résumé</dt>
              <dd>
                <a href={RESUME_PATH} download className="k-btn k-btn-cut">Résumé (PDF)</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Tabs({ active }: { active: string | null }) {
  return (
    <nav aria-label="Page" className="k-tabs">
      <div className="k-wrap k-tabs-in">
        {tabs.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="k-tab" aria-current={active === t.id ? "true" : undefined}>
            {t.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ───────────────────────────── The menu ───────────────────────────── */

function SearchField({ query, setQuery }: { query: string; setQuery: (q: string) => void }) {
  return (
    <div className={`k-search${query ? " k-search--filled" : ""}`} role="search">
      <Search size={18} strokeWidth={1.9} className="k-search-icon" aria-hidden />
      <input
        id="menu-search"
        type="search"
        value={query}
        autoComplete="off"
        spellCheck={false}
        placeholder="Search dishes or ingredients, like React"
        aria-label="Search dishes or ingredients, like React"
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && (
        <button type="button" onClick={() => setQuery("")} aria-label="Clear the search" className="icon-btn k-search-clear">
          <X size={18} strokeWidth={1.9} aria-hidden />
        </button>
      )}
    </div>
  );
}

function Menu({
  query,
  setQuery,
  onOpen,
  onOrder,
  tried,
}: {
  query: string;
  setQuery: (q: string) => void;
  onOpen: (d: Dish) => void;
  onOrder: (d: Dish) => void;
  tried: Dish[];
}) {
  const q = query.trim().toLowerCase();
  const matches = (d: Dish) => !q || [d.name, d.oneLiner, ...d.tech].some((s) => s.toLowerCase().includes(q));
  const shown = dishes.filter(matches);
  // The dagger only needs explaining when a time on the menu carries one.
  const slow = Object.values(useAllLatency()).some((ms) => ms > 3000);

  const picks = shown.filter((d) => d.tag === "Chef's pick");
  const groups = courses
    .map((c) => ({
      id: c.id === "main" ? "mains" : "sides",
      title: c.title,
      note: c.note,
      list: shown.filter((d) => d.course === c.id && d.tag !== "Chef's pick"),
    }))
    .filter((g) => g.list.length);

  return (
    <>
      <p id="menu-results" tabIndex={-1} aria-live="polite" className={q ? "k-results" : "sr-only"}>
        {q ? `${plural(shown.length, "dish", "dishes")} match \u201C${query.trim()}\u201D` : ""}
      </p>

      {shown.length === 0 ? (
        <div className="k-empty">
          <p className="k-empty-title">No dish with “{query.trim()}”</p>
          <p className="k-empty-body">Try a technology, like React, Flask or MongoDB.</p>
          <button type="button" onClick={() => setQuery("")} className="k-btn k-btn-quiet">
            Show the full menu
          </button>
        </div>
      ) : (
        <>
          {picks.length > 0 && (
            <ul id="picks" aria-label="Chef’s pick" className="k-picks">
              {picks.map((d) => (
                <PickCard key={d.slug} dish={d} onOpen={() => onOpen(d)} onOrder={() => onOrder(d)} />
              ))}
            </ul>
          )}
          <div className="k-menu-grid">
            <div className="k-courses">
              {groups.map((g) => (
                <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="k-group">
                  <div className="k-group-head">
                    <h3 id={`${g.id}-title`} className="k-group-title">{g.title}</h3>
                    <p className="k-group-note">{g.note}</p>
                  </div>
                  <ul className="k-dishes">
                    {g.list.map((d) => (
                      <DishCard key={d.slug} dish={d} onOpen={() => onOpen(d)} onOrder={() => onOrder(d)} />
                    ))}
                  </ul>
                </section>
              ))}
              <ul className="k-menukey">
                <li>Times are how long each app took to answer your browser when this page loaded.</li>
                {slow && (
                  <li>† Slower than 3{NBSP}s, usually an app on free hosting waking from sleep. Waking can take a minute or more.</li>
                )}
              </ul>
            </div>
            <Cart tried={tried} />
          </div>
        </>
      )}
    </>
  );
}

/** The measured time in the "price" slot, coloured by status. */
function Price({ status, ms }: { status: Parameters<typeof price>[0]; ms?: number }) {
  const p = price(status, ms);
  return (
    <span className="k-price" data-status={status} aria-hidden>
      <span className="k-mark k-mark--sm" data-status={status} />
      {p.word ? (
        p.text
      ) : (
        <span>
          {p.text}
          {NBSP}
          {p.unit}
          {p.dagger && <span className="k-dagger">†</span>}
        </span>
      )}
    </span>
  );
}

const orderLabel = (d: Dish, down: boolean) =>
  `Order ${d.name}: opens the live app in a new tab${down ? ". It isn’t answering right now." : ""}`;

function DishActions({ dish, down, onOpen, onOrder }: { dish: Dish; down: boolean; onOpen: () => void; onOrder: () => void }) {
  return (
    <div className="k-dish-actions">
      <a href={dish.url} target="_blank" rel="noopener noreferrer" onClick={onOrder} className="k-btn k-btn-brand"
        aria-label={orderLabel(dish, down)}>
        Order
      </a>
      <button type="button" onClick={onOpen} className="k-btn k-btn-quiet" aria-label={`See details of ${dish.name}`}>See details</button>
    </div>
  );
}

function DishCard({ dish, onOpen, onOrder }: { dish: Dish; onOpen: () => void; onOrder: () => void }) {
  const st = useStatus(dish.url);
  const ms = useAllLatency()[dish.url];
  const warm = () => preloadShot(dish.screenshots[0].src);

  return (
    <li id={`dish-${dish.slug}`} className="k-dish">
      <button type="button" onClick={onOpen} onPointerEnter={warm} tabIndex={-1} aria-hidden className="k-dish-media">
        <PlatedTray dish={dish} garnish={garnishFor(dish.slug, "menu")} sizes="(min-width: 640px) 400px, 100vw" />
      </button>
      <div className="k-dish-text">
        <div className="k-dish-top">
          <h4 className="k-dish-h">
            <button type="button" onClick={onOpen} onPointerEnter={warm} onFocus={warm} className="k-dish-name">
              {dish.name}
            </button>
            {dish.tag === "New" && <span className="k-new">New</span>}
          </h4>
          <Price status={st} ms={ms} />
          <span className="sr-only">{serveLine(st, ms)}</span>
        </div>
        <p className="k-oneliner">{typeset(dish.oneLiner)}</p>
        <p className="k-madewith">{dish.tech.slice(0, 4).map(nb).join(" · ")}</p>
        <DishActions dish={dish} down={st === "down"} onOpen={onOpen} onOrder={onOrder} />
      </div>
    </li>
  );
}

function PickCard({ dish, onOpen, onOrder }: { dish: Dish; onOpen: () => void; onOrder: () => void }) {
  const st = useStatus(dish.url);
  const ms = useAllLatency()[dish.url];
  const warm = () => preloadShot(dish.screenshots[0].src);

  return (
    <li id={`dish-${dish.slug}`} className="k-pick">
      <div className="k-pick-text">
        <p className="k-pick-badge">
          <PickSeal />
          Chef’s pick
        </p>
        <h3 className="k-pick-h">
          <button type="button" onClick={onOpen} onPointerEnter={warm} onFocus={warm} className="k-dish-name">
            {dish.name}
          </button>
        </h3>
        <Price status={st} ms={ms} />
        <span className="sr-only">{serveLine(st, ms)}</span>
        <p className="k-pick-line">{typeset(dish.oneLiner)}</p>
        <p className="k-madewith">{dish.tech.slice(0, 5).map(nb).join(" · ")}</p>
        <DishActions dish={dish} down={st === "down"} onOpen={onOpen} onOrder={onOrder} />
      </div>
      <button type="button" onClick={onOpen} onPointerEnter={warm} tabIndex={-1} aria-hidden className="k-pick-media">
        <PlatedTray dish={dish} garnish={garnishFor(dish.slug, "menu")} sizes="(min-width: 768px) 620px, 100vw" eager />
      </button>
    </li>
  );
}

function Cart({ tried }: { tried: Dish[] }) {
  return (
    <aside aria-labelledby="cart-title" className="k-cart">
      <div className="k-rail" aria-hidden><Lit kind="rail" pad={24} /></div>
      <div className="k-slip-wrap"><div className="k-slip k-paper">
      <h2 id="cart-title" className="k-cart-title">Your order</h2>
      {tried.length === 0 ? (
        <div className="k-cart-empty">
          <ThaliMark size={40} />
          <p>Nothing yet. Order a dish to open the live app, and it shows up here.</p>
        </div>
      ) : (
        <ul className="k-cart-list">
          {tried.map((d) => (
            <CartLine key={d.slug} dish={d} />
          ))}
        </ul>
      )}
      <div className="k-cart-foot">
        <p>Hiring for an internship, or have a project in mind?</p>
        <a href="#order" className="k-btn k-btn-brand k-btn--block">Place a custom order</a>
      </div>
      </div></div>
    </aside>
  );
}

function CartLine({ dish }: { dish: Dish }) {
  const st = useStatus(dish.url);
  return (
    <li>
      <span className="k-mark k-mark--sm" data-status={st} aria-hidden />
      <span className="k-cart-name">{dish.name}</span>
      <span className="k-cart-state">opened</span>
    </li>
  );
}

/* ───────────────────────────── Chef, pantry, order ───────────────────────────── */

function SectionHead({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <div className="k-sec-head">
      <h2 id={id} className="k-h2">{title}</h2>
      {note && <p className="k-sec-note">{note}</p>}
    </div>
  );
}

const onTheCard: readonly Garnish[] = [
  { what: "bay", x: 0.96, y: 0.03, size: 200, turn: 0.5, lift: 1 },
  { what: "anise", x: 0.05, y: 0.985, size: 140, lift: 1 },
];

function Chef() {
  return (
    <section id="chef" aria-labelledby="chef-title" className="k-section">
      <SectionHead id="chef-title" title="The chef" />
      <div className="k-chef">
        <div className="k-chef-card k-paper">
          <Lit garnish={onTheCard} pad={90} />
          <div className="k-chef-top">
            <span className="k-avatar" aria-hidden>KS</span>
            <div>
              <p className="k-chef-name">Krish Shah</p>
              <p className="k-chef-meta">{profile.location}</p>
            </div>
          </div>
          <p className="k-intro">{typeset(kitchenIntro)}</p>
          <p className="k-focus">{typeset(profile.focus)}</p>
          <dl className="k-currently">
            {currently.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="k-chef-side">
          <h3 className="k-h3">Kitchens I’ve worked in</h3>
          <ol className="k-jobs">
            {experience.map((r) => (
              <li key={r.org}>
                <div className="k-job-line">
                  <span className="k-job-org">{r.org}</span>
                  {r.current && <span className="k-nowchip">Now</span>}
                  <span className="k-job-period">{nb(r.period)}</span>
                </div>
                <p className="k-job-title">{sentence(r.title)}</p>
                <ul className="k-bullets">
                  {r.points.map((p) => (
                    <li key={p}>{typeset(p)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <h3 className="k-h3 k-h3--gap">Training and licences</h3>
          <ul className="k-licences">
            <li>
              <span className="k-lic-name">{education.degree}</span>
              <span className="k-lic-from">
                {education.school}, {nb(education.period)}
              </span>
            </li>
            {certifications.map((c) => (
              <li key={c.name}>
                <span className="k-lic-name">{c.name}</span>
                <span className="k-lic-from">{c.issuer}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="k-h3 k-h3--gap">How this kitchen works</h3>
      <ul className="k-rules">
        {principles.map((p) => (
          <li key={p.title}>
            <p className="k-rule-title">{p.title}</p>
            <p className="k-rule-body">{typeset(p.body)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const byTheTicket: readonly Garnish[] = [
  { what: "bayLeaf", x: 0.52, y: 0.66, size: 230, turn: 0.35 },
  { what: "marigolds", x: 0.27, y: 0.46, size: 270, turn: -0.3 },
  { what: "petals", x: 0.78, y: 0.4, size: 240, turn: 0.9 },
];

function CustomOrder({ tried }: { tried: Dish[] }) {
  return (
    <section id="order" aria-labelledby="order-title" className="k-section">
      <SectionHead
        id="order-title"
        title="Custom order"
        note="Hiring for an internship, or have a project in mind? Fill in the ticket and I’ll reply by email."
      />
      <div className="k-orderwrap">
        <OrderSlip tried={tried} />
        <div className="k-channels">
          <h3 className="k-channels-title">Or find me here</h3>
          <ul>
            {channels.map((c) => {
              const mail = c.href.startsWith("mailto:");
              return (
                <li key={c.label}>
                  <a href={c.href} target={mail ? undefined : "_blank"} rel={mail ? undefined : "noopener noreferrer"}
                    className="k-channel">
                    <span className="k-channel-label">{c.label}</span>
                    <span className="k-channel-handle">{c.handle}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="k-scatter" aria-hidden><Lit garnish={byTheTicket} pad={60} /></div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── Footer and cart bar ───────────────────────────── */

function Footer() {
  return (
    <footer className="k-footer">
      <div className="k-wrap k-footer-in">
        <p className="k-footer-mark">
          <ThaliMark size={22} />
          Krish’s Kitchen
        </p>
        <p className="k-footer-about">
          Apps by Krish Shah, a CS student and product engineer in Ahmedabad. Open to internships, and projects
          alongside them.
        </p>
        <ul className="k-footer-links">
          {channels.map((c) => {
            const mail = c.href.startsWith("mailto:");
            return (
              <li key={c.label}>
                <a href={c.href} target={mail ? undefined : "_blank"} rel={mail ? undefined : "noopener noreferrer"}
                  className="k-footlink">
                  {c.label}
                </a>
              </li>
            );
          })}
          <li>
            <a href={RESUME_PATH} download className="k-footlink">Résumé (PDF)</a>
          </li>
          <li>
            <Link href="/classic" className="k-footlink">Classic site</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

function CartBar({ tried }: { tried: Dish[] }) {
  // Hidden while the header's own buttons or the checkout are on screen: it would only repeat them.
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const targets = [document.querySelector(".k-rest-cta"), document.getElementById("order")].filter(
      (el): el is Element => el !== null
    );
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) onScreen.add(e.target);
        else onScreen.delete(e.target);
      }
      setHidden(onScreen.size > 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <a href="#order" className="k-cartbar" data-hidden={hidden ? "" : undefined} aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}>
      <span className="k-cartbar-left">
        <span className="k-cartbar-count">
          {tried.length ? plural(tried.length, "dish opened", "dishes opened") : "Open to internships"}
        </span>
        <span className="k-cartbar-sub">
          {tried.length ? tried.map((d) => d.name).join(", ") : "and projects alongside them"}
        </span>
      </span>
      <span className="k-cartbar-cta">
        Custom order
        <ChevronRight size={18} strokeWidth={2.2} aria-hidden />
      </span>
    </a>
  );
}
