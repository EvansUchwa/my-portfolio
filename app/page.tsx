import Image from "next/image";
import { works } from "@/helpers/rawdata";
import { technosIcons } from "@/helpers/technosIcons";
import SheetStage from "@/components/sheet/SheetStage";
import PaperBird from "@/components/PaperBird";
import ProjectStack from "@/components/ProjectStack";
import PaperTouch from "@/components/PaperTouch";
import ContactForm from "@/components/ContactForm";
import Nav from "@/components/Nav";
import { CvLink, LangSwitch, ThemeToggle } from "@/components/Toggles";
import { MdiGithub, MdiLinkedin, IcBaselineWhatsapp, IcOutlineMail } from "@/uikits/icons";

const skills = {
  "Front-end": [
    ["Html5", "html"], ["Css3", "css"], ["Sass", "sass"], ["Javascript", "js"],
    ["Typescript", "ts"], ["React", "react"], ["NextJs", "next"],
  ],
  "Back-end": [
    ["NodeJs", "node"], ["Php", "php"], ["Prisma", "prisma"], ["MongoDb", "mongo"],
    ["MySql", "mysql"], ["Postgresql", "postgresql"], ["Redis", "redis"],
    ["RabbitMq", "rabbitmq"], ["Strapi", "strapi"],
  ],
  Devops: [["Github", "github"], ["Gitlab", "gitlab"], ["Docker", "docker"], ["Vercel", "vercel"], ["Heroku", "heroku"]],
} as const;

const steps = [
  {
    title: "Écoute & Compréhension",
    text: "Chaque projet commence par une phase d’écoute et de compréhension approfondie des besoins du client. Il est essentiel pour moi de saisir les attentes et le contexte du projet afin de proposer des solutions pertinentes et personnalisées. Cette étape est la clé pour un produit final en parfaite adéquation avec les objectifs du client.",
  },
  {
    title: "Transparence & Communication",
    text: "Je privilégie une communication ouverte tout au long du processus de développement. Les échanges réguliers et la transparence garantissent que le projet reste aligné avec la vision du client, et permettent d’intégrer des ajustements en temps réel. Mon expérience m’a appris que les meilleures collaborations naissent d’une communication honnête et respectueuse.",
  },
  {
    title: "Expertise & Adaptabilité",
    text: "En tant que développeur full-stack, je mets à profit mes compétences en JavaScript et TypeScript, tout en restant ouvert aux nouvelles technologies. Je veille à proposer des solutions à la fois robustes et modernes, adaptées aux spécificités de chaque domaine. Mon engagement : une application web performante et à la hauteur de vos ambitions.",
  },
];

function Fold({ n, name }: { n: string; name: string }) {
  return (
    <p className="foldLabel" aria-hidden="true">
      <span>Pli {n}</span> {name}
    </p>
  );
}

