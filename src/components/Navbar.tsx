"use client";

import { useEffect, useState } from "react";
import { ThemeSwitch } from "./ui/ThemeToggle";
import { RESUME_PATH } from "@/data/site";

const links = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Notes", href: "#notes" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Highlight the nav link for the section crossing the upper part of the viewport.
  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    const onTop = () => window.scrollY < 200 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-bg border-b border-rule">
      <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        <a href="#" className="display text-[20px]">
          Krish Shah
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              aria-current={active === l.href ? "location" : undefined}
              className={`px-3.5 py-2 rounded-full text-[15px] font-medium transition-colors ${
                active === l.href ? "bg-bg-subtle text-text" : "text-text-secondary hover:text-text"
              }`}
            >
              {l.label}
            </a>
          ))}
          <span className="ml-2">
            <ThemeSwitch />
          </span>
          <a href={RESUME_PATH} download className="btn btn-primary btn-sm ml-1">
            Résumé
          </a>
        </nav>

        <div className="flex md:hidden items-center gap-1">
          <ThemeSwitch />
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="btn btn-outline btn-sm"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="md:hidden border-t border-rule bg-bg">
          <ul className="max-w-6xl mx-auto px-5 py-4 space-y-1">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="display block rounded-2xl px-4 py-3 text-[24px] hover:bg-bg-subtle"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="px-4 pt-3 pb-2">
              <a href={RESUME_PATH} download onClick={() => setOpen(false)} className="btn btn-primary">
                Download résumé
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
