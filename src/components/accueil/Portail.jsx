import { useEffect, useRef } from 'react';
import CercleMagique from './CercleMagique.jsx';
import { animerFeuilles } from './effets/envolees.js';

// Décor de la bannière d'accueil. L'arbre 3D vient se loger au centre (interactions/reduction.js).
// Arrière : lueur et rayons. Avant : anneau doré et feuilles.
export function PortailArriere() {
  return (
    <div className="portail portail-arriere" aria-hidden="true">
      <span className="portail-lueur" />
      <span className="portail-rayons" />
    </div>
  );
}

export function PortailAvant({ emplacement }) {
  const toile = useRef(null);
  useEffect(() => animerFeuilles(toile.current), []);
  return (
    <div className="portail portail-avant" aria-hidden="true">
      <span ref={emplacement} className="portail-vue" />
      <span className="portail-verre" />
      <CercleMagique etoile={false} />
      <canvas ref={toile} className="portail-feuilles" />
    </div>
  );
}
