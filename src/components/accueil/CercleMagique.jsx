// Cercle magique doré, dans l'esprit de celui des cartes de l'arbre : anneaux, graduations, runes, étoile.
// Chaque couche est une image SVG séparée que la carte graphique fait simplement tourner (voir .cm-* dans magie.css).
const N = n => Math.round(n * 10) / 10;
const polaire = (r, a) => `${N(Math.cos(a) * r)} ${N(Math.sin(a) * r)}`;
const TAU = Math.PI * 2;

const GRADUATIONS = Array.from({ length: 120 }, (_, i) => {
  const a = i / 120 * TAU;
  return `M${polaire(i % 10 ? 474 : 462, a)}L${polaire(486, a)}`;
}).join('');

// Petites runes : une barre et un ou deux traits, toujours les mêmes à chaque affichage.
const RUNES = Array.from({ length: 28 }, (_, i) => {
  const t = [['M-9 -8L9 -18', 'M-9 4L9 -6'], ['M0 -18L11 -6L0 4'], ['M-10 -2L10 -2'], ['M0 -18L-11 -4', 'M0 -18L11 -4'], ['M0 0L11 12', 'M0 0L-11 12'], ['M-9 -12L9 10']][(i * 5 + (i >> 2)) % 6];
  return { a: i / 28 * 360, d: 'M0 -19L0 19' + t.join('') };
});
const triangle = (r, d) => `M${[0, 1, 2].map(k => polaire(r, d + k * TAU / 3)).join('L')}Z`;

export default function CercleMagique({ className = '', etoile = true }) {
  const vue = { viewBox: '-500 -500 1000 1000', 'aria-hidden': true };
  return (
    <div className={`cm ${className}`} aria-hidden="true">
      <svg {...vue} className="cm-a">
        <circle r="492" strokeWidth="2.4" /><circle r="456" strokeWidth="1.2" /><path d={GRADUATIONS} strokeWidth="1.4" />
        {[0, 90, 180, 270].map(a => <path key={a} transform={`rotate(${a}) translate(0 -474)`} d="M0 -22L11 0L0 22L-11 0Z" className="cm-gemme" />)}
      </svg>
      <svg {...vue} className="cm-b">
        <circle r="440" strokeWidth="1" /><circle r="376" strokeWidth="1.8" />
        {RUNES.map(r => <path key={r.a} transform={`rotate(${r.a}) translate(0 -408)`} d={r.d} strokeWidth="2.6" />)}
      </svg>
      {etoile && (
        <svg {...vue} className="cm-c">
          <path d={triangle(372, -TAU / 4)} strokeWidth="1.4" /><path d={triangle(372, TAU / 4)} strokeWidth="1.4" /><circle r="186" strokeWidth="1.2" />
          {Array.from({ length: 6 }, (_, k) => <circle key={k} cx={N(Math.cos(k * TAU / 6 + TAU / 12) * 372)} cy={N(Math.sin(k * TAU / 6 + TAU / 12) * 372)} r="13" strokeWidth="2" />)}
        </svg>
      )}
    </div>
  );
}
