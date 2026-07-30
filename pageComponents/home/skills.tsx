import { technosIcons } from "@/helpers/technosIcons";
import { SectionTitle } from "../../uikits/sectionTitle";

const techno = [
  { name: "Html5", icon: "html" },
  { name: "Css3", icon: "css" },
  { name: "Sass", icon: "sass" },
  { name: "Javascript", icon: "js" },
  { name: "Typescript", icon: "ts" },
  { name: "React", icon: "react" },
  { name: "NextJs", icon: "next" },
  { name: "NodeJs", icon: "node" },
  { name: "Php", icon: "php" },
  { name: "Prisma", icon: "prisma" },
  { name: "MongoDb", icon: "mongo" },
  { name: "MySql", icon: "mysql" },
  { name: "Postgresql", icon: "postgresql" },
  { name: "Redis", icon: "redis" },
  { name: "RabbitMq", icon: "rabbitmq" },
  { name: "Github", icon: "github" },
  { name: "Gitlab", icon: "gitlab" },
  { name: "Docker", icon: "docker" },
  { name: "Vercel", icon: "vercel" },
  { name: "Heroku", icon: "heroku" },
  { name: "Strapi", icon: "strapi" },
] as const;

const frontEndTool = techno.slice(0, 7);
const backendTool = [
  ...techno.slice(7, 15),
  techno[20], // Strapi
];
const devopsTools = techno.slice(15, 20);

const HomeSkills = () => {
  return (
    <div className="home-skill" id="home-skill">
      <SectionTitle title={"Mes outils Front-end"} />

      <div className="skillList">
        {frontEndTool.map((item) => (
          <article key={"front-" + item.icon} className="notranslate">
            {technosIcons[item.icon]}
            <b>{item.name} </b>
          </article>
        ))}
      </div>

      <br />
      <br />
      <SectionTitle title={"Mes outils Back-end"} />

      <div className="skillList">
        {backendTool.map((item) => (
          <article key={"back-" + item.icon} className="notranslate">
            {technosIcons[item.icon]}
            <b>{item.name} </b>
          </article>
        ))}
      </div>

      <br />
      <br />

      <SectionTitle title={"Mes outils Devops"} />

      <div className="skillList">
        {devopsTools.map((item) => (
          <article key={"devops-" + item.icon} className="notranslate">
            {technosIcons[item.icon]}
            <b>{item.name} </b>
          </article>
        ))}
      </div>
    </div>
  );
};

export default HomeSkills;
