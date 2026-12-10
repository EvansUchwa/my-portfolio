export type StationId = "hero" | "skills" | "projects" | "ribbon" | "contact";

export type Station = {
  id: StationId;
  n: string;
  title: string;
  hint: string;
  tour: string;
  /** position and size on the desktop table, in px */
  desk: { x: number; y: number; w: number; h: number };
};

export const WORLD = { w: 3080, h: 1720 };

export const STATIONS: Station[] = [
  {
    id: "hero",
    n: "01",
    title: "Le nom",
    hint: "Attrape une lettre et lance-la.",
    tour: "Mon nom est fait de vraies pièces. Attrape-les, lance-les : elles reviennent toujours à leur place.",
    desk: { x: 1000, y: 120, w: 960, h: 620 },
  },
  {
    id: "skills",
    n: "02",
    title: "Les jetons",
    hint: "Glisse des jetons dans le combinateur.",
    tour: "Mes technos sont des jetons. Combine-en deux ou trois pour voir les projets où je les ai utilisées ensemble.",
    desk: { x: 90, y: 230, w: 800, h: 680 },
  },
  {
    id: "projects",
    n: "03",
    title: "Les cartes",
    hint: "Lance une carte sur l'écran. Touche-la pour la retourner.",
    tour: "Chaque projet est une carte. Retourne-la pour lire, ou lance-la sur l'écran pour l'ouvrir en grand.",
    desk: { x: 2080, y: 190, w: 920, h: 680 },
  },
  {
    id: "ribbon",
    n: "04",
    title: "Le ruban",
    hint: "Tire le ruban vers la gauche pour dérouler mon parcours.",
    tour: "Mon parcours est enroulé dans ce ruban. Tire-le pour le dérouler, du premier programme en C à aujourd'hui.",
    desk: { x: 260, y: 1040, w: 1240, h: 460 },
  },
  {
    id: "contact",
    n: "05",
    title: "L'avion",
    hint: "Écris, plie en avion, lance.",
    tour: "Pour m'écrire, remplis la feuille, plie-la en avion et lance-la. Elle arrive directement dans ma boîte mail.",
    desk: { x: 1620, y: 960, w: 1000, h: 640 },
  },
];

export const SKILLS = [
  { key: "html", name: "HTML" },
  { key: "css", name: "CSS" },
  { key: "sass", name: "Sass" },
  { key: "js", name: "JavaScript" },
  { key: "ts", name: "TypeScript" },
  { key: "react", name: "React" },
  { key: "next", name: "Next.js" },
  { key: "node", name: "Node.js" },
  { key: "php", name: "PHP" },
  { key: "prisma", name: "Prisma" },
  { key: "mongo", name: "MongoDB" },
  { key: "mysql", name: "MySQL" },
  { key: "postgresql", name: "PostgreSQL" },
  { key: "redis", name: "Redis" },
  { key: "rabbitmq", name: "RabbitMQ" },
  { key: "strapi", name: "Strapi" },
  { key: "github", name: "GitHub" },
  { key: "gitlab", name: "GitLab" },
  { key: "docker", name: "Docker" },
  { key: "vercel", name: "Vercel" },
  { key: "heroku", name: "Heroku" },
] as const;

export const SKILL_NAME: Record<string, string> = Object.fromEntries(
  SKILLS.map((s) => [s.key, s.name])
);

export const CHAPTERS = [
  {
    k: "Départ",
    title: "Le déclic",
    text: "Passionné de web et d'électronique depuis tout jeune, j'ai toujours voulu comprendre comment les choses marchent.",
  },
  {
    k: "Après le bac",
    title: "Premières lignes en C",
    text: "J'apprends à programmer avec le C : pointeurs, mémoire, rigueur. Une bonne école.",
  },
  {
    k: "Spécialisation",
    title: "Cap sur le web",
    text: "Je bascule sur JavaScript puis TypeScript, sans me fermer aux autres technos.",
  },
  {
    k: "Formation",
    title: "Une bourse full-stack",
    text: "Une bourse dans une université locale me permet de renforcer mes compétences front et back.",
  },
  {
    k: "4 ans et +",
    title: "Sur le terrain",
    text: "Des sites vitrines aux plateformes à fort trafic : France-Assist (1 500+ utilisateurs), Cleopatra (4 000 inscrits), Kloo…",
  },
  {
    k: "Méthode · 1",
    title: "Écoute & compréhension",
    text: "Chaque projet commence par comprendre le contexte et les attentes, pour proposer la bonne solution.",
  },
  {
    k: "Méthode · 2",
    title: "Transparence",
    text: "Des échanges réguliers et honnêtes, pour que le projet reste aligné avec votre vision.",
  },
  {
    k: "Méthode · 3",
    title: "Expertise & adaptabilité",
    text: "Des solutions robustes et modernes, adaptées à votre domaine et à votre budget.",
  },
  {
    k: "Et maintenant",
    title: "Votre projet ?",
    text: "Je cherche toujours de nouveaux défis. Si vous avez une idée, on en parle.",
  },
];

export const CONTACT = {
  email: "johnsonevans686@gmail.com",
  phones: ["+229 01 94 67 73 52", "+229 01 46 45 11 95"],
  location: "Godomey, Cotonou (Bénin)",
  github: "https://github.com/EvansUchwa",
  linkedin: "https://www.linkedin.com/in/evans-djossouvi-5b81101b0",
  whatsapp: "https://wa.me/22994677352",
};
