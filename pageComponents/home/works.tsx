"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProjectSheet from "./projectSheet";
import { WorkType } from "@/types/others";
import { works, sideProjects } from "@/helpers/rawdata";
import { SectionTitle } from "../../uikits/sectionTitle";
import { technosIcons } from "@/helpers/technosIcons";

// Ordre des projets phares du tunnel, choisi par Evans
const FEATURED_ORDER = [
  "France-Assist",
  "Beautyswapp",
  "Genius Mama",
  "Kloo",
  "Safe",
];
const FEATURED = FEATURED_ORDER.map((n) =>
  works.find((w) => w.name === n),
).filter((w): w is (typeof works)[number] => Boolean(w));

const FILTERS = [
  { label: "Tous", value: "all" },
  { label: "React", value: "react" },
  { label: "Next.js", value: "next" },
  { label: "TypeScript", value: "ts" },
  { label: "Node.js", value: "node" },
];

/** Tunnel spatial : la section est épinglée, et le défilement fait voyager la caméra
 *  à travers les projets, qui arrivent du fond et passent à côté de nous. */
function WorksTunnel({ onOpen }: { onOpen: (w: WorkType) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = FEATURED.length;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(
        1,
        Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)),
      );
      setActive(Math.min(n - 1, Math.round(p * (n - 1))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [n]);

  function goTo(i: number) {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * i) / (n - 1), behavior: "smooth" });
  }

  return (
    <div
      className="tunnel"
      ref={wrap}
      data-scene
      style={{ ["--n" as string]: n }}
    >
      <div className="tunnel-stage">
        <div className="tunnel-ghost notranslate" aria-hidden>
          {FEATURED[active].name}
        </div>
        <div className="tunnel-space">
          {FEATURED.map((item, i) => (
            <article
              key={item.name}
              className={"tcard" + (i === active ? " is-active" : "")}
              style={{
                ["--i" as string]: i,
                ["--side" as string]: i % 2 ? 1 : -1,
              }}
              aria-hidden={i !== active}
            >
              <div className="tcard-inner" data-tilt="9">
                <div className="tcard-media">
                  <Image
                    src={"/img/" + item.img}
                    alt={`Aperçu du projet ${item.name}`}
                    width={900}
                    height={480}
                    sizes="(max-width: 900px) 86vw, 52vw"
                  />
                </div>
                <div className="tcard-body">
                  <span className="tcard-num">0{i + 1}</span>
                  <h3 className="notranslate">{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="tcard-foot">
                    <div className="techs">
                      {item.technos.map((t) => (
                        <span key={t} title={t}>
                          {technosIcons[t]}
                        </span>
                      ))}
                    </div>
                    <div className="tcard-actions">
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tcard-link"
                          data-ripple
                          data-magnetic="0.2"
                          tabIndex={i === active ? 0 : -1}
                        >
                          Consulter le projet <span aria-hidden>↗</span>
                        </a>
                      ) : (
                        <span className="tcard-soon">
                          Lien bientôt disponible
                        </span>
                      )}
                      <button
                        type="button"
                        className="tcard-more"
                        onClick={() => onOpen(item)}
                        data-ripple
                        tabIndex={i === active ? 0 : -1}
                      >
                        Tout lire
                      </button>
                    </div>
                  </div>
                </div>
                <span className="tilt-glare" aria-hidden />
              </div>
            </article>
          ))}
        </div>
        <div className="tunnel-hud">
          <span className="notranslate">
            {String(active + 1).padStart(2, "0")}{" "}
            <i>/ {String(n).padStart(2, "0")}</i>
          </span>
          <div className="tunnel-dots">
            {FEATURED.map((w, i) => (
              <button
                key={w.name}
                type="button"
                className={i === active ? "is-active" : ""}
                aria-label={`Projet ${w.name}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <span className="tunnel-hint">Continue de défiler</span>
        </div>
      </div>
    </div>
  );
}

function WorkCard({
  item,
  i,
  onOpen,
}: {
  item: WorkType;
  i: number;
  onOpen: (w: WorkType) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={`Aperçu du projet ${item.name}`}
      className="wcard"
      style={{ ["--i" as string]: i }}
      data-tilt="10"
      data-ripple
    >
      <div className="wcard-media">
        <Image
          src={"/img/" + item.img}
          alt={`Aperçu du projet ${item.name}`}
          width={600}
          height={340}
          sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 30vw"
        />
        {item.unavailable && <span className="wcard-off">Momentanément indisponible</span>}
      </div>
      <div className="wcard-body">
        <h4 className="notranslate">{item.name}</h4>
        <p>{item.description}</p>
        <div className="techs">
          {item.technos.map((t) => (
            <span key={t} title={t}>
              {technosIcons[t]}
            </span>
          ))}
          <i className="wcard-go" aria-hidden>
            +
          </i>
        </div>
      </div>
      <span className="tilt-glare" aria-hidden />
    </button>
  );
}

const HomeWorks = () => {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<WorkType | null>(null);
  const [closet, setCloset] = useState(false);
  const close = useCallback(() => setOpen(null), []);
  const list = useMemo(
    () =>
      filter === "all"
        ? works
        : works.filter((w) =>
            w.technos.some(
              (t) =>
                t === filter || (filter === "react" && t === "reactnative"),
            ),
          ),
    [filter],
  );

  return (
    <section className="home-work" id="home-work">
      <div className="hw-head">
        <SectionTitle title="Mes travaux" index="02" kicker="Projets phares" />
        <p className="hw-intro" data-reveal>
          Un voyage à travers quelques projets dont je suis fier. Défile pour
          avancer dans l&apos;espace.
        </p>
      </div>

      <WorksTunnel onOpen={setOpen} />

      <div className="hw-all" data-scene>
        <div className="hw-all-head" data-reveal>
          <h3>Toute la collection</h3>
          <div
            className="chips"
            role="group"
            aria-label="Filtre par technologies"
          >
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                className={"chip" + (filter === f.value ? " is-on" : "")}
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                data-ripple
              >
                {f.value !== "all" && technosIcons[f.value]}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="wgrid" key={filter}>
          {list.map((item, i) => (
            <WorkCard key={item.name} item={item} i={i} onOpen={setOpen} />
          ))}
        </div>

        <div className={"closet" + (closet ? " is-open" : "")}>
          <button
            type="button"
            className="closet-door"
            aria-expanded={closet}
            aria-controls="closet-list"
            onClick={() => setCloset((v) => !v)}
            data-ripple
          >
            <span className="closet-ico" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d={closet ? "M12 3v18" : "M12 3v18M9.5 12h.01M14.5 12h.01"} />
              </svg>
            </span>
            <span className="closet-txt">
              <b>Mes side projects jamais sortis du placard</b>
              <small>
                {sideProjects.length} essais, démos et projets
                d&apos;apprentissage.{" "}
                {closet ? "Refermer" : "Ouvrir le placard"}
              </small>
            </span>
            <i className="closet-chev" aria-hidden>
              +
            </i>
          </button>
          {closet && (
            <div className="wgrid closet-grid" id="closet-list">
              {sideProjects.map((item, i) => (
                <WorkCard key={item.name} item={item} i={i} onOpen={setOpen} />
              ))}
            </div>
          )}
        </div>
      </div>
      <ProjectSheet work={open} onClose={close} />
    </section>
  );
};

export default HomeWorks;
