"use client";

import Image from "next/image";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { technosIcons } from "@/helpers/technosIcons";
import {
  IcBaselineLocalPhone,
  IcBaselineLocationOn,
  IcBaselineMail,
  IcBaselineWhatsapp,
  MdiGithub,
  MdiLinkedin,
} from "@/uikits/icons";
import { allSkills, methodology, projects, skillBands } from "./data";

/* ------------------------------------------------------------------ */
/* CH1 · Accueil                                                       */
/* ------------------------------------------------------------------ */

const roles = ["Front-end", "Back-end", "Full-stack"];

function useTypeLoop(words: string[]) {
  const [txt, setTxt] = useState(words[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0;
    let i = words[0].length;
    let del = true;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[w];
      if (del) {
        i--;
        if (i <= 0) {
          del = false;
          w = (w + 1) % words.length;
        }
      } else {
        i++;
        if (i >= words[w].length) {
          del = true;
          setTxt(words[w]);
          t = setTimeout(tick, 1800);
          return;
        }
      }
      setTxt((del ? word : words[w]).slice(0, Math.max(0, i)));
      t = setTimeout(tick, del ? 60 : 110);
    };
    t = setTimeout(tick, 1800);
    return () => clearTimeout(t);
  }, [words]);
  return txt;
}

