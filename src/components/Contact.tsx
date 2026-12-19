"use client";

import { useState } from "react";
import { channels, currently, RESUME_PATH } from "@/data/site";
import SectionHeader from "./ui/SectionHeader";

// Web3Forms public access key: safe to ship, it only allows sending to the owner's inbox.
const WEB3FORMS_KEY = "66a38b50-a87d-4364-ab53-291c24dbb149";

type Status = "idle" | "sending" | "sent" | "error";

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
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeader
          eyebrow="Contact"
          title="Let's build something"
          description="Write to me about anything on this page, a project idea, or something you're building."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
          {/* Form */}
          <div className="card lg:col-span-7 lg:row-span-2 p-6 sm:p-8 md:p-9">
            <h3 className="display text-[24px]">Send a message</h3>
            <p className="text-[16px] text-text-secondary mt-1.5 mb-7">
              Project ideas, questions about my work, or just a chat about what you&apos;re building.
            </p>
            <form onSubmit={send} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[14px] font-medium text-text-secondary mb-1.5">Name</span>
                  <input type="text" required autoComplete="name" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
                </label>
                <label className="block">
                  <span className="block text-[14px] font-medium text-text-secondary mb-1.5">Email</span>
                  <input type="email" required autoComplete="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" />
                </label>
              </div>
              <label className="block">
                <span className="block text-[14px] font-medium text-text-secondary mb-1.5">Message</span>
                <textarea required rows={6} value={form.msg}
                  onChange={(e) => setForm({ ...form, msg: e.target.value })} className="field resize-y min-h-[150px]" />
              </label>
              <button type="submit" disabled={status === "sending"}
                className="btn btn-primary disabled:opacity-60 disabled:cursor-not-allowed">
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
            <div aria-live="polite">
              {status === "sent" && (
                <p className="mt-5 tone tone-sage rounded-2xl px-4 py-3 text-[15px]">
                  Message delivered. I&apos;ll get back to you soon.
                </p>
              )}
              {status === "error" && (
                <p className="mt-5 tone tone-rose rounded-2xl px-4 py-3 text-[15px]">
                  Something went wrong. Email me at{" "}
                  <a href="mailto:krish23076@gmail.com" className="link font-medium">krish23076@gmail.com</a>
                </p>
              )}
            </div>
          </div>

          {/* Channels */}
          <div className="tone tone-sky elevated rounded-[24px] lg:col-span-5 p-3 sm:p-4">
            <ul>
              {channels.map((c) => (
                <li key={c.label}>
                  <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 rounded-2xl px-4 py-3 hover:bg-[var(--chip-on-tone)] transition-colors">
                    <span>
                      <span className="block text-[16px] font-semibold">{c.label}</span>
                      <span className="block text-[14px] tone-soft">{c.handle}</span>
                    </span>
                    <span className="tone-soft" aria-hidden>↗</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={RESUME_PATH} download
                  className="flex items-center justify-between gap-4 rounded-2xl px-4 py-3 hover:bg-[var(--chip-on-tone)] transition-colors">
                  <span>
                    <span className="block text-[16px] font-semibold">Résumé</span>
                    <span className="block text-[14px] tone-soft">PDF, 1 page</span>
                  </span>
                  <span className="tone-soft" aria-hidden>↓</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Currently */}
          <div className="card lg:col-span-5 p-6 sm:p-8">
            <h3 className="display text-[22px]">Currently</h3>
            <dl className="mt-4 space-y-2.5">
              {currently.map((c) => (
                <div key={c.label} className="grid grid-cols-[96px_1fr] gap-4 text-[15px]">
                  <dt className="text-text-muted">{c.label}</dt>
                  <dd className="text-text">{c.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
