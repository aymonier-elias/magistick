'use client';

// Next / React
import Link from 'next/link';
import { useEffect, useRef } from 'react';

// Composants
import Sections from './Sections.jsx';
import FondMagique from './FondMagique.jsx';
import { PortailArriere, PortailAvant } from './Portail.jsx';

// React crée les éléments HTML. Three.js dessine ensuite dans le conteneur scene.
// cadre : fenêtre qui contient la scène ; à la fin du scroll elle rétrécit et se loge
// dans l'emplacement du titre (voir interactions/reduction.js).
// Le titre (.final) reprend la bannière des autres pages du site (composant Hero de Magistick) :
// surtitre rose espacé, un mot plein + un mot en contour, description en italique.
// Après l'arbre, la page d'accueil continue normalement (composant Accueil).
export default function PageAccueil() {
  const host = useRef(null);
  const page = useRef(null);
  const racine = useRef(null);
  const bloc = useRef(null);
  const cadre = useRef(null);
  const vignette = useRef(null);
  const final = useRef(null);
  const fond = useRef(null);
  const emplacement = useRef(null);

  useEffect(() => {
    // Au démontage, React appelle la fonction de nettoyage renvoyée par creerScene.
    // three.js est lourd : la scène 3D est chargée à part, une fois la page affichée.
    let actif = true, nettoyer;
    import('./scene/creerScene.js').then(({ creerScene }) => {
      if (!actif) return;
      nettoyer = creerScene(host.current, page.current, {
        bloc: bloc.current, cadre: cadre.current, scene: host.current, vignette: vignette.current,
        final: final.current, fond: fond.current, emplacement: emplacement.current,
        // Header du site (layout) : caché pendant l'arbre et les cartes, visible avec le cercle (accueil.css).
        surArrivee: visible => { if (racine.current) racine.current.dataset.header = visible ? 'visible' : 'cache'; },
      });
    });
    return () => { actif = false; nettoyer?.(); };
  }, []);

  return (
    <div ref={racine} className="page-accueil" data-header="cache">
      <main ref={page} className="journey">
        {/* Un seul bloc collé à l'écran pendant tout le parcours : fond, arbre 3D, puis titre et anneau doré.
            À la fin il remonte avec la page d'une seule pièce : l'arbre ne peut pas quitter son cercle. */}
        <div ref={bloc} className="ecran">
          <div ref={fond} className="final-fond" aria-hidden="true">
            <FondMagique />
            <PortailArriere />
          </div>

          <div ref={cadre} className="cadre">
            <div ref={host} className="scene" tabIndex={0} aria-label="Arbre magique. Défiler pour tourner, faire défiler les cartes, puis réduire la scène dans le titre. Cliquer sur l’arbre ou appuyer sur Entrée pour la magie." />
            <div ref={vignette} className="vignette" aria-hidden="true" />
          </div>

          <section ref={final} className="final" aria-label="Bienvenue chez Magistick">
            <PortailAvant emplacement={emplacement} />
            <div className="final-contenu">
              <span className="final-surtitre">Bienvenue chez Magistick</span>
              <h1 className="final-titre">
                <span className="final-plein">Trouvez</span>
                <span className="final-contour">votre</span>
                <span className="final-contour">magie</span>
              </h1>
              <p className="final-description">
                Sept écoles, sept sceptres façonnés à la main. Laissez l&apos;arbre ancien vous désigner
                l&apos;artefact qui vous attend.
              </p>
              <div className="final-actions">
                <Link className="bouton bouton-plein" href="/catalogue">Découvrir le catalogue</Link>
                <a className="bouton bouton-contour" href="#quiz">Quel mage es-tu ? <span aria-hidden="true">✦</span></a>
              </div>
            </div>
            <a className="final-defiler" href="#quiz" aria-label="Descendre vers le quiz"><span />Défiler</a>
          </section>
        </div>
      </main>

      <Sections />
    </div>
  );
}
