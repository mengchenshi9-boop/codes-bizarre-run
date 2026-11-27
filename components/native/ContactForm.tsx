"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Status = "idle" | "sending" | "ok" | "error" | "invalid";

export default function ContactForm({ ui }: { ui: UiStrings }) {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email || !message) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email,
          message,
          page: window.location.pathname,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean };
      if (response.ok && body.ok) {
        setStatus("ok");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const statusText =
    status === "sending"
      ? ui.contactSending
      : status === "ok"
        ? ui.contactOk
        : status === "error"
          ? ui.contactError
          : status === "invalid"
            ? ui.contactInvalid
            : "";

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={handleSubmit} noValidate>
      <div className="cf-field">
        <label htmlFor="contact-name">{ui.contactNameLabel}</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" placeholder={ui.contactNamePlaceholder} />
      </div>
      <div className="cf-field">
        <label htmlFor="contact-email">{ui.contactEmailLabel}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder={ui.contactEmailPlaceholder} />
      </div>
      <div className="cf-field">
        <label htmlFor="contact-message">{ui.contactMessageLabel}</label>
        <textarea id="contact-message" name="message" rows={7} required placeholder={ui.contactMessagePlaceholder} />
      </div>
      <button className="btn btn-primary" type="submit" aria-disabled={status === "sending" ? "true" : undefined}>
        {status === "sending" ? ui.contactSending : ui.contactSubmit}
      </button>
      <p className="cf-status" data-shipsite-status role="status" aria-live="polite" data-state={status}>
        {statusText}
      </p>
    </form>
  );
}
