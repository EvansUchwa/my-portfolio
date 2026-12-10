"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

/** Native validation + fetch: no form library needed. */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const fullname = String(data.get("fullname") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          message:
            "Bonjour ! Je suis " + fullname + " (" + email + ") et je vous contacte après avoir consulté votre portfolio :\n\n" + message,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      form.reset();
      window.dispatchEvent(new Event("feuille:envoyee"));
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="sent" role="status">
        <p className="sent__title">Lettre envoyée, merci !</p>
        <p>Je vous réponds dans les plus brefs délais.</p>
        <button type="button" className="btn btn--ghost" onClick={() => setStatus("idle")}>
          Écrire une autre lettre
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label>
        <span>Nom complet</span>
        <input name="fullname" autoComplete="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={120} />
      </label>
      <label>
        <span>Message</span>
        <textarea name="message" rows={5} required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Pliage en cours…" : "Envoyer la lettre"}
      </button>
      <p className="form__status" role="status" aria-live="polite">
        {status === "error" ? "Oups, l'envoi a échoué. Réessayez ou écrivez-moi directement par email." : ""}
      </p>
    </form>
  );
}