export function ChannelHome({ go }: { go: (n: number) => void }) {
  const role = useTypeLoop(roles);
  return (
    <div className="ch-home">
      <div className="hm-text">
        <span className="live-badge">● En direct de Cotonou</span>
        <h1 className="notranslate">
          Evans
          <br />
          Djossouvi
        </h1>
        <p className="hm-role">
          Développeur web <strong className="notranslate">{role || " "}</strong>
          <span className="caret" aria-hidden="true" />
        </p>
        <p className="hm-pitch">
          4+ ans à construire des sites, des SaaS et des plateformes à fort
          trafic. Prenez la télécommande : chaque chaîne est une partie de mon
          travail.
        </p>
        <div className="hm-cta">
          <button type="button" className="tv-btn" onClick={() => go(2)}>
            ▶ Voir mes projets
          </button>
          <button type="button" className="tv-btn is-ghost" onClick={() => go(4)}>
            Me contacter
          </button>
          <a className="tv-btn is-ghost" href="/resumes/fr.pdf" target="_blank" rel="noopener">
            CV FR
          </a>
          <a className="tv-btn is-ghost" href="/resumes/en.pdf" target="_blank" rel="noopener">
            CV EN
          </a>
        </div>
      </div>
      <div className="hm-img">
        <Image
          src="/img/metable.webp"
          alt="Evans Djossouvi, développeur web fullstack"
          width={720}
          height={900}
          priority
          sizes="(max-width: 700px) 60vw, 34vw"
        />
      </div>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <span key={k}>
              <b>INFO</b> {projects.length} projets en ligne · <b>DIRECT</b> React, Next.js,
              Node.js, TypeScript · <b>FLASH</b> Disponible pour de nouvelles missions ·{" "}
              <b>MÉTÉO</b> Cotonou, beau temps pour coder · <b>À SUIVRE</b> Chaîne 3 : les
              projets ·&nbsp;
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CH2 · À propos (two "episodes")                                     */
/* ------------------------------------------------------------------ */

export function ChannelAbout({ page, setPage }: { page: number; setPage: (n: number) => void }) {
  return (
    <div className="ch-about">
      <div className="ep-tabs" role="tablist">
        {["Ép. 1 · Qui je suis", "Ép. 2 · Ma méthode"].map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={page === i}
            className={page === i ? "is-on" : ""}
            onClick={() => setPage(i)}
          >
            {t}
          </button>
        ))}
      </div>

      {page === 0 ? (
        <div className="ab-bio" key="bio">
          <div className="ab-img">
            <Image
              src="/img/me.webp"
              alt="Portrait d'Evans Djossouvi"
              width={640}
              height={800}
              sizes="(max-width: 700px) 40vw, 22vw"
            />
          </div>
          <div className="ab-text">
            <h2>Un développeur web passionné&nbsp;!</h2>
            <p>
              Passionné par le développement web et l&apos;électronique depuis mon plus
              jeune âge, j&apos;ai toujours suivi une approche ambitieuse pour progresser
              dans le domaine. Après mon baccalauréat, j&apos;ai débuté par la
              programmation en C, avant de me spécialiser dans le développement web,
              principalement en JavaScript et TypeScript, tout en restant ouvert à
              d&apos;autres technologies. Bénéficiaire d&apos;une bourse de formation dans
              une université locale, j&apos;ai pu renforcer mes compétences en
              développement full-stack.
            </p>
            <p>
              Aujourd&apos;hui, avec plus de 4 ans d&apos;expérience, j&apos;ai eu
              l&apos;opportunité de travailler sur des projets variés, allant de sites
              vitrines à des plateformes à fort trafic. Ma compréhension approfondie des
              attentes clients me permet de proposer des solutions précises, adaptées à
              chaque secteur d&apos;activité. Grâce à cette expérience, je vous offre une
              expertise professionnelle, capable de transformer vos idées en sites web,
              plateformes e-commerce ou applications web répondant exactement à vos
              besoins.
            </p>
            <p>
              Fort de collaborations avec des clients de divers horizons et budgets, je
              conçois des solutions accessibles et alignées avec vos attentes. À travers
              cette démarche, je suis continuellement à la recherche de nouveaux défis
              pour élargir mes compétences et apporter des solutions novatrices. Si vous
              avez besoin d&apos;un développeur rigoureux pour créer ou améliorer votre
              projet web, ou si vous souhaitez collaborer avec un professionnel engagé,
              n&apos;hésitez pas à me contacter.
            </p>
          </div>
        </div>
      ) : (
        <ol className="ab-method" key="method">
          {methodology.map((m, i) => (
            <li key={m.title} style={{ "--i": i } as CSSProperties}>
              <span className="am-num">0{i + 1}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CH3 · Projets: each project is a show                               */
/* ------------------------------------------------------------------ */

export const SHOW_MS = 9000;

export function ChannelWorks({
  index,
  playing,
  zoom,
  onToggle,
  onPrev,
  onNext,
}: {
  index: number;
  playing: boolean;
  zoom: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const w = projects[index];
  const [origin, setOrigin] = useState("50% 50%");
  const imgRef = useRef<HTMLDivElement>(null);

  const pan = (x: number, y: number) => {
    const r = imgRef.current?.getBoundingClientRect();
    if (!r) return;
    const px = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100));
    const py = Math.min(100, Math.max(0, ((y - r.top) / r.height) * 100));
    setOrigin(`${px}% ${py}%`);
  };

  return (
    <div className={`ch-works ${playing ? "is-playing" : "is-paused"}`}>
      <div
        className={`wk-frame ${zoom > 0 ? "is-zoomed" : ""}`}
        ref={imgRef}
        data-noswipe={zoom > 0 ? "1" : undefined}
        onPointerMove={(e) => zoom > 0 && pan(e.clientX, e.clientY)}
        onClick={onToggle}
      >
        <div
          className="wk-img"
          key={w.img}
          style={{ transform: `scale(${1 + zoom * 0.25})`, transformOrigin: origin }}
        >
          <Image
            src={`/img/${w.img}`}
            alt={`Capture du projet ${w.name}`}
            fill
            sizes="(max-width: 700px) 100vw, 70vw"
            priority={index === 0}
          />
        </div>
        {zoom > 0 && <span className="wk-zoom">ZOOM ×{(1 + zoom * 0.25).toFixed(2)}</span>}
        {!playing && <span className="wk-pause" aria-hidden="true">❚❚ PAUSE</span>}
      </div>

      <div className="lower-third">
        <span className="lt-ep">
          Émission {String(index + 1).padStart(2, "0")}/{projects.length}
        </span>
        <h2 className="notranslate">{w.name}</h2>
        <div className="lt-tech">
          {w.technos.map((t) => (
            <span key={t} title={t}>
              {technosIcons[t]}
            </span>
          ))}
        </div>
        <div className="lt-progress" aria-hidden="true">
          <i
            key={index + (playing ? "p" : "s")}
            style={{ animationDuration: `${SHOW_MS}ms` }}
            className={playing ? "" : "is-stopped"}
          />
        </div>
      </div>

      <div className={`wk-details ${playing ? "" : "is-open"}`} aria-hidden={playing}>
        <p>{w.description}</p>
        <div className="wd-actions">
          <a className="tv-btn" href={w.link} target="_blank" rel="noopener noreferrer" tabIndex={playing ? -1 : 0}>
            Voir le site ↗
          </a>
          <button type="button" className="tv-btn is-ghost" onClick={onToggle} tabIndex={playing ? -1 : 0}>
            ▶ Reprendre
          </button>
        </div>
      </div>

      <div className="wk-nav">
        <button type="button" onClick={onPrev} aria-label="Émission précédente">
          ⏪
        </button>
        <button type="button" onClick={onToggle} aria-label={playing ? "Pause et détails" : "Lecture"}>
          {playing ? "❚❚" : "▶"}
        </button>
        <button type="button" onClick={onNext} aria-label="Émission suivante">
          ⏩
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CH4 · Compétences: a live equalizer                                 */
/* ------------------------------------------------------------------ */

export function ChannelSkills({
  cursor,
  selected,
  onSelect,
  onOpenProject,
}: {
  cursor: number;
  selected: string | null;
  onSelect: (icon: string) => void;
  onOpenProject: (i: number) => void;
}) {
  const sel = allSkills.find((s) => s.icon === selected);
  const used = selected
    ? projects.map((p, i) => ({ p, i })).filter(({ p }) => p.technos.includes(selected))
    : [];
  let n = -1;
  return (
    <div className="ch-skills">
      <div className="eq">
        {skillBands.map((band) => (
          <div className="eq-band" key={band.label}>
            <span className="eq-label">{band.label}</span>
            <div className="eq-bars">
              {band.items.map((s) => {
                n++;
                const count = projects.filter((p) => p.technos.includes(s.icon)).length;
                const style = {
                  "--d": `${520 + ((n * 137) % 600)}ms`,
                  "--dl": `${-((n * 211) % 900)}ms`,
                  "--lvl": Math.min(1, 0.5 + count * 0.07),
                } as CSSProperties;
                return (
                  <button
                    key={s.icon}
                    type="button"
                    className={`eq-bar ${selected === s.icon ? "is-sel" : ""} ${
                      cursor === n ? "is-cursor" : ""
                    }`}
                    style={style}
                    onClick={() => onSelect(s.icon)}
                    aria-pressed={selected === s.icon}
                    aria-label={`${s.name}, ${count} projet${count > 1 ? "s" : ""}`}
                  >
                    <span className="eq-col">
                      <i />
                    </span>
                    <span className="eq-ic">{technosIcons[s.icon]}</span>
                    <span className="eq-name notranslate">{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="eq-panel" aria-live="polite">
        {sel ? (
          <>
            <b className="notranslate">{sel.name}</b>
            {used.length ? (
              <>
                <span> · à l&apos;antenne dans {used.length} projet{used.length > 1 ? "s" : ""} :</span>
                <div className="eq-links">
                  {used.map(({ p, i }) => (
                    <button key={p.name} type="button" onClick={() => onOpenProject(i)}>
                      {p.name} ▸
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span> · maîtrisé, utilisé sur des projets hors portfolio.</span>
            )}
          </>
        ) : (
          <span>Touchez une barre pour voir les projets qui utilisent cette techno.</span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CH5 · Contact: the REC button                                       */
/* ------------------------------------------------------------------ */

type SR = any;

export function ChannelContact({ recSignal }: { recSignal: number }) {
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [listening, setListening] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [touched, setTouched] = useState(false);
  const recRef = useRef<SR>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const [canDictate, setCanDictate] = useState(false);

  useEffect(() => {
    const w = window as any;
    setCanDictate(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => recRef.current?.stop?.();
  }, []);

  // REC counter, like a camcorder
  useEffect(() => {
    if (startedAt === null || status === "sent") return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(t);
  }, [startedAt, status]);

  const startRec = () => {
    if (startedAt === null) setStartedAt(Date.now());
  };

  const toggleDictation = () => {
    startRec();
    const w = window as any;
    const SRC = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SRC) {
      msgRef.current?.focus();
      return;
    }
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const r: SR = new SRC();
    r.lang = "fr-FR";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e: any) => {
      let add = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) add += e.results[i][0].transcript;
      }
      if (add) setMessage((m) => (m ? m.trimEnd() + " " : "") + add.trim());
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    r.start();
    setListening(true);
  };

  // The remote's REC key
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (recSignal > 0) {
      if (canDictate) toggleDictation();
      else {
        startRec();
        msgRef.current?.focus();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recSignal]);

  const errors = {
    fullname: fullname.trim().length < 2 ? "Votre nom, s'il vous plaît" : "",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Un e-mail valide",
    message: message.trim().length < 10 ? "Au moins quelques mots (10 caractères)" : "",
  };
  const valid = !errors.fullname && !errors.email && !errors.message;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid || status === "sending") return;
    recRef.current?.stop?.();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message:
            "Bonjour! Je suis Monsieur/Madame " +
            fullname.trim() +
            " (" +
            email.trim() +
            ") et c'est en ayant consulté votre portfolio que je vous contacte: " +
            message.trim(),
          email: email.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="ch-contact">
      <div className="ct-info">
        <h2>Laissez un message après le bip.</h2>
        <p>
          <IcBaselineLocationOn /> Cotonou, Bénin · Godomey
        </p>
        <p>
          <IcBaselineMail /> <a href="mailto:johnsonevans686@gmail.com">johnsonevans686@gmail.com</a>
        </p>
        <p>
          <IcBaselineLocalPhone /> +229 01 94 67 73 52 / +229 01 46 45 11 95
        </p>
        <div className="ct-social">
          <a href="https://github.com/EvansUchwa" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <MdiGithub />
          </a>
          <a href="https://wa.me/22994677352" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <IcBaselineWhatsapp />
          </a>
          <a
            href="https://www.linkedin.com/in/evans-djossouvi-5b81101b0"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <MdiLinkedin />
          </a>
          <a className="tv-btn is-ghost" href="/resumes/fr.pdf" target="_blank" rel="noopener">
            CV FR
          </a>
          <a className="tv-btn is-ghost" href="/resumes/en.pdf" target="_blank" rel="noopener">
            CV EN
          </a>
        </div>
      </div>

      {status === "sent" ? (
        <div className="ct-sent" role="status">
          <span className="ct-tape" aria-hidden="true">⏏</span>
          <h3>Cassette reçue&nbsp;!</h3>
          <p>Merci pour votre message, je vous réponds dans les plus brefs délais.</p>
          <button
            type="button"
            className="tv-btn is-ghost"
            onClick={() => {
              setStatus("idle");
              setMessage("");
              setStartedAt(null);
              setElapsed(0);
              setTouched(false);
            }}
          >
            Enregistrer un autre message
          </button>
        </div>
      ) : (
        <form className="ct-form" onSubmit={submit} noValidate>
          <div className={`ct-rec ${startedAt !== null ? "is-rec" : ""}`} aria-hidden="true">
            <i /> REC {mm}:{ss}
          </div>
          <label>
            <span>Nom</span>
            <input
              value={fullname}
              onChange={(e) => (startRec(), setFullname(e.target.value))}
              autoComplete="name"
              aria-invalid={touched && !!errors.fullname}
            />
            {touched && errors.fullname && <em>{errors.fullname}</em>}
          </label>
          <label>
            <span>E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => (startRec(), setEmail(e.target.value))}
              autoComplete="email"
              aria-invalid={touched && !!errors.email}
            />
            {touched && errors.email && <em>{errors.email}</em>}
          </label>
          <label className="ct-msg">
            <span>Message</span>
            <textarea
              ref={msgRef}
              rows={4}
              value={message}
              onChange={(e) => (startRec(), setMessage(e.target.value))}
              placeholder={canDictate ? "Écrivez, ou appuyez sur ● pour dicter…" : "Votre message…"}
              aria-invalid={touched && !!errors.message}
            />
            {touched && errors.message && <em>{errors.message}</em>}
          </label>
          <div className="ct-actions">
            {canDictate && (
              <button
                type="button"
                className={`tv-btn is-ghost ct-dict ${listening ? "is-on" : ""}`}
                onClick={toggleDictation}
                aria-pressed={listening}
              >
                {listening ? "■ Arrêter la dictée" : "● Dicter"}
              </button>
            )}
            <button type="submit" className="tv-btn" disabled={status === "sending"}>
              {status === "sending" ? "Envoi…" : "Envoyer ⏏"}
            </button>
          </div>
          {status === "error" && <p className="ct-err">Une erreur est survenue, réessayez ou écrivez-moi par e-mail.</p>}
        </form>
      )}
    </div>
  );
}
