"use client";

import Image from "next/image";
import { Typewriter } from "react-simple-typewriter";
import { LinkButton } from "../../uikits/other";
import { redirectToResume } from "@/helpers/others";
import { technosIcons } from "@/helpers/technosIcons";

const ORBIT = [
  { icon: "react", label: "React", cls: "c1" },
  { icon: "node", label: "Node.js", cls: "c2" },
  { icon: "next", label: "Next.js", cls: "c3" },
  { icon: "ts", label: "TypeScript", cls: "c4" },
];

const HomeBanner = () => {
  return (
    <section className="home-banner" id="home-banner" data-scene data-tilt="12">
      {/* Sol en perspective : il défile vers nous quand on scrolle */}
      <div className="hb-floor" aria-hidden>
        <div className="hb-floor-plane" />
      </div>

      <div className="hb-presentation">
        <div className="hbp-text">
          <p className="hb-kicker">
            <i className="hb-dot" aria-hidden /> Disponible pour de nouveaux projets
          </p>
          <h1 className="notranslate">
            <span className="hb-line hb-line-1">
              <span>Evans</span>
            </span>
            <span className="hb-line hb-line-2">
              <span>Djossouvi</span>
            </span>
          </h1>
          <b className="hb-role">
            Développeur Web{" "}
            <strong className="notranslate">
              <Typewriter
                words={["Front-end", "Back-end"]}
                loop={false}
                cursor
                cursorStyle="<>"
                typeSpeed={160}
                deleteSpeed={80}
                delaySpeed={1200}
              />
            </strong>
          </b>

          <div className="hpp-contactBtn">
            <LinkButton text={"Me contacter"} link={"#home-contact"} />
            <LinkButton
              text={"Mon Cv"}
              isOutline={true}
              link={"#"}
              onClick={(e) => {
                e.preventDefault();
                redirectToResume();
              }}
            />
          </div>
        </div>

        {/* Carte 3D en couches : photo, cadre et badges à des profondeurs différentes */}
        <div className="hbp-image">
          <div className="hb-card">
            <div className="hb-card-slab" aria-hidden />
            <div className="hb-card-photo">
              <Image
                src="/img/metable.webp"
                alt="Evans Djossouvi, développeur web fullstack"
                width={720}
                height={614}
                priority
                sizes="(max-width: 900px) 86vw, 42vw"
              />
              <span className="hb-glare" aria-hidden />
            </div>
            {ORBIT.map((o) => (
              <span key={o.icon} className={"hb-chip " + o.cls} aria-hidden>
                {technosIcons[o.icon]}
                <b>{o.label}</b>
              </span>
            ))}
            <span className="hb-code" aria-hidden>
              {"<"}code <i>/</i>
              {">"}
            </span>
          </div>
        </div>
      </div>

      <a href="#home-about" className="hb-scrollcue" aria-label="Défiler vers la suite">
        <span />
        Défiler
      </a>
    </section>
  );
};

export default HomeBanner;
