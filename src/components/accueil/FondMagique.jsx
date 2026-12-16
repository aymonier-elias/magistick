// Fond de la bannière d'accueil : repris de la page /connexion du site Magistick
// (components/connexion/FondMagique.jsx), sans la roue : nébuleuse violette / bleue,
// volutes de fumée et petites étoiles qui scintillent. Images + SVG + CSS.
// Adapté au format paysage (viewBox élargi, étoiles qui ne sont pas étirées)

/* Générateur pseudo-aléatoire déterministe (mêmes étoiles à chaque rendu) */
function creerAlea(graine) {
  let s = graine;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const alea = creerAlea(42);
const arrondi = n => Math.round(n * 100) / 100;

const ETOILES = Array.from({ length: 110 }, () => ({
  x: arrondi(alea() * 160),
  y: arrondi(alea() * 90),
  r: arrondi(0.4 + alea() * alea() * 1.6),
  dur: arrondi(2.5 + alea() * 4),
  delai: arrondi(-alea() * 6),
}));

/* Étoiles réparties en 6 couches : la carte graphique fait varier 6 opacités au lieu de
   redessiner 110 étoiles une par une. */
const COUCHES = Array.from({ length: 6 }, (_, k) => ETOILES.filter((_, i) => i % 6 === k));

export default function FondMagique() {
  return (
    <div className="fm-fond" aria-hidden="true">
      {/* Fumées : images préparées à l'avance (public/fumees), simplement déplacées pour l'animation */}
      {['violette', 'bleue', 'rose'].map(nom => (
        <div key={nom} className={`fm-fumee fm-${nom}`}><img src={`/accueil/fumees/${nom}.webp`} alt="" decoding="async" /></div>
      ))}

      {COUCHES.map((couche, k) => (
        <svg key={k} className="fm-etoiles" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
          style={{ animationDuration: `${couche[0].dur}s`, animationDelay: `${couche[0].delai}s` }}>
          {couche.map((e, i) => <circle key={i} className="fm-etoile" cx={e.x} cy={e.y} r={e.r * 0.11} />)}
        </svg>
      ))}

      <div className="fm-vignette" />
    </div>
  );
}
