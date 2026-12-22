"use client";

import { useRef, useState } from "react";
import type { Dish } from "@/data/kitchen";
import { Lit } from "./table/Lit";

// Web3Forms public access key: safe to ship, it only allows sending to the owner's inbox.
const WEB3FORMS_KEY = "66a38b50-a87d-4364-ab53-291c24dbb149";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * The contact form as a kitchen order ticket, hanging from a brass rail. Dishes
 * the visitor opened during this visit are printed on it and sent with the message.
 */
export default function OrderSlip({ tried }: { tried: Dish[] }) {
  const [form, setForm] = useState({ name: "", email: "", msg: "" });
  const [status, setStatus] = useState<Status>("idle");
  const errorRef = useRef<HTMLParagraphElement>(null);

  // Editing the ticket again clears the last result, so an old "placed" or error never sits next to new text.
  const edit = (patch: Partial<typeof form>) => {
    setForm({ ...form, ...patch });
    if (status === "sent" || status === "error") setStatus("idle");
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return; // the button stays focusable while sending, so guard double sends here
    setStatus("sending");
    const triedLine = tried.length ? `\n\nDishes opened on the site: ${tried.map((d) => d.name).join(", ")}` : "";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: form.name,
          email: form.email,
          message: form.msg + triedLine,
          from_name: "Portfolio Contact",
          subject: `Portfolio message from ${form.name}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("sent");
        setForm({ name: "", email: "", msg: "" });
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  return (
    <div className="k-ticket">
      <div className="k-rail" aria-hidden><Lit kind="rail" pad={30} /></div>
      <div className="k-slip-wrap">
        <form onSubmit={send} className="k-slip k-paper" aria-labelledby="ticket-title">
          <div className="k-slip-head">
            <p id="ticket-title" className="k-slip-title">Krish’s Kitchen</p>
            <p className="k-slip-sub">Kitchen order ticket · Ahmedabad</p>
          </div>

          <hr className="k-slip-rule" />

          <ul className="k-slip-items">
            <li>
              <span>1 × Custom order</span>
              <span className="k-slip-muted">below</span>
            </li>
            {tried.map((d) => (
              <li key={d.slug}>
                <span>1 × {d.name}</span>
                <span className="k-slip-muted">opened</span>
              </li>
            ))}
          </ul>
          {tried.length > 0 && <p className="k-slip-note">Dishes you opened are sent with your message.</p>}

          <hr className="k-slip-rule" />

          <div className="k-slip-fields">
            <div>
              <label htmlFor="ticket-name" className="k-label">Your name</label>
              <input id="ticket-name" type="text" required autoComplete="name" value={form.name}
                onChange={(e) => edit({ name: e.target.value })} className="k-field" />
            </div>
            <div>
              <label htmlFor="ticket-email" className="k-label">Your email</label>
              <input id="ticket-email" type="email" required autoComplete="email" value={form.email}
                onChange={(e) => edit({ email: e.target.value })} className="k-field" />
            </div>
            <div>
              <label htmlFor="ticket-order" className="k-label">What you’d like</label>
              <textarea id="ticket-order" required rows={4} value={form.msg} placeholder="An internship, a project, or a question"
                onChange={(e) => edit({ msg: e.target.value })} className="k-field k-field--ruled" />
            </div>
          </div>

          <hr className="k-slip-rule" />

          <button type="submit" aria-disabled={status === "sending" || undefined} className="k-btn k-btn-brand k-btn--lg k-btn--block">
            {status === "sending" ? "Placing order…" : "Place order"}
          </button>

          <div aria-live="polite" className="k-result">
            {status === "sent" && (
              <p className="k-result-ok">
                <span className="k-mark k-mark--sm" data-status="up" aria-hidden />
                Order placed. I’ll reply to your email soon.
              </p>
            )}
            {status === "error" && (
              <p ref={errorRef} tabIndex={-1} className="k-result-err">
                The order didn’t go through. Email me at{" "}
                <a href="mailto:krish23076@gmail.com" className="k-link">krish23076@gmail.com</a>.
              </p>
            )}
          </div>

          <p className="k-slip-thanks">Thank you for visiting</p>
        </form>
      </div>
    </div>
  );
}