export default function Home() {
  const usedTechnos = Array.from(new Set(works.flatMap((w) => w.technos)));
  const icons = Object.fromEntries(usedTechnos.map((t) => [t, technosIcons[t]]));

  return (
    <>
      <SheetStage />
      <PaperTouch />
      <Nav>
        <LangSwitch />
        <ThemeToggle />
      </Nav>

      <main>
        {/* 01 — the bird */}
        <section id="accueil" className="sec hero" data-fold>
          <PaperBird className="hero__bird" />
          <div className="hero__text">
            <Fold n="01" name="l’oiseau" />
            <h1 className="notranslate">Evans Djossouvi</h1>
            <p className="hero__role">
              Développeur web full-stack.
              <br />
              Je plie le code à vos idées.
            </p>
            <div className="row">
              <a className="btn" href="#contact">Me contacter</a>
              <CvLink className="btn btn--ghost">Mon CV</CvLink>
            </div>
            <p className="hint">
              <span className="hint--mouse">Bougez la souris, cliquez sur la feuille pour la froisser.</span>
              <span className="hint--touch">Inclinez le téléphone, touchez la feuille pour la froisser.</span>
              <br />
              Défilez : elle se replie à chaque section.
            </p>
          </div>
        </section>

        {/* 02 — the plane */}
        <section id="a-propos" className="sec" data-fold>
          <div className="paper sheetCard" data-dogear>
            <Fold n="02" name="l’avion" />
            <h2>Un développeur web passionné</h2>
            <div className="about">
              <div className="about__photo">
                <Image
                  src="/img/me.webp"
                  alt="Portrait d'Evans Djossouvi"
                  width={320}
                  height={400}
                  sizes="(max-width: 600px) 40vw, 200px"
                />
              </div>
              <div className="about__text">
                <p>
                  Passionné par le développement web et l&apos;électronique depuis mon plus jeune âge, j&apos;ai toujours
                  suivi une approche ambitieuse pour progresser dans le domaine. Après mon baccalauréat, j&apos;ai débuté
                  par la programmation en C, avant de me spécialiser dans le développement web, principalement en
                  JavaScript et TypeScript, tout en restant ouvert à d&apos;autres technologies. Bénéficiaire d&apos;une
                  bourse de formation dans une université locale, j&apos;ai pu renforcer mes compétences en développement
                  full-stack.
                </p>
                <p>
                  Aujourd&apos;hui, avec plus de 4 ans d&apos;expérience, j&apos;ai eu l&apos;opportunité de travailler
                  sur des projets variés, allant de sites vitrines à des plateformes à fort trafic. Ma compréhension
                  approfondie des attentes clients me permet de proposer des solutions précises, adaptées à chaque
                  secteur d&apos;activité. Grâce à cette expérience, je vous offre une expertise professionnelle, capable
                  de transformer vos idées en sites web, plateformes e-commerce ou applications web répondant exactement
                  à vos besoins.
                </p>
                <p>
                  Fort de collaborations avec des clients de divers horizons et budgets, je conçois des solutions
                  accessibles et alignées avec vos attentes. Si vous avez besoin d&apos;un développeur rigoureux pour
                  créer ou améliorer votre projet web, ou si vous souhaitez collaborer avec un professionnel engagé,
                  n&apos;hésitez pas à me contacter.
                </p>
              </div>
            </div>
            <div className="row">
              <CvLink className="btn">Mon CV</CvLink>
              <a className="btn btn--ghost" href="#travaux">Mes travaux</a>
            </div>
          </div>
        </section>

        {/* 03 — the accordion becomes a stack of cards */}
        <section id="travaux" className="sec" data-fold>
          <div className="secHead">
            <Fold n="03" name="l’accordéon" />
            <h2>Mes travaux</h2>
            <p className="muted">Feuilletez la pile : glissez la carte, ou utilisez les flèches.</p>
          </div>
          <ProjectStack
            works={works}
            icons={icons}
            filters={[
              { label: "Tous", value: "all" },
              { label: "React", value: "react" },
              { label: "Next.js", value: "next" },
              { label: "TypeScript", value: "ts" },
              { label: "Node.js", value: "node" },
            ]}
          />
        </section>

        {/* 04 — three panels, three steps */}
        <section id="methode" className="sec" data-fold>
          <div className="secHead">
            <Fold n="04" name="le triptyque" />
            <h2>Ma méthodologie</h2>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title} className="paper step" data-dogear>
                <span className="step__n">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 05 — the toolbox */}
        <section id="competences" className="sec" data-fold>
          <div className="secHead">
            <Fold n="05" name="la boîte à outils" />
            <h2>Mes outils</h2>
          </div>
          <div className="skills">
            {Object.entries(skills).map(([group, list]) => (
              <div key={group} className="paper skillGroup" data-dogear>
                <h3>{group}</h3>
                <ul>
                  {list.map(([name, icon]) => (
                    <li key={icon} className="notranslate">
                      {technosIcons[icon]}
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 06 — the envelope */}
        <section id="contact" className="sec" data-fold>
          <div className="paper sheetCard contact" data-dogear>
            <Fold n="06" name="l’enveloppe" />
            <h2>Écrivez-moi</h2>
            <div className="contact__grid">
              <div className="contact__info">
                <p>Cotonou, Bénin (Godomey)</p>
                <p>
                  <a href="mailto:johnsonevans686@gmail.com">johnsonevans686@gmail.com</a>
                </p>
                <p>
                  <a href="tel:+2290194677352">+229 01 94 67 73 52</a>
                  <br />
                  <a href="tel:+2290146451195">+229 01 46 45 11 95</a>
                </p>
                <div className="socials">
                  <a href="https://github.com/EvansUchwa" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                    <MdiGithub />
                  </a>
                  <a href="mailto:johnsonevans686@gmail.com" aria-label="Email">
                    <IcOutlineMail />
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
                </div>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} Evans Djossouvi · Une seule feuille, six pliages.
        </p>
      </footer>
    </>
  );
}
