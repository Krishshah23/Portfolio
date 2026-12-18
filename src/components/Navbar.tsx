"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeSwitch } from "./ui/ThemeToggle";
import { RESUME_PATH } from "@/data/site";

const links = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Notes", href: "#notes" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Highlight the nav link for the section that crosses the upper part of the viewport.
  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }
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
    const h = () => setScrolled(window.scrollY > 30);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="fixed top-3 inset-x-0 z-50 px-3 md:px-6"
      >
        <div
          className={`max-w-6xl mx-auto flex items-center justify-between h-12 pl-4 pr-2 rounded-full border transition-all duration-300 ${
            scrolled || open
              ? "bg-bg-elevated/80 backdrop-blur-md border-border shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)]"
              : "bg-transparent border-transparent"
          }`}
        >
          <a href="#" className="flex items-center gap-2 text-[14px] font-semibold text-text tracking-tight">
            <span className="w-6 h-6 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center" aria-hidden>
              K
            </span>
            Krish Shah
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-0.5">
            {links.map((l) => (
              <a key={l.label} href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`px-3 py-1.5 rounded-full text-[13px] transition-colors ${
                  active === l.href ? "text-text bg-bg-hover" : "text-text-secondary hover:text-text hover:bg-bg-hover"
                }`}>
                {l.label}
              </a>
            ))}
            <span className="mx-2 h-4 w-px bg-border" aria-hidden />
            <ThemeSwitch />
            <a href={RESUME_PATH} download
              className="ml-2 px-4 py-1.5 text-[12px] font-medium text-on-accent bg-accent rounded-full hover:opacity-90 transition-opacity">
              Résumé
            </a>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <ThemeSwitch />
            <button
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-50 px-3 py-1.5 rounded-full border border-border text-text-secondary text-[13px] cursor-pointer"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-bg flex flex-col items-center justify-center gap-6"
          >
            {links.map((l, i) => (
              <motion.a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 + 0.1 }}
                className="text-2xl font-semibold tracking-tight text-text"
              >
                {l.label}
              </motion.a>
            ))}
            <motion.a
              href={RESUME_PATH}
              download
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-2 px-6 py-3 text-[14px] font-medium text-on-accent bg-accent rounded-full"
            >
              Download résumé
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
