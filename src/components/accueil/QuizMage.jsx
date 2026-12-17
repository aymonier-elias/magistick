import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { FAMILLES } from './config/familles.js';
import { QUESTIONS } from './config/quiz.js';
import { creerEtincelles } from './effets/etincelles.js';
import CercleMagique from './CercleMagique.jsx';

// Quiz « Quel mage es-tu ? » : une carte au centre d'un cercle magique, quatre sceaux autour.
// Chaque réponse envoie des étincelles vers le sceau de sa famille, dont l'anneau se remplit.
const TOTAL = QUESTIONS.length;
const PLEIN = TOTAL / 2; // nombre de réponses pour remplir l'anneau d'un sceau
const TOUR = 2 * Math.PI * 47; // longueur de l'anneau d'un sceau

// La famille en tête ; en cas d'égalité, la dernière choisie l'emporte.
function enTete(reponses) {
  let meilleure = null, max = 0;
  for (const f of new Set([...reponses].reverse())) {
    const n = reponses.filter(r => r === f).length;
    if (n > max) { max = n; meilleure = f; }
  }
  return meilleure;
}

function Duo({ famille }) {
  return famille.objets.map((o, i) => <img key={o} className={`qz-objet qz-objet-${i} qz-${o}${famille.objets.length === 1 ? ' qz-seul' : ''}`} src={`/accueil/magies/baton-${o}.webp`} alt="" loading="lazy" decoding="async" />);
}

function Sceau({ famille, points, tete, refSceau }) {
  return (
    <figure ref={refSceau} className={`qz-sceau${tete ? ' tete' : ''}${points ? ' charge' : ''}`} style={{ '--c': famille.couleur }}>
      <div className="qz-medaillon">
        <span className="qz-halo" />
        <span className="qz-fond"><img src={`/accueil/magies/decor-${famille.objets[0]}.webp`} alt="" loading="lazy" /></span>
        <svg className="qz-anneau" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="47" />
          <circle cx="50" cy="50" r="47" className="qz-jauge" style={{ strokeDasharray: TOUR, strokeDashoffset: TOUR * (1 - Math.min(1, points / PLEIN)) }} />
        </svg>
        <span className="qz-decoupe"><Duo famille={famille} /></span>
      </div>
      <figcaption><b>{famille.nom}</b><span>{famille.magies.join(' · ')}</span></figcaption>
    </figure>
  );
}

export default function QuizMage() {
  const [reponses, setReponses] = useState([]);
  const [choisi, setChoisi] = useState(null); // réponse cliquée, le temps de l'animation
  const scene = useRef(null), toile = useRef(null), carte = useRef(null), titre = useRef(null);
  const sceaux = useRef({}), effet = useRef(null), attente = useRef(0), clavier = useRef(false);

  useEffect(() => {
    effet.current = creerEtincelles(toile.current, scene.current);
    return () => { clearTimeout(attente.current); effet.current.arreter(); };
  }, []);
  // Au clavier, on replace la lecture sur la nouvelle question.
  useEffect(() => { if (clavier.current) titre.current?.focus({ preventScroll: true }); }, [reponses.length]);

  const numero = reponses.length, fini = numero >= TOTAL;
  const tete = enTete(reponses), question = QUESTIONS[numero];
  const couleur = tete?.couleur ?? '#e35c98';

  const repondre = (e, i) => {
    if (choisi !== null) return;
    const famille = question.choix[i][1];
    clavier.current = e.detail === 0;
    setChoisi(i);
    effet.current.envoyer(e.currentTarget.querySelector('i'), sceaux.current[famille.id].querySelector('.qz-medaillon'), famille.couleur);
    attente.current = setTimeout(() => {
      setReponses(r => [...r, famille]); setChoisi(null);
      if (numero + 1 === TOTAL) effet.current.eclater(carte.current, enTete([...reponses, famille]).couleur);
    }, 750);
  };
  const revenir = () => { clearTimeout(attente.current); setChoisi(null); setReponses(r => r.slice(0, -1)); };
  const recommencer = () => { setReponses([]); setChoisi(null); };

  return (
    <section id="quiz" className={`qz${fini ? ' fini' : ''}`} style={{ '--c': couleur }}>
      <header className="qz-entete">
        <span className="acc-surtitre">Le quiz</span>
        <h2 className="acc-titre qz-titre"><span className="acc-plein">Quel mage</span> <span className="acc-contour">es-tu ?</span></h2>
        <p className="acc-texte">Dix questions, quatre familles. Réponds sans réfléchir : chaque réponse nourrit un sceau, et le plus brillant révèle ta magie.</p>
      </header>

      <div ref={scene} className="qz-scene">
        <CercleMagique className="qz-cercle" />
        {FAMILLES.map(f => (
          <Sceau key={f.id} famille={f} points={reponses.filter(r => r === f).length} tete={f === tete} refSceau={el => { sceaux.current[f.id] = el; }} />
        ))}

        <div ref={carte} className="qz-carte aura-bordure">
          <span className="qz-coins" aria-hidden="true"><i /><i /><i /><i /></span>
          {!fini ? (
            <div key={numero} className="qz-page">
              <div className="qz-haut">
                <span className="qz-etape">Question {numero + 1} / {TOTAL}</span>
                <span className="qz-perles" aria-hidden="true">
                  {QUESTIONS.map((q, i) => <i key={q.texte} className={i < numero ? 'faite' : i === numero ? 'encours' : ''} style={i < numero ? { '--p': reponses[i].couleur } : undefined} />)}
                </span>
              </div>
              <h3 ref={titre} tabIndex={-1} className="qz-question">{question.texte}</h3>
              <div className="qz-choix">
                {question.choix.map(([texte, famille], i) => (
                  <button key={texte} type="button" className={choisi === i ? 'choisi' : choisi !== null ? 'eteint' : ''} style={{ '--p': famille.couleur, '--n': i }} onClick={e => repondre(e, i)}>
                    <i aria-hidden="true" /><span>{texte}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="qz-retour" onClick={revenir} disabled={!numero}>← Question précédente</button>
            </div>
          ) : (
            <div className="qz-page qz-resultat">
              <div className="qz-trophee"><span className="qz-halo" /><Duo famille={tete} /></div>
              <span className="qz-etape">Ta famille de magie</span>
              <h3 ref={titre} tabIndex={-1} className="qz-nom">{tete.nom}</h3>
              <p className="qz-magies">{tete.magies.join(' · ')}</p>
              <p className="qz-phrase">{tete.texte}</p>
              <div className="qz-actions">
                {/* Ouvre le catalogue déjà filtré sur la magie (app/magie/[nom]/route.js) */}
                {tete.objets.map((id, i) => (
                  <Link key={id} className="bouton bouton-plein" href={`/magie/${id}#produits`} prefetch={false}>
                    {tete.objets.length > 1 ? `Sceptres ${tete.magies[i]}` : 'Voir les sceptres'}
                  </Link>
                ))}
                <button type="button" className="bouton bouton-contour" onClick={recommencer}>Refaire le quiz</button>
              </div>
            </div>
          )}
        </div>
        <canvas ref={toile} className="qz-etincelles" aria-hidden="true" />
      </div>
    </section>
  );
}
