import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { animerMagie } from './effets/ecoles.js';

// Les sept écoles de magie. Images dans public/magies : decor-<id>.webp et baton-<id>.webp
// (rendus des sceptres de l'atelier et du configurateur, sur fond transparent ; le modèle est en fin de ligne).
// --c : couleur des lueurs, --h : hauteur du bâton, --x/--y : sa position (--y négatif = il dépasse en haut),
// --ox/--oy/--ol : centre et largeur de la lueur de la pierre, --lx/--ly : lumière du décor, --b : sa luminosité.
export const ECOLES = [
  { id: 'feu', nom: 'Feu', ratio: '265 / 910', style: { '--c': '255,120,40', '--h': '265%', '--x': '77%', '--y': '-56%', '--ox': '50%', '--oy': '15%', '--ol': '120%', '--lx': '42%', '--ly': '45%', '--b': 0.95 } }, // Ambre Spirale
  { id: 'celeste', nom: 'Céleste', ratio: '338 / 1058', style: { '--c': '255,205,110', '--h': '270%', '--x': '76%', '--y': '-60%', '--ox': '50%', '--oy': '21%', '--ol': '130%', '--lx': '42%', '--ly': '52%', '--b': 0.85 } }, // Orrery Astral
  { id: 'sanctuaire', nom: 'Sanctuaire', ratio: '407 / 1107', style: { '--c': '250,225,140', '--h': '228%', '--x': '76%', '--y': '-52%', '--ox': '50%', '--oy': '14%', '--ol': '95%', '--lx': '48%', '--ly': '62%', '--b': 0.8 } }, // émeraude et couronne aux cornes
  { id: 'eau', nom: 'Eau', ratio: '263 / 1183', style: { '--c': '90,200,255', '--h': '275%', '--x': '77%', '--y': '-66%', '--ox': '57%', '--oy': '23%', '--ol': '150%', '--lx': '50%', '--ly': '15%', '--b': 0.9 } }, // Orbe Bleue
  { id: 'prestige', nom: 'Prestige', ratio: '664 / 1159', style: { '--c': '190,110,255', '--h': '182%', '--x': '75%', '--y': '-50%', '--ox': '50%', '--oy': '12%', '--ol': '80%', '--lx': '50%', '--ly': '30%', '--b': 0.95 } }, // cristaux violets et corbeille argentée
  { id: 'blanche', nom: 'Blanche', ratio: '372 / 1053', style: { '--c': '255,240,215', '--h': '226%', '--x': '76%', '--y': '-54%', '--ox': '50%', '--oy': '12%', '--ol': '80%', '--lx': '25%', '--ly': '55%', '--b': 0.74 } }, // pierre claire et anneaux argentés
  { id: 'noire', nom: 'Noire', ratio: '328 / 1209', style: { '--c': '170,95,255', '--h': '229%', '--x': '56%', '--y': '-62%', '--ox': '50%', '--oy': '21%', '--ol': '180%', '--lx': '77%', '--ly': '35%', '--b': 0.95 } }, // cristal violet et ronces
];

export default function EcolesMagie() {
  const grille = useRef(null);
  useEffect(() => animerMagie(grille.current), []);

  return (
    <div ref={grille} className="em-grille">
      {ECOLES.map(({ id, nom, ratio, style }) => (
        <Link key={id} href={`/magie/${id}#produits`} prefetch={false} className="em-carte" data-magie={id} style={style}>
          <span className="em-cadre">
            <span className="em-derive"><img className="em-fond" src={`/accueil/magies/decor-${id}.webp`} alt="" /></span>
            <span className="em-lueur" />
            <canvas className="em-arriere" />
            <span className="em-brume" />
            <span className="em-voile" />
          </span>
          {id === 'noire' && <span className="em-eclair" />}
          <h3 className="em-nom">{nom}</h3>
          <span className="em-decoupe">
            <span className="em-perso" style={{ aspectRatio: ratio }}>
              <img className="em-baton" src={`/accueil/magies/baton-${id}.webp`} alt="" />
              <span className="em-orbe" />
            </span>
          </span>
          <canvas className="em-avant" />
        </Link>
      ))}
    </div>
  );
}
