import Image from "next/image";
import Scene from "@/components/orbit/Scene";
import Controller from "@/components/orbit/Controller";
import Tactile from "@/components/orbit/Tactile";
import ProjectArc from "@/components/orbit/ProjectArc";
import ContactForm from "@/components/orbit/ContactForm";
import TiltButton from "@/components/orbit/TiltButton";
import { about, contact, escales, methodology, skillGroups } from "@/components/orbit/content";
import { technosIcons } from "@/helpers/technosIcons";
import {
  IcBaselineLocalPhone,
  IcBaselineLocationOn,
  IcBaselineMail,
  IcBaselineWhatsapp,
  MdiGithub,
  MdiLinkedin,
} from "@/components/icons";

function Kicker({ n, label }: { n: string; label: string }) {
  return (
    <p className="kicker">
      <span>Escale {n}</span> {label}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <Scene />
      <Controller />
      <Tactile />
      <a className="skip" href="#a-propos">
        Aller au contenu
      </a>

      <nav className="dock" aria-label="Escales">
        <span className="dock-thread" aria-hidden="true" />
        {escales.map((e) => (
          <a key={e.id} href={`#${e.id}`} data-to={e.id}>
            <i aria-hidden="true" />
            <span>{e.label}</span>
          </a>
        ))}
      </nav>

      <main>
        <section id="noyau" className="escale hero">
          <div className="hero-in">
            <p className="kicker">
              <span>Station</span> Cotonou, Bénin
            </p>
            <h1 className="notranslate">Evans Djossouvi</h1>
            <p className="role">
              Développeur Web{" "}
              <span className="swap notranslate" aria-label="Front-end et Back-end">
                <span>Front-end</span>
                <span>Back-end</span>
              </span>
            </p>
            <div className="actions">
              <a className="btn" data-tactile href="#contact">
                Me contacter
              </a>
              <a className="btn ghost" data-tactile href="/resumes/fr.pdf" target="_blank" rel="noopener">
                Mon CV
              </a>
              <a className="link" href="/resumes/en.pdf" target="_blank" rel="noopener" hrefLang="en">
                Resume (EN)
              </a>
            </div>
            <TiltButton />
          </div>
          <a className="cue" href="#a-propos">
            Quitter le noyau
          </a>
        </section>

        <section id="a-propos" className="escale">
          <header className="dock-in">
            <Kicker n="02" label="A propos de moi" />
            <h2>Un développeur web passionné !</h2>
          </header>
          <div className="about">
            <figure className="portrait glass dock-in" data-tactile>
              <Image
                src="/img/me.webp"
                alt="Portrait d'Evans Djossouvi"
                width={640}
                height={800}
                sizes="(max-width: 760px) 80vw, 340px"
              />
            </figure>
            <div className="prose glass dock-in">
              {about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <div className="actions">
                <a className="btn" data-tactile href="/resumes/fr.pdf" target="_blank" rel="noopener">
                  Mon CV
                </a>
                <a className="btn ghost" data-tactile href="#projets">
                  Mes travaux
                </a>
              </div>
            </div>
          </div>
          <h3 className="sub dock-in">Ma méthodologie</h3>
          <div className="method">
            {methodology.map((m, i) => (
              <article key={m.title} className="glass dock-in" data-tactile style={{ transitionDelay: `${i * 80}ms` }}>
                <span className="num">0{i + 1}</span>
                <h4>{m.title}</h4>
                <p>{m.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="competences" className="escale">
          <header className="dock-in">
            <Kicker n="03" label="Compétences" />
            <h2>Mes outils</h2>
          </header>
          <div className="skills">
            {skillGroups.map((g, gi) => (
              <article key={g.title} className="glass dock-in" style={{ transitionDelay: `${gi * 80}ms` }}>
                <h3>Mes outils {g.title}</h3>
                <ul>
                  {g.items.map(([name, icon]) => (
                    <li key={icon} className="notranslate" data-tactile>
                      {technosIcons[icon]}
                      {name}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="projets" className="escale">
          <header className="dock-in">
            <Kicker n="04" label="Projets" />
            <h2>Mes travaux</h2>
            <p className="hint">Faites glisser les cartes, touchez celle du premier plan pour l&apos;ouvrir.</p>
          </header>
          <ProjectArc />
        </section>

        <section id="contact" className="escale">
          <header className="dock-in">
            <Kicker n="05" label="Contact" />
            <h2>Parlons de votre projet</h2>
          </header>
          <div className="contact">
            <div className="infos glass dock-in">
              <p>
                <IcBaselineLocationOn /> {contact.location}
              </p>
              <p>
                <IcBaselineMail /> <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
              <p>
                <IcBaselineLocalPhone /> {contact.phones}
              </p>
              <div className="socials">
                <a className="round glass" data-tactile href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <MdiGithub />
                </a>
                <a className="round glass" data-tactile href={contact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <IcBaselineWhatsapp />
                </a>
                <a className="round glass" data-tactile href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <MdiLinkedin />
                </a>
              </div>
            </div>
            <div className="dock-in">
              <ContactForm />
            </div>
          </div>
          <footer className="foot">
            <p>© {new Date().getFullYear()} · Portfolio d&apos;Evans Djossouvi · Fin du fil, merci de la visite.</p>
          </footer>
        </section>
      </main>
    </>
  );
}
