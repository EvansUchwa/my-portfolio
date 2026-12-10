"use client";

import Image from "next/image";
import { Fragment } from "react";
import { redirectToResume } from "@/helpers/others";
import { LinkButton } from "../../uikits/other";
import { SectionTitle } from "../../uikits/sectionTitle";
import { warpTo } from "@/components/nav/warp";
import { works } from "@/helpers/rawdata";

const PARAGRAPHS = [
  "Passionné par le développement web et l'électronique depuis mon plus jeune âge, j'ai toujours suivi une approche ambitieuse pour progresser dans le domaine. Après mon baccalauréat, j'ai débuté par la programmation en C, avant de me spécialiser dans le développement web, principalement en JavaScript et TypeScript, tout en restant ouvert à d'autres technologies. Bénéficiaire d'une bourse de formation dans une université locale, j'ai pu renforcer mes compétences en développement full-stack.",
  "Aujourd'hui, avec plus de 4 ans d'expérience, j'ai eu l'opportunité de travailler sur des projets variés, allant de sites vitrines à des plateformes à fort trafic. Ma compréhension approfondie des attentes clients me permet de proposer des solutions précises, adaptées à chaque secteur d'activité. Grâce à cette expérience, je vous offre une expertise professionnelle, capable de transformer vos idées en sites web, plateformes e-commerce ou applications web répondant exactement à vos besoins.",
  "Fort de collaborations avec des clients de divers horizons et budgets, je conçois des solutions accessibles et alignées avec vos attentes. À travers cette démarche, je suis continuellement à la recherche de nouveaux défis pour élargir mes compétences et apporter des solutions novatrices. Si vous avez besoin d'un développeur rigoureux pour créer ou améliorer votre projet web, ou si vous souhaitez collaborer avec un professionnel engagé, n'hésitez pas à me contacter.",
];

/** Paragraphe dont les mots « s'allument » au fil du défilement. */
function ScrubText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p className="scrub" data-scrub style={{ ["--n" as string]: words.length }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span style={{ ["--i" as string]: i }}>{w}</span>{" "}
        </Fragment>
      ))}
    </p>
  );
}

const HomeAbout = () => {
  return (
    <section className="home-about" id="home-about" data-scene>
      <div className="ab-grid">
        <div className="abpImg">
          <div className="ab-portal" data-tilt="8">
            <div className="ab-photo" data-parallax="0.08">
              <Image
                src="/img/me-costume.webp"
                alt="Portrait d'Evans Djossouvi"
                width={1024}
                height={1536}
                sizes="(max-width: 900px) 86vw, 38vw"
              />
            </div>
            <span className="ab-glare" aria-hidden />
          </div>
          <div className="ab-badges">
            <span className="ab-badge b1" data-parallax="0.22">
              <b>4+</b> ans d&apos;expérience
            </span>
            <span className="ab-badge b2" data-parallax="0.32">
              <b>{works.length}</b> projets en ligne
            </span>
            <span className="ab-badge b3" data-parallax="0.14">
              📍 Cotonou, Bénin
            </span>
          </div>
        </div>

        <div className="abp-Text">
          <SectionTitle title={"A propos de moi"} index="01" kicker="Qui suis-je" />
          <h3 className="ab-lead" data-reveal>
            Un développeur web <em>passionné</em> !
          </h3>

          {PARAGRAPHS.map((t, i) => (
            <ScrubText key={i} text={t} />
          ))}

          <div className="ab-actions" data-reveal>
            <LinkButton
              text={"Mon Cv"}
              link={"#"}
              onClick={(e) => {
                e.preventDefault();
                redirectToResume();
              }}
            />
            <LinkButton
              text={"Mes travaux"}
              link={"#home-work"}
              isOutline={true}
              onClick={(e) => {
                e.preventDefault();
                warpTo("home-work");
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;
