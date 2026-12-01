"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type FormState = "idle" | "sending" | "ok" | "error" | "invalid";

/** The site's contact form. Posts to the site's own Worker, which stores the
 *  message in D1 and answers so this form can report the real outcome. */
export function ContactForm({ ui }: { ui: UiStrings }) {
  const [state, setState] = useState<FormState>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email || !message) {
      setState("invalid");
      return;
    }
    setState("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          email,
          reason: String(data.get("reason") ?? "").trim(),
          message,
          path: window.location.pathname,
        }),
      });
      if (!response.ok) throw new Error(`contact failed: ${response.status}`);
      form.reset();
      setState("ok");
    } catch {
      setState("error");
    }
  }

  const statusText =
    state === "sending"
      ? ui.formSending
      : state === "ok"
        ? ui.formOk
        : state === "invalid"
          ? ui.formInvalid
          : state === "error"
            ? ui.formError
            : "";

  const statusClass =
    state === "ok"
      ? "form-status form-status--ok"
      : state === "idle"
        ? "form-status"
        : "form-status form-status--error";

  return (
    <form data-shipsite-contact onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-reason">{ui.formReasonLabel}</label>
        <select id="contact-reason" name="reason" defaultValue="code">
          <option value="code">{ui.formReasonCodes}</option>
          <option value="reward">{ui.formReasonReward}</option>
          <option value="privacy">{ui.formReasonPrivacy}</option>
          <option value="other">{ui.formReasonOther}</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="contact-name">
          {ui.fieldName}
          {ui.fieldNameOptional}
        </label>
        <input id="contact-name" name="name" type="text" autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="contact-email">{ui.fieldEmail}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-describedby="contact-email-note"
        />
        <p className="field-note" id="contact-email-note">
          {ui.fieldEmailNote}
        </p>
      </div>
      <div className="field">
        <label htmlFor="contact-message">{ui.fieldMessage}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          placeholder={ui.messagePlaceholder}
        />
      </div>
      <p className="retention">{ui.retention}</p>
      <button className="btn-primary" type="submit" disabled={state === "sending"}>
        {state === "sending" ? ui.formSending : ui.formSubmit}
      </button>
      <p className={statusClass} data-shipsite-status role="status" aria-live="polite">
        {statusText}
      </p>
    </form>
  );
}
