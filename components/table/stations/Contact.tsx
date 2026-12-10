"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CONTACT } from "../data";
import { useTable } from "../context";
import {
  IcBaselineWhatsapp,
  MdiGithub,
  MdiLinkedin,
  IcOutlineMail,
} from "@/uikits/icons";

type Phase = "write" | "folding" | "plane" | "flying" | "sent";
type Form = { name: string; email: string; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function errorsOf(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Ton nom (2 caractères min.)";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Un email valide";
  if (f.message.trim().length < 20) e.message = "20 caractères minimum";
  return e;
}

export default function Contact() {
  const { mark } = useTable();
  const [form, setForm] = useState<Form>({ name: "", email: "", message: "" });
  const [phase, setPhase] = useState<Phase>("write");
  const [tried, setTried] = useState(false);
  const [hint, setHint] = useState("");
  const planeRef = useRef<HTMLDivElement>(null);
  const errs = errorsOf(form);
  const valid = Object.keys(errs).length === 0;

  const fold = (e?: React.FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (!valid) return;
    setPhase("folding");
    window.setTimeout(() => setPhase("plane"), 820);
  };

  const send = async () => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          message:
            `Message de ${form.name.trim()} (${form.email.trim()}) depuis le portfolio :\n\n` +
            form.message.trim(),
        }),
      });
      if (!res.ok) throw new Error("bad status");
      return true;
    } catch {
      return false;
    }
  };

  const launch = async (dx = 0.85, dy = -0.55) => {
    const el = planeRef.current;
    if (!el || phase !== "plane") return;
    const n = Math.hypot(dx, dy) || 1;
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    el.style.setProperty("--fx", ((dx / n) * 1400).toFixed(0) + "px");
    el.style.setProperty("--fy", ((dy / n) * 1400).toFixed(0) + "px");
    el.style.setProperty("--fa", ang.toFixed(0) + "deg");
    setPhase("flying");
    mark("contact");
    const [ok] = await Promise.all([
      send(),
      new Promise((r) => setTimeout(r, 1000)),
    ]);
    if (ok) {
      setPhase("sent");
      toast.success("Message envolé ! Je te réponds vite.");
    } else {
      setPhase("write");
      toast.error(
        "L'avion s'est écrasé (erreur d'envoi). Ton message est toujours là, réessaie ou écris-moi par email."
      );
    }
  };

  // drag & throw the plane
  useEffect(() => {
    if (phase !== "plane") return;
    const el = planeRef.current;
    if (!el) return;
    el.style.removeProperty("transform");
    let drag = false;
    let start = { x: 0, y: 0 };
    let samples: { x: number; y: number; t: number }[] = [];
    let pos = { x: 0, y: 0 };
    const scale = () => {
      const r = el.getBoundingClientRect();
      return r.width / (el.offsetWidth || 1) || 1;
    };
    const down = (e: PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      drag = true;
      el.setPointerCapture(e.pointerId);
      start = { x: e.clientX, y: e.clientY };
      samples = [{ x: 0, y: 0, t: performance.now() }];
      el.classList.add("is-lifted");
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const s = scale();
      pos = { x: (e.clientX - start.x) / s, y: (e.clientY - start.y) / s };
      const ang = Math.max(-40, Math.min(40, pos.x * 0.1 - pos.y * 0.05));
      el.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${ang}deg)`;
      const t = performance.now();
      samples.push({ ...pos, t });
      while (samples.length > 2 && t - samples[0].t > 90) samples.shift();
    };
    const up = () => {
      if (!drag) return;
      drag = false;
      el.classList.remove("is-lifted");
      const a = samples[0];
      const b = samples[samples.length - 1];
      const dt = Math.max(16, performance.now() - a.t);
      const vx = ((b.x - a.x) / dt) * 16.7;
      const vy = ((b.y - a.y) / dt) * 16.7;
      if (Math.hypot(vx, vy) > 9) {
        el.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        launch(vx, vy);
      } else {
        el.style.transform = "";
        if (Math.hypot(pos.x, pos.y) > 10) setHint("Plus fort ! Lance-le d'un geste vif.");
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const field = (k: keyof Form) => ({
    value: form[k],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => setForm((f) => ({ ...f, [k]: e.target.value })),
    "aria-invalid": tried && !!errs[k],
  });

  return (
    <div className="contact">
      <aside className="bizcard">
        <div className="bizcard-photo">
          <Image src="/img/me.webp" alt="Evans Djossouvi" fill sizes="96px" />
        </div>
        <div className="bizcard-id">
          <b>Evans Djossouvi</b>
          <span>Développeur fullstack</span>
        </div>
        <ul className="bizcard-lines">
          <li>
            <a href={"mailto:" + CONTACT.email}>{CONTACT.email}</a>
          </li>
          {CONTACT.phones.map((p) => (
            <li key={p}>
              <a href={"tel:" + p.replace(/\s/g, "")}>{p}</a>
            </li>
          ))}
          <li>{CONTACT.location}</li>
        </ul>
        <div className="bizcard-social">
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <MdiGithub />
          </a>
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <MdiLinkedin />
          </a>
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <IcBaselineWhatsapp />
          </a>
          <a href={"mailto:" + CONTACT.email} aria-label="Email">
            <IcOutlineMail />
          </a>
        </div>
      </aside>

      <div className={`airstrip phase-${phase}`}>
        {(phase === "write" || phase === "folding") && (
          <form className="sheet" onSubmit={fold} noValidate>
            <div className="sheet-fold sheet-top">
              <label>
                <span>Je m&apos;appelle</span>
                <input {...field("name")} autoComplete="name" placeholder="Ton nom" />
                {tried && errs.name && <em>{errs.name}</em>}
              </label>
              <label>
                <span>Réponds-moi à</span>
                <input {...field("email")} type="email" autoComplete="email" placeholder="ton@email.com" />
                {tried && errs.email && <em>{errs.email}</em>}
              </label>
            </div>
            <div className="sheet-fold sheet-bottom">
              <label>
                <span>Mon projet</span>
                <textarea {...field("message")} rows={4} placeholder="Raconte-moi ton idée…" />
                {tried && errs.message && <em>{errs.message}</em>}
              </label>
              <button type="submit" className="btn btn-primary">
                Plier en avion ✈
              </button>
            </div>
          </form>
        )}

        {(phase === "plane" || phase === "flying") && (
          <div className="launchpad">
            <div
              ref={planeRef}
              className={`plane${phase === "flying" ? " flying" : ""}`}
              role="img"
              aria-label="Ton message plié en avion"
            >
              <svg viewBox="0 0 120 80" width="150" height="100" aria-hidden="true">
                <path d="M4 40 L116 6 L52 50 Z" fill="#fbf6ea" />
                <path d="M52 50 L116 6 L66 74 Z" fill="#e8dcc2" />
                <path d="M52 50 L60 62 L66 74 Z" fill="#cdbd9c" />
                <path d="M4 40 L116 6 L52 50 L66 74" fill="none" stroke="#1c1a16" strokeOpacity=".25" strokeWidth="1" />
              </svg>
            </div>
            <p className="launch-hint">{hint || "Attrape l'avion et lance-le d'un geste vif."}</p>
            <div className="launch-actions">
              <button type="button" className="btn btn-primary" onClick={() => launch()} disabled={phase !== "plane"}>
                Lancer ✈
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setPhase("write")} disabled={phase !== "plane"}>
                Déplier
              </button>
            </div>
          </div>
        )}

        {phase === "sent" && (
          <div className="sent">
            <span className="sent-ic">✈</span>
            <h3>Message envolé !</h3>
            <p>Merci {form.name.trim().split(" ")[0]}. Je te réponds dans les plus brefs délais.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setForm({ name: "", email: "", message: "" });
                setTried(false);
                setHint("");
                setPhase("write");
              }}
            >
              Écrire un autre message
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
