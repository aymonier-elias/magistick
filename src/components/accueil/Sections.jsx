// Next / React
import Link from 'next/link';
import { useEffect, useRef } from 'react';

// Composants
import { activerAura } from './effets/aura.js';
import QuizMage from './QuizMage.jsx';
import EcolesMagie from './EcolesMagie.jsx';
import Feuilles from '@/components/global/Feuilles';

// Sections de la page d'accueil, sous l'arbre. Même DA que les autres pages de Magistick :
// fond --nuit, titres Audiowide (un mot plein + un mot en contour), surtitres roses espacés,
// cartes indigo arrondies avec le halo rose qui suit la souris (aura-bordure), boutons en pilule.
// Textes et prix provisoires. Le quiz est dans QuizMage.jsx (questions : config/quiz.js).

// Adresse de la création de sceptre par IA (la même que le bouton de la page À propos).
const LIEN_CREATION = '/personnalisation';

export default function Sections({ incontournables }) {
  const page = useRef(null);

  // Halo rose des bordures (aura-bordure) quand la souris s'approche.
  useEffect(() => activerAura(page.current), []);

  return (
    <div ref={page} className="accueil">
      <div className="acc-halos" aria-hidden="true" />
      <Feuilles />

      {/* 1. Les écoles de magie */}
      <section className="acc-section acc-colonne">
        <div className="acc-entete acc-entete-centre">
          <span className="acc-surtitre">Sept écoles</span>
          <h2 className="acc-titre acc-titre-moyen">
            <span className="acc-plein">Les écoles</span> <span className="acc-contour">de magie</span>
          </h2>
          <p className="acc-texte">Chaque sceptre de l’atelier appartient à l’une d’elles. Choisis la tienne.</p>
        </div>
        <EcolesMagie />
      </section>

      {/* 2. Les incontournables (vrais produits : Incontournables.jsx) */}
      <section id="incontournables" className="acc-section acc-colonne">
        <div className="acc-entete">
          <div>
            <span className="acc-surtitre">La collection</span>
            <h2 className="acc-titre acc-titre-moyen">
              <span className="acc-plein">Les</span> <span className="acc-contour">incontournables</span>
            </h2>
          </div>
          <Link className="bouton bouton-contour" href="/catalogue">Voir tout le catalogue →</Link>
        </div>
        {incontournables}
      </section>

      {/* 3. Créer son propre sceptre avec l'IA de l'atelier */}
      <section className="acc-section">
        <div className="acc-carte fa-carte aura-bordure">
          <div className="fa-texte">
            <span className="acc-surtitre">Sur mesure</span>
            <h2 className="acc-titre acc-titre-moyen">
              <span className="acc-plein">Façonnez</span> <span className="acc-contour">votre sceptre</span>
            </h2>
            <p className="acc-texte">Décrivez celui dont vous rêvez : l’IA de l’atelier le modélise en 3D sous vos yeux.</p>
            <Link href={LIEN_CREATION} className="bouton bouton-plein fa-bouton">Créer mon sceptre</Link>
          </div>
          {/* Le maillage 3D devient un vrai sceptre (Sceptre Sélène Lunaire, deux rendus Blender superposés) */}
          <div className="fa-scene" aria-hidden="true">
            <div className="fa-baton">
              <img className="fa-fil" src="/accueil/magies/sceptre-selene-fil.webp" alt="" loading="lazy" />
              <img className="fa-reel" src="/accueil/magies/sceptre-selene.webp" alt="" loading="lazy" />
              <span className="fa-trait" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Le quiz */}
      <QuizMage />

      {/* 5. Newsletter */}
      <section className="acc-section acc-colonne">
        <div className="acc-carte acc-cercle aura-bordure">
          <span className="acc-surtitre">Le cercle</span>
          <h2 className="acc-titre acc-titre-moyen">
            <span className="acc-plein">Rejoins</span> <span className="acc-contour">le cercle</span>
          </h2>
          <p className="acc-texte">Nouvelles pièces et éditions limitées : une lettre par pleine lune, pas plus.</p>
          <form className="acc-formulaire" onSubmit={e => e.preventDefault()}>
            <input type="email" placeholder="ton.adresse@grimoire.fr" aria-label="Adresse e-mail" />
            <button type="submit" className="bouton bouton-plein">S’inscrire</button>
          </form>
        </div>
      </section>
    </div>
  );
}
