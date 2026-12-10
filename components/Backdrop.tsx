/** Fond vivant et léger : trois halos flous qui dérivent à des profondeurs différentes
 *  selon l'avancement dans la page (aucun canvas, uniquement des transforms CSS). */
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <i className="orb o1" />
      <i className="orb o2" />
      <i className="orb o3" />
      <i className="grain" />
    </div>
  );
}
