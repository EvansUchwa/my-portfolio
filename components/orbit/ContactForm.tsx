"use client";

import { FormEvent, useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const fullname = String(data.get("fullname") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message:
            "Bonjour! Je suis Monsieur/Madame " +
            fullname +
            " et c'est en ayant consulté votre portfolio que je vous contact:" +
            message,
          email,
        }),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <div className="sent glass" role="status">
        <h3>Merci beaucoup pour votre prise de contact !</h3>
        <p>Je m&apos;efforcerai de vous répondre dans les plus brefs délais.</p>
        <button type="button" className="btn ghost" data-tactile onClick={() => setState("idle")}>
          J&apos;ai compris
        </button>
      </div>
    );

  return (
    <form className="form glass" onSubmit={submit}>
      <label>
        <span>Nom complet</span>
        <input name="fullname" required minLength={2} autoComplete="name" />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" required autoComplete="email" inputMode="email" />
      </label>
      <label>
        <span>Message</span>
        <textarea name="message" required minLength={20} maxLength={4500} rows={5} />
      </label>
      <button className="btn" data-tactile disabled={state === "sending"}>
        {state === "sending" ? "Envoi…" : "Envoyer"}
      </button>
      {state === "error" && (
        <p className="form-error" role="alert">
          Une erreur est survenue ! Réessayez ou écrivez-moi directement par email.
        </p>
      )}
    </form>
  );
}
