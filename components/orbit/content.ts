// Textes repris tels quels de l'ancien portfolio (seule la mise en scène change).

export const escales = [
  { id: "noyau", label: "Noyau", short: "01" },
  { id: "a-propos", label: "À propos", short: "02" },
  { id: "competences", label: "Compétences", short: "03" },
  { id: "projets", label: "Projets", short: "04" },
  { id: "contact", label: "Contact", short: "05" },
] as const;

export const about = [
  "Passionné par le développement web et l'électronique depuis mon plus jeune âge, j'ai toujours suivi une approche ambitieuse pour progresser dans le domaine. Après mon baccalauréat, j'ai débuté par la programmation en C, avant de me spécialiser dans le développement web, principalement en JavaScript et TypeScript, tout en restant ouvert à d'autres technologies. Bénéficiaire d'une bourse de formation dans une université locale, j'ai pu renforcer mes compétences en développement full-stack.",
  "Aujourd'hui, avec plus de 4 ans d'expérience, j'ai eu l'opportunité de travailler sur des projets variés, allant de sites vitrines à des plateformes à fort trafic. Ma compréhension approfondie des attentes clients me permet de proposer des solutions précises, adaptées à chaque secteur d'activité. Grâce à cette expérience, je vous offre une expertise professionnelle, capable de transformer vos idées en sites web, plateformes e-commerce ou applications web répondant exactement à vos besoins.",
  "Fort de collaborations avec des clients de divers horizons et budgets, je conçois des solutions accessibles et alignées avec vos attentes. À travers cette démarche, je suis continuellement à la recherche de nouveaux défis pour élargir mes compétences et apporter des solutions novatrices. Si vous avez besoin d'un développeur rigoureux pour créer ou améliorer votre projet web, ou si vous souhaitez collaborer avec un professionnel engagé, n'hésitez pas à me contacter.",
];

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

export const skillGroups = [
  {
    title: "Front-end",
    items: [
      ["Html5", "html"],
      ["Css3", "css"],
      ["Sass", "sass"],
      ["Javascript", "js"],
      ["Typescript", "ts"],
      ["React", "react"],
      ["NextJs", "next"],
    ],
  },
  {
    title: "Back-end",
    items: [
      ["NodeJs", "node"],
      ["Php", "php"],
      ["Prisma", "prisma"],
      ["MongoDb", "mongo"],
      ["MySql", "mysql"],
      ["Postgresql", "postgresql"],
      ["Redis", "redis"],
      ["RabbitMq", "rabbitmq"],
      ["Strapi", "strapi"],
    ],
  },
  {
    title: "Devops",
    items: [
      ["Github", "github"],
      ["Gitlab", "gitlab"],
      ["Docker", "docker"],
      ["Vercel", "vercel"],
      ["Heroku", "heroku"],
    ],
  },
] as const;

export const workFilters = [
  { label: "Tout", value: "all" },
  { label: "React", value: "react" },
  { label: "Next.js", value: "next" },
  { label: "TypeScript", value: "ts" },
  { label: "Node.js", value: "node" },
];

export const contact = {
  location: "Cotonou , Bénin a Godomey",
  email: "johnsonevans686@gmail.com",
  phones: "+229 01 94 67 73 52 /+229 01 46 45 11 95",
  github: "https://github.com/EvansUchwa",
  whatsapp: "https://wa.me/22994677352",
  linkedin: "https://www.linkedin.com/in/evans-djossouvi-5b81101b0",
};
