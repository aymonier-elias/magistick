// Les quatre résultats possibles du quiz. Les sept magies y sont toutes, une seule fois chacune.
// objets : images public/magies/baton-<nom>.webp (un ou deux) et décor du sceau (decor-<premier nom>.webp).
// Changer un nom ou déplacer une magie ici suffit : le quiz de l'accueil se met à jour.
export const FAMILLES = [
  { id: 'elementaires', nom: 'Les Élémentaires', magies: ['Feu', 'Eau'], trait: 'les forces de la nature', couleur: '#ff8a2b',
    objets: ['feu', 'eau'], texte: 'Tu changes tout sur ton passage. Ta magie est brute et libre, vive comme la flamme, puissante comme la vague.' },
  { id: 'astraux', nom: 'Les Astraux', magies: ['Céleste', 'Prestige'], trait: 'les étoiles et la splendeur', couleur: '#ffe08a',
    objets: ['celeste', 'prestige'], texte: 'Tu vises plus haut que les autres. Ta magie brille, inspire et ne passe jamais inaperçue.' },
  { id: 'gardiens', nom: 'Les Gardiens', magies: ['Sanctuaire', 'Blanche'], trait: 'la protection et la lumière', couleur: '#4fe0b5',
    objets: ['sanctuaire', 'blanche'], texte: 'On se sent en sécurité près de toi. Ta magie soigne, protège et éclaire ceux qui doutent.' },
  { id: 'occultes', nom: 'Les Occultes', magies: ['Noire'], trait: 'l’ombre et les secrets', couleur: '#c77dff',
    objets: ['noire'], texte: 'Tu écoutes ce que les autres n’osent pas entendre. Ta magie est profonde, patiente et redoutable.' },
];
