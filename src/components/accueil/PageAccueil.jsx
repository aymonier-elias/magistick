'use client';

// Next / React
import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';

// Composants
import Loading from '@/app/loading';
import { mouvementReduit } from './effets/mouvement.js';
import Sections from './Sections.jsx';
import FondMagique from './FondMagique.jsx';
import { PortailArriere, PortailAvant } from './Portail.jsx';

// React crée les éléments HTML. Three.js dessine ensuite dans le conteneur scene.
// cadre : fenêtre qui contient la scène ; à la fin du scroll elle rétrécit et se loge
// dans l'emplacement du titre (voir interactions/reduction.js).
// Le titre (.final) reprend la bannière des autres pages du site (composant Hero de Magistick) :
// surtitre rose espacé, un mot plein + un mot en contour, description en italique.
// Après l'arbre, la page d'accueil continue normalement (composant Accueil).
//
// Deux façons d'arriver (data-mode, styles dans accueil.css) :
// - animation : écran de chargement du site, arbre 3D, cartes, puis la bannière avec le cercle ;
// - directe   : tout de suite la bannière, avec une image de l'arbre (aucune 3D à charger). C'est le cas sur
//   mobile et tablette, quand on revient sur l'accueil, ou si l'ordinateur est trop lent pour la 3D.
// « attente » : le temps que le navigateur choisisse. Recharger la page (F5) rejoue l'animation.
const PETIT_ECRAN = '(max-width: 900px), (pointer: coarse)'; // même condition dans accueil.css
const CLE_VU = 'accueil-vu';
const ATTENTE_MAX = 10000; // ms : si la 3D n'est toujours pas prête, on affiche directement la bannière
let dejaAffichee = false; // reste vrai pendant toute la navigation dans le site

function choisirMode() {
  let vu = false;
  try {
    vu = sessionStorage.getItem(CLE_VU) === '1';
    sessionStorage.setItem(CLE_VU, '1');
    const arrivee = performance.getEntriesByType('navigation')[0];
    if (!dejaAffichee && arrivee?.type === 'reload' && new URL(arrivee.name).pathname === '/') vu = false;
  } catch { /* stockage bloqué : on joue l'animation */ }
  dejaAffichee = true;
  return vu || mouvementReduit() || window.matchMedia(PETIT_ECRAN).matches ? 'directe' : 'animation';
}

// incontournables : cartes produit préparées côté serveur (app/page.jsx)
export default function PageAccueil({ incontournables }) {
  const host = useRef(null);
  const page = useRef(null);
  const racine = useRef(null);
  const bloc = useRef(null);
  const cadre = useRef(null);
  const vignette = useRef(null);
  const final = useRef(null);
  const fond = useRef(null);
  const emplacement = useRef(null);

  const mode = useRef(null);

  // Avant l'affichage : pas de flash quand on revient sur l'accueil.
  useLayoutEffect(() => {
    let actif = true, nettoyer;
    const element = racine.current, banniere = final.current, decor = fond.current;

    let limite = 0;
    const afficherDirecte = () => {
      clearTimeout(limite); actif = false; mode.current = 'directe';
      nettoyer?.(); nettoyer = null;
      element.dataset.mode = 'directe'; element.dataset.header = 'visible';
      banniere.style.cssText = 'visibility: visible'; decor.style.cssText = 'visibility: visible';
    };

    mode.current ??= choisirMode();
    if (mode.current === 'directe') { afficherDirecte(); return; }

    element.dataset.mode = 'animation';
    limite = setTimeout(afficherDirecte, ATTENTE_MAX);
    // three.js est lourd : la scène 3D est chargée à part, une fois la page affichée.
    import('./scene/creerScene.js').then(({ creerScene }) => {
      if (!actif) return;
      nettoyer = creerScene(host.current, page.current, {
        bloc: bloc.current, cadre: cadre.current, scene: host.current, vignette: vignette.current,
        final: banniere, fond: decor, emplacement: emplacement.current,
        // Header du site (layout) : caché pendant l'arbre et les cartes, visible avec le cercle (accueil.css).
        surArrivee: visible => { element.dataset.header = visible ? 'visible' : 'cache'; },
        surPret: () => { clearTimeout(limite); element.dataset.pret = 'oui'; }, // retire l'écran de chargement
        surEchec: () => { if (actif) afficherDirecte(); },
      });
    }).catch(() => { if (actif) afficherDirecte(); });
    return () => { actif = false; clearTimeout(limite); nettoyer?.(); };
  }, []);

  return (
    <div ref={racine} className="page-accueil" data-mode="attente" data-header="cache">
      <div className="accueil-chargement"><Loading /></div>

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

      <Sections incontournables={incontournables} />
    </div>
  );
}
