"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { channels, currently, RESUME_PATH } from "@/data/site";
import SR from "./ui/ScrollReveal";
import SectionHeader from "./ui/SectionHeader";

// Web3Forms public access key: safe to ship, it only allows sending to the owner's inbox.
const WEB3FORMS_KEY = "66a38b50-a87d-4364-ab53-291c24dbb149";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full px-4 py-3 rounded-xl bg-bg-panel border border-border text-[14px] text-text placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", msg: "" });
  const [status, setStatus] = useState<Status>("idle");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: form.name,
          email: form.email,
          message: form.msg,
          from_name: "Portfolio Contact",
          subject: `Portfolio message from ${form.name}`,
        }),
      });
      const data = await res.json();
      setStatus(data.success ? "sent" : "error");
      if (data.success) setForm({ name: "", email: "", msg: "" });
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), 6000);
  };

  return (
    <section id="contact" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <SectionHeader
          index="04"
          eyebrow="Contact"
          title="Let's build something"
          description="I'm looking for a software development internship. Questions about anything on this page are welcome too."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4">
          {/* Form */}
          <SR className="lg:col-span-7 lg:row-span-2 h-full">
            <div className="card p-6 md:p-8 h-full">
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-text">Send a message</h3>
              <p className="text-[14px] text-text-secondary mt-1 mb-6">
                Internship opportunities, project ideas, or just a chat about what you&apos;re building.
              </p>
              <form onSubmit={send} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="sr-only">Name</span>
                    <input type="text" required autoComplete="name" placeholder="Name" value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
                  </label>
                  <label className="block">
                    <span className="sr-only">Email</span>
                    <input type="email" required autoComplete="email" placeholder="Email" value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
                  </label>
                </div>
                <label className="block">
                  <span className="sr-only">Message</span>
                  <textarea required rows={6} placeholder="Message" value={form.msg}
                    onChange={(e) => setForm({ ...form, msg: e.target.value })} className={`${field} resize-none`} />
                </label>
                <button type="submit" disabled={status === "sending"}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-accent text-on-accent text-[13px] font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
              </form>
              <div aria-live="polite">
                <AnimatePresence>
                  {status === "sent" && (
                    <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="mt-4 px-4 py-2.5 rounded-xl bg-success-dim text-[13px] text-success">
                      Message delivered. I&apos;ll get back to you soon.
                    </motion.p>
                  )}
                  {status === "error" && (
                    <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="mt-4 px-4 py-2.5 rounded-xl bg-red-500/10 text-[13px] text-red-600">
                      Something went wrong. Email me at{" "}
                      <a href="mailto:krish23076@gmail.com" className="underline">krish23076@gmail.com</a>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </SR>

          {/* Channels */}
          <SR delay={0.05} className="lg:col-span-5 h-full">
            <div className="card p-3 h-full">
              <ul>
                {channels.map((c) => (
                  <li key={c.label}>
                    <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                      className="group flex items-center justify-between px-4 py-3 rounded-xl hover:bg-bg-hover transition-colors">
                      <span>
                        <span className="block text-[14px] font-medium text-text">{c.label}</span>
                        <span className="block text-[12px] text-text-muted">{c.handle}</span>
                      </span>
                      <span className="text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all" aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href={RESUME_PATH} download
                    className="group flex items-center justify-between px-4 py-3 rounded-xl hover:bg-bg-hover transition-colors">
                    <span>
                      <span className="block text-[14px] font-medium text-text">Résumé</span>
                      <span className="block text-[12px] text-text-muted">PDF · 1 page</span>
                    </span>
                    <span className="text-text-muted group-hover:text-accent transition-colors" aria-hidden>↓</span>
                  </a>
                </li>
              </ul>
            </div>
          </SR>

          {/* Currently */}
          <SR delay={0.1} className="lg:col-span-5 h-full">
            <div className="card p-6 md:p-7 h-full">
              <span className="eyebrow">Currently</span>
              <dl className="mt-4 space-y-2.5">
                {currently.map((c) => (
                  <div key={c.label} className="flex gap-4 text-[13px]">
                    <dt className="text-text-muted w-20 shrink-0">{c.label}</dt>
                    <dd className="text-text-secondary">{c.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </SR>
        </div>
      </div>
    </section>
  );
}
