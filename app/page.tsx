import GameTable from "@/components/table/GameTable";
import { works } from "@/helpers/rawdata";

export default function Home() {
  return (
    <main>
      {/* Plain-text version of the table, for search engines and screen readers */}
      <div className="sr-only">
        <h1>Evans Djossouvi, développeur web fullstack</h1>
        <p>
          Développeur fullstack spécialisé en React.js, Next.js et Node.js,
          avec plus de 4 ans d&apos;expérience, des sites vitrines aux
          plateformes à fort trafic. Basé à Cotonou, Bénin.
        </p>
        <h2>Projets</h2>
        <ul>
          {works.map((w) => (
            <li key={w.name}>
              <a href={w.link}>{w.name}</a> : {w.description}
            </li>
          ))}
        </ul>
      </div>
      <GameTable />
    </main>
  );
}
