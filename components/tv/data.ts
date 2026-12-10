import { works } from "@/helpers/rawdata";

export const projects = works;

export type ChannelId = "accueil" | "apropos" | "projets" | "competences" | "contact";

export const channels: { id: ChannelId; num: number; label: string; short: string }[] = [
  { id: "accueil", num: 1, label: "Accueil", short: "Accueil" },
  { id: "apropos", num: 2, label: "À propos", short: "Moi" },
  { id: "projets", num: 3, label: "Projets", short: "Projets" },
  { id: "competences", num: 4, label: "Compétences", short: "Skills" },
  { id: "contact", num: 5, label: "Contact", short: "Contact" },
];

export type Techno = { name: string; icon: string };

export const skillBands: { label: string; items: Techno[] }[] = [
  {
    label: "Front",
    items: [
      { name: "Html5", icon: "html" },
      { name: "Css3", icon: "css" },
      { name: "Sass", icon: "sass" },
      { name: "Javascript", icon: "js" },
      { name: "Typescript", icon: "ts" },
      { name: "React", icon: "react" },
      { name: "NextJs", icon: "next" },
    ],
  },
  {
    label: "Back",
    items: [
      { name: "NodeJs", icon: "node" },
      { name: "Php", icon: "php" },
      { name: "Prisma", icon: "prisma" },
      { name: "MongoDb", icon: "mongo" },
      { name: "MySql", icon: "mysql" },
      { name: "Postgresql", icon: "postgresql" },
      { name: "Redis", icon: "redis" },
      { name: "RabbitMq", icon: "rabbitmq" },
      { name: "Strapi", icon: "strapi" },
    ],
  },
  {
    label: "DevOps",
    items: [
      { name: "Github", icon: "github" },
      { name: "Gitlab", icon: "gitlab" },
      { name: "Docker", icon: "docker" },
      { name: "Vercel", icon: "vercel" },
      { name: "Heroku", icon: "heroku" },
    ],
  },
];

export const allSkills: Techno[] = skillBands.flatMap((b) => b.items);

export const methodology = [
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

export type ThemeId = "sombre" | "clair" | "retro" | "minimal";

export const themes: { id: ThemeId; label: string; color: string }[] = [
  { id: "retro", label: "Rétro", color: "rouge" },
  { id: "clair", label: "Clair", color: "vert" },
  { id: "sombre", label: "Sombre", color: "jaune" },
  { id: "minimal", label: "Minimal", color: "bleu" },
];
