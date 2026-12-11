import { WorkType } from "@/types/others";
/** Tous les projets, y compris ceux masqués (hidden: true). */
export const allWorks: WorkType[] = [
  {
    name: "Beautyswapp",
    description:
      "En tant que Lead Dev Fullstack, j'ai développé Beautyswapp (de février à novembre 2026) et j'en assure aujourd'hui la maintenance. C'est une marketplace de seconde main dédiée à la beauté : les utilisatrices y vendent et achètent des produits de maquillage, de soin et d'hygiène, avec boutique, messagerie, favoris, panier, paiement Stripe et livraison en France métropolitaine. La plateforme est disponible en français et en anglais.",
    img: "beautyswapp.webp",
    link: "https://beautyswapp.com/fr",
    technos: ["next", "strapi", "zustand", "stripe"],
  },
  {
    name: "Genius Mama",
    description:
      "En tant que Lead Dev Fullstack, je développe Genius Mama, une application pensée pour accompagner les mamans et simplifier la vie de famille. Une nouvelle version plus simple et plus utile est en préparation, avec une liste d'attente ouverte en attendant son lancement.",
    img: "geniusmama.webp",
    link: "https://geniusmamaos.com/",
    technos: ["next", "reactnative", "redux", "stripe"],
  },
  {
    name: "Safe",
    description:
      "En tant que Lead Dev Fullstack web et mobile Android (Kotlin), j'ai développé SAFE, une application Android de protection de la vie privée : photos et fichiers chiffrés de bout en bout en zero-knowledge, coffre-fort, verrouillage d'applications et contrôle à distance du téléphone en cas de vol, de perte ou de saisie. Disponible en APK bêta.",
    img: "safe.webp",
    link: "https://safe-app.io/",
    technos: ["android", "kotlin"], // TODO : stack web à confirmer avec Evans
  },
  {
    name: "France-Assist",
    description:
      "En tant que développeur chez France-assist, j'ai contribué au développement de France-Assist, une application dédiée à fournir des services d'assistance aux utilisateurs en France. Cette application, qui compte plus de 1500 utilisateurs actifs, offre diverses fonctionnalités pour faciliter l'accès à l'assistance et améliorer l'expérience utilisateur.",
    img: "franceassist.webp",
    link: "https://france-assist.fr",
    technos: ["react", "node", "mongo", "sass"],
  },
  {
    name: "Kloo",
    description:
      "En tant que développeur chez All Web Services, j'ai participé à la création et à l'amélioration de Kloo.me, une plateforme polyvalente permettant de créer des micro-pages personnalisables et des liens courts. La plateforme inclut des fonctionnalités avancées telles que le suivi des statistiques, le ciblage des liens, la protection par mot de passe et l'intégration avec divers outils marketing. J'ai travaillé sur le développement de fonctionnalités pour la création de liens WhatsApp, de vCards et de partage de fichiers, ainsi que sur la mise en œuvre de QR codes dynamiques pour une distribution facile du contenu.",
    img: "kloo.webp",
    link: "https://kloo.me",
    technos: ["php", "node", "css", "html", "js"],
  },
  {
    name: "Prestige Gold",
    description:
      "En tant que développeur de la version canadienne du site Gold Wanted, j'ai conçu une plateforme conviviale dédiée à l'achat et à la vente de métaux précieux. Le site propose un catalogue détaillé avec des descriptions précises et des prix actualisés en temps réel.Un formulaire de contact facilite les demandes de devis personnalisés. La conception adaptative assure une expérience optimale sur tous les appareils, reflétant mon engagement à allier esthétique, fonctionnalité et performance.",
    img: "prestigegold.webp",
    link: "https://prestigegold.ca/",
    technos: ["next", "sass", "docker"],
  },
  {
    name: "Prestige Gold Beta",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Un prototype de la version canadienne du site Prestige Gold, réalisé et valide par le client. et qui avait servi de vitrine en attendant la mise en production de la version finale.",
    img: "prestigegold-beta.webp",
    link: "https://prestigegold-beta.vercel.app/",
    technos: ["next", "sass", "docker"],
  },
  // {
  //   name: "Dofra",
  //   description:
  //     "Une application web destinée à aider les professionnels du déménagement et du transport de biens en France à trouver des clients. L'application est en cours de lancement et compte déjà une centaine d'entreprises et de clients préinscrits.",
  //   img: "dofra.webp",
  //   link: "https://dofra.fr",
  //   technos: ["next", "mongo", "sass", "gitlab", "docker"],
  // },
  {
    name: "Refi",
    description:
      "Une plateforme web développée pour une entreprise immobilière. Elle facilite les interactions entre les clients et l'entreprise du client.",
    img: "refi.webp",
    link: "https://refi.bj",
    technos: ["react", "node", "mongo", "css"],
  },
  {
    name: "Ce Portfolio",
    description: "Ce propre portfolio en ligne.",
    img: "portfolio.webp",
    link: "https://edsv-portfolio.vercel.app/",
    technos: ["next", "ts", "vercel"],
  },
  // {
  //   name: "Ecomplane",
  //   description:
  //     "ECOMPLANE est une application conçue pour un particulier qui vend des formations en e-commerce. Elle simplifie et booste son activité en proposant des solutions adaptées pour maximiser les ventes et atteindre rapidement ses objectifs.",
  //   img: "ecomplane.webp",
  //   link: "https://ecomplane.com/",
  //   technos: ["react", "node", "mongo", "sass"],
  // },
  {
    name: "CMPE Commodity",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Site vitrine pour des produits de négoce de matières premières, offrant une présentation claire des solutions et services disponibles.",
    img: "cmpe.webp",
    link: "https://www.cmpecommodity.com/",
    technos: ["next", "sass", "github"],
  },
  // {
  //   name: "Oruhr International",
  //   description:
  //     "En tant que développeur de la version internationale du site Or & Uhr International, j'ai conçu une plateforme conviviale dédiée à l'achat et à la vente de métaux précieux. Le site propose un catalogue détaillé avec des descriptions précises et des prix actualisés en temps réel.Un formulaire de contact facilite les demandes de devis personnalisés. La conception adaptative assure une expérience optimale sur tous les appareils, reflétant mon engagement à allier esthétique, fonctionnalité et performance.",
  //   img: "oruhr.webp",
  //   link: "https://oruhrinternational.ch/",
  //   technos: ["next", "sass", "docker"],
  // },

  {
    name: "Cleopatra",
    description:
      "Une plateforme de rencontre pour adultes développée pour un client basé au Canada. Elle compte actuellement 4000 utilisateurs, dont 500 actifs.",
    img: "cleopatra.webp",
    link: "https://cleopatra.sx",
    technos: ["react", "node", "mongo", "sass", "docker"],
  },
  {
    name: "VidCensor",
    hidden: true, // rangé dans « le placard » (side projects)
    description:
      "C'est un mini SaaS en cours de développement, conçu pour permettre aux YouTubers et à leurs monteurs de censurer automatiquement et efficacement les gros mots dans leurs vidéos grâce à l'utilisation de l'IA.",
    img: "vidcensor.webp",
    link: "https://censor-vid.vercel.app/",
    technos: ["next", "node", "mongo", "vercel", "sass"],
  },
  {
    name: "BNEX",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Un site vitrine pour une entreprise de marketing locale. Le site est actuellement en cours de lancement",
    img: "bnex.webp",
    link: "https://jose-bnex.vercel.app/",
    technos: ["next", "ts", "sass", "vercel"],
  },
  {
    name: "Hiretop",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Développé en 10 jours pour un test technique, il s'agit d'une application web dédiée à la recherche d'offres d'emploi et de talents digitaux",
    img: "hiretop.webp",
    link: "https://hiretop-test.vercel.app/",
    technos: ["next", "mongo", "vercel"],
  },
  {
    name: "MinanKon Martial Arts",
    hidden: true, // gardé dans le code, masqué du site
    description: "Un site vitrine conçu pour un coach de Taekwondo.",
    img: "maxCoach.webp",
    link: "https://max-coach-six.vercel.app/",
    technos: ["react", "css", "vercel"],
  },
  {
    name: "DidaFire",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Un site vitrine créé pour un coach en développement personnel.",
    img: "didaFire.webp",
    link: "https://didafir.vercel.app",
    technos: ["react", "css", "vercel"],
  },

  {
    name: "Tags-concept",
    hidden: true, // gardé dans le code, masqué du site
    description: "Un site vitrine réalisé pour un client basé aux États-Unis.",
    img: "tagConcept.webp",
    link: "https://christian-startup-vitrine.vercel.app/",
    technos: ["react", "css", "vercel"],
  },

  {
    name: "Inperfect",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Une reproduction avec animations d'un site vitrine Webflow, réalisée pour le plaisir.",
    img: "inperfect.webp",
    link: "https://inperfect-test.vercel.app/",
    technos: ["html", "css", "vercel"],
  },
  {
    name: "Card Design Simulator",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Un prototype de simulateur en ligne permettant de personnaliser des cartes de visite.",
    img: "cardSimulator.webp",
    link: "https://kloo-card-simulator.vercel.app/",
    technos: ["react", "css", "vercel"],
  },
  {
    name: "Todo List App",
    hidden: true, // gardé dans le code, masqué du site
    description:
      "Mon tout premier projet, une application de gestion de tâches basique.",
    img: "s1.webp",
    link: "https://to-do-app-react-snowy.vercel.app/",
    technos: ["react", "css", "vercel"],
  },
];

/** Projets affichés sur le site. */
export const works: WorkType[] = allWorks.filter((w) => !w.hidden);
/** Projets masqués de la liste principale, consultables dans « le placard ». */
export const sideProjects: WorkType[] = allWorks.filter((w) => w.hidden);
