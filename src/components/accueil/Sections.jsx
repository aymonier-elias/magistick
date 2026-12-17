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

// Couleurs des badges de puissance, comme dans ProduitCard du site.
const PUISSANCES = {
  Apprenti: '#4ade80',
  Adepte: '#38bdf8',
  Maître: '#c084fc',
  Archimage: '#fbbf24',
};

const INCONTOURNABLES = [
  { nom: 'Sceptre Héliodore Solaire', image: 'sceptre_heliodore_solaire.jpg', puissance: 'Archimage', prix: '249,00 €', note: 5, avis: 38 },
  { nom: 'Bâton Lunaire Améthyste', image: 'baton_lunaire_amethyste.jpg', puissance: 'Maître', prix: '189,00 €', note: 4.5, avis: 52 },
  { nom: 'Sceptre Couronne Rose', image: 'sceptre_couronne_rose.jpg', puissance: 'Adepte', prix: '129,00 €', note: 4.5, avis: 21 },
  { nom: 'Sceptre Solaire Émeraude', image: 'sceptre_solaire_emeraude.jpg', puissance: 'Maître', prix: '199,00 €', note: 4, avis: 17 },
];

function Etoiles({ note }) {
  return (
    <span className="acc-etoiles" aria-label={`${note} sur 5`}>
      {[1, 2, 3, 4, 5].map(i => {
        const remplissage = Math.max(0, Math.min(1, note - i + 1));
        return (
          <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id={`e${i}-${note}`}><stop offset={remplissage} stopColor="#E35C98" /><stop offset={remplissage} stopColor="rgba(248,247,244,0.25)" /></linearGradient>
            </defs>
            <path fill={`url(#e${i}-${note})`} d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" />
          </svg>
        );
      })}
    </span>
  );
}

export default function Sections() {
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

      {/* 2. Les incontournables (cartes comme dans le catalogue) */}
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
        <div className="acc-grille-produits">
          {INCONTOURNABLES.map(p => (
            <article key={p.nom} className="acc-produit aura-bordure">
              <span className="acc-badge acc-badge-produit" style={{ '--couleur-badge': PUISSANCES[p.puissance] }}>{p.puissance}</span>
              <div className="acc-produit-visuel">
                <img src={`/accueil/cartes/${p.image}`} alt={p.nom} loading="lazy" />
              </div>
              <h3 className="acc-produit-nom">{p.nom}</h3>
              <div className="acc-produit-ligne">
                <span className="acc-produit-prix">{p.prix}</span>
                <Etoiles note={p.note} />
              </div>
              <Link className="acc-produit-bouton" href="/catalogue">Voir au catalogue</Link>
            </article>
          ))}
        </div>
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
            {/* La description tapée est transmise dans l'adresse : /personnalisation?demande=… */}
            <form className="acc-formulaire fa-formulaire" action={LIEN_CREATION}>
              <input type="text" name="demande" maxLength={300} placeholder="Un sceptre en argent, des perles" aria-label="Décrivez votre sceptre" />
              <button type="submit" className="bouton bouton-plein">Créer mon sceptre</button>
            </form>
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
