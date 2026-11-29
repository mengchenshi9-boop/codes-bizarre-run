"use client";

// The contact form. Posts to the site's own Worker route (/api/_site/contact),
// which stores the message in D1. The retention statement sits above the
// fields, before anything is typed (owner rule P25).

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = "idle" | "sending" | "ok" | "error" | "invalid";

export function ContactForm({ ui, path }: { ui: UiStrings; path: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL.test(email.trim()) || message.trim().length < 2) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          path,
        }),
      });
      const data: { ok?: boolean } = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("ok");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const statusText =
    status === "sending"
      ? ui.formSending
      : status === "ok"
        ? ui.formOk
        : status === "error"
          ? ui.formError
          : status === "invalid"
            ? ui.formInvalid
            : "";

  return (
    <form className="form-panel" data-shipsite-contact onSubmit={(event) => void onSubmit(event)} noValidate>
      <h2 className="form-title">{ui.formTitle}</h2>
      <p className="form-intro">{ui.formIntro}</p>
      <p className="retention" data-retention>{ui.retention}</p>
      <div className="fields">
        <div className="field">
          <label htmlFor="contact-name">
            {ui.fieldName}
            <span className="field-optional">{ui.fieldNameOptional}</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">{ui.fieldEmail}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-describedby="contact-email-note"
          />
          <p className="field-note" id="contact-email-note">{ui.fieldEmailNote}</p>
        </div>
        <div className="field field--wide">
          <label htmlFor="contact-message">{ui.fieldMessage}</label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            placeholder={ui.messagePlaceholder}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
      </div>
      <button className="btn-primary" type="submit" data-state={status}>
        {status === "sending" ? ui.formSending : ui.formSubmit}
      </button>
      <p className="cf-status" data-shipsite-status role="status" aria-live="polite" data-state={status}>
        {statusText}
      </p>
    </form>
  );
}
