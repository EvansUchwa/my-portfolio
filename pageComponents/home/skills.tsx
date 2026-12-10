"use client";

import { useEffect, useRef, useState } from "react";
import { technosIcons } from "@/helpers/technosIcons";
import { SectionTitle } from "../../uikits/sectionTitle";

const t = (name: string, icon: string) => ({ name, icon });

// Même liste que sur le CV (FR/EN)
const GROUPS = [
  {
    title: "Mes outils Front-end",
    face: "Front",
    glyph: "</>",
    items: [
      t("Javascript", "js"),
      t("Typescript", "ts"),
      t("React", "react"),
      t("NextJs", "next"),
      t("Zustand", "zustand"),
      t("Redux", "redux"),
      t("Tailwind", "tailwind"),
      t("Chakra UI", "chakra"),
      t("Sass", "sass"),
      t("Html5", "html"),
      t("Css3", "css"),
    ],
  },
  {
    title: "Mes outils Mobile",
    face: "Mobile",
    glyph: "[ ]",
    items: [t("React Native", "reactnative"), t("Android", "android"), t("Kotlin", "kotlin")],
  },
  {
    title: "Mes outils Back-end & données",
    face: "Back",
    glyph: "{ }",
    items: [
      t("NodeJs", "node"),
      t("Express", "express"),
      t("Strapi", "strapi"),
      t("Php", "php"),
      t("GraphQL", "graphql"),
      t("Stripe", "stripe"),
      t("Redis", "redis"),
      t("RabbitMq", "rabbitmq"),
      t("Postgresql", "postgresql"),
      t("MongoDb", "mongo"),
      t("MySql", "mysql"),
      t("Prisma", "prisma"),
    ],
  },
  {
    title: "Mes outils DevOps & déploiement",
    face: "DevOps",
    glyph: "∞",
    items: [
      t("Docker", "docker"),
      t("Dokploy", "dokploy"),
      t("Vercel", "vercel"),
      t("Heroku", "heroku"),
      t("Github", "github"),
      t("Gitlab", "gitlab"),
      t("Linux", "linux"),
    ],
  },
];

// position pseudo-aléatoire (mais stable) d'où chaque tuile arrive avant de s'assembler
function scatter(i: number) {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const f = a - Math.floor(a);
  const b = Math.sin(i * 78.233) * 12345.678;
  const g = b - Math.floor(b);
  return {
    ["--dx" as string]: Math.round((f - 0.5) * 260) + "px",
    ["--dy" as string]: Math.round(80 + g * 160) + "px",
    ["--dz" as string]: Math.round(-200 - g * 500) + "px",
    ["--dr" as string]: Math.round((f - 0.5) * 70) + "deg",
    ["--i" as string]: i,
  };
}

/** Cube 3D (CSS pur) : chaque face est une famille d'outils. Il tourne au fil du défilement,
 *  se fait pivoter au doigt / à la souris et se cale sur la face la plus proche. */
function SkillCube({ face, onFace }: { face: number; onFace: (f: number) => void }) {
  const [drag, setDrag] = useState<number | null>(null);
  const [turn, setTurn] = useState(0); // nombre de quarts de tour, non borné
  const start = useRef({ x: 0, y: 0, moved: false });
  const [tiltX, setTiltX] = useState(-14);

  // amène le cube sur la face demandée par le chemin le plus court
  useEffect(() => {
    setTurn((t) => {
      const cur = ((t % 4) + 4) % 4;
      let d = face - cur;
      if (d > 2) d -= 4;
      if (d < -2) d += 4;
      return t + d;
    });
  }, [face]);

  const angle = drag ?? -turn * 90;

  return (
    <div
      className={"cube-zone" + (drag !== null ? " is-dragging" : "")}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, y: e.clientY, moved: false };
        setDrag(-turn * 90);
      }}
      onPointerMove={(e) => {
        if (drag === null) return;
        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;
        if (Math.abs(dx) > 4) start.current.moved = true;
        setDrag(-turn * 90 + dx * 0.6);
        setTiltX(Math.max(-40, Math.min(25, -14 - dy * 0.25)));
      }}
      onPointerUp={() => {
        if (drag === null) return;
        const next = start.current.moved ? Math.round(-drag / 90) : turn + 1;
        setTurn(next);
        onFace(((next % 4) + 4) % 4);
        setDrag(null);
        setTiltX(-14);
      }}
      onPointerCancel={() => {
        setDrag(null);
        setTiltX(-14);
      }}
      role="img"
      aria-label="Cube 3D des familles d'outils : Front-end, Mobile, Back-end, DevOps"
    >
      <div className="cube" style={{ transform: `rotateX(${tiltX}deg) rotateY(${angle - 26}deg)` }}>
        {[0, 1, 2, 3].map((k) => {
          const g = GROUPS[k];
          return (
            <div key={k} className={"cube-face side f" + k + (k === face ? " is-on" : "")}>
              <span className="cf-glyph">{g.glyph}</span>
              <b>{g.face}</b>
              <small>{g.items.length + " outils"}</small>
            </div>
          );
        })}
        <div className="cube-face top" />
        <div className="cube-face bottom" />
      </div>
      <div className="cube-shadow" aria-hidden />
      <p className="cube-hint">Fais-le tourner</p>
    </div>
  );
}

const HomeSkills = () => {
  const [face, setFace] = useState(0);
  const lists = useRef<(HTMLDivElement | null)[]>([]);
  const userPick = useRef(0);

  // La face du cube suit la famille d'outils au centre de l'écran
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() - userPick.current < 900) return;
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = lists.current.indexOf(e.target as HTMLDivElement);
            if (i >= 0) setFace(i);
          }
        }
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    lists.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  function pick(f: number) {
    userPick.current = Date.now();
    setFace(f);
    lists.current[f]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  let k = 0;
  return (
    <section className="home-skill" id="home-skill" data-scene>
      <SectionTitle title={"Mes compétences"} index="04" kicker="Boîte à outils" />
      <div className="sk-layout">
        <div className="sk-cube-col">
          <SkillCube face={face} onFace={pick} />
          <div className="sk-tabs" role="tablist" aria-label="Familles d'outils">
            {GROUPS.map((g, i) => (
              <button
                key={g.face}
                type="button"
                role="tab"
                aria-selected={face === i}
                className={face === i ? "is-on" : ""}
                onClick={() => pick(i)}
                data-ripple
              >
                {g.face}
              </button>
            ))}
          </div>
        </div>

        <div className="sk-lists">
          {GROUPS.map((g, gi) => (
            <div
              key={g.face}
              className={"sk-group" + (face === gi ? " is-on" : "")}
              ref={(el) => {
                lists.current[gi] = el;
              }}
            >
              <h3 className="sk-title">
                <span>{g.glyph}</span>
                {g.title}
              </h3>
              <div className="skillList" data-scrub>
                {g.items.map((item) => (
                  <article
                    key={g.face + item.icon}
                    className="notranslate sk-tile"
                    style={scatter(k++)}
                    data-ripple
                    data-magnetic="0.18"
                  >
                    <span className="sk-ico">{technosIcons[item.icon]}</span>
                    <b>{item.name}</b>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeSkills;
