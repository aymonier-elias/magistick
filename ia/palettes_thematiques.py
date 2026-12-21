"""Palettes locales, appliquées uniquement à la partie décrite."""
import re
import unicodedata

PALETTES = {
    'prestige': ('doré prestige', '#d4af37', None, None),
    'sanctuaire': ('vert sanctuaire', '#45b879', None, 'nature'),
    'eau': ('bleu turquoise', '#168ed6', '#40dccc', 'eau'),
    'feu': ('orange rouge', '#ff7928', '#e63224', 'feu'),
    'blanc': ('blanc', '#ffffff', None, None),
    'blanche': ('blanc', '#ffffff', None, None),
    'noir': ('obsidienne violette', '#261333', '#0c0912', None),
    'noire': ('obsidienne violette', '#261333', '#0c0912', None),
    'obsidienne': ('obsidienne violette', '#261333', '#0c0912', None),
    'celeste': ('rose, jaune et pêche', '#ef9bbb', '#ffe49a', 'magie'),
    'glace': ('bleu glacial', '#91dafa', '#d2f3ff', 'hiver'),
}
PARTIES = r'pierres?|gemmes?|diamants?|cristaux|cristal|manche|baton|sceptre|spectre|monture|ornements?|gravure|runes?|symboles?|embout'

def appliquer_palettes_thematiques(phrase, resultat, precedent=None):
    texte = ''.join(c for c in unicodedata.normalize('NFD', phrase.lower()) if unicodedata.category(c) != 'Mn')
    attributs = resultat.get('attributs', {})
    notes = []
    clauses = re.split(r'[,;.!]|\b(?:avec|et)\s+(?=(?:un|une|le|la|des|mon|ma)\b)', texte)
    for clause in re.split(r'[,;.!]|\b(?:avec|et)\s+(?=(?:un|une|le|la|des|mon|ma)\b)', texte):
        themes = list(re.finditer(r'\b('+'|'.join(PALETTES)+r')\b', clause))
        if not themes or re.search(r'\b(?:pas|sans|ni)\b', clause):
            continue
        # Une palette explicitement composée reste traitée par le parseur de couleurs.
        if len(themes) > 1:
            continue
        mot = themes[0][1]
        parties = list(re.finditer(r'\b('+PARTIES+r')\b', clause[:themes[0].start()]))
        partie = parties[-1][1] if parties else ''
        if partie in ('sceptre', 'spectre', 'baton') or (not partie and not precedent):
            champs = ['couleur_manche', 'couleur']
        elif partie == 'manche':
            champs = ['couleur_manche']
        elif re.fullmatch(r'pierres?|gemmes?|diamants?|cristaux|cristal', partie):
            champs = ['couleur']
        elif partie == 'monture':
            champs = ['couleur_deco_diamant']
        elif re.fullmatch(r'ornements?', partie):
            champs = ['couleur_ornements']
        elif re.fullmatch(r'gravure|runes?|symboles?', partie):
            champs = ['couleur_gravure']
        elif partie == 'embout':
            champs = ['couleur_embout']
        else:
            # La partie ouverte dans l’atelier est la cible implicite.
            cible = (precedent or {}).get('cible_question') if (precedent or {}).get('cible_description') else (precedent or {}).get('derniere_cible')
            champs = [cible] if cible in ('couleur', 'couleur_manche', 'couleur_ornements', 'couleur_deco_diamant', 'couleur_gravure', 'couleur_embout') else ['couleur_manche', 'couleur']
        if len(champs) > 1:
            if any(c != clause and re.search(r'\b(?:pierres?|gemmes?|diamants?|cristaux|cristal)\b', c) for c in clauses):
                champs.remove('couleur')
        # Un thème ne remplace pas une couleur expressément demandée dans sa clause.
        if mot in ('prestige', 'sanctuaire', 'celeste', 'glace', 'feu', 'eau') and re.search(r'\b(?:rouge|rose|bleu|verte?|jaune|orange|violet|blanc|blanche|noir)\b', clause):
            continue
        nom, hex1, hex2, effet = PALETTES[mot]
        couleur = {'nom': nom, 'hex': hex1}
        if hex2:
            couleur.update(hex2=hex2, mode='degrade')
        if mot == 'celeste':
            couleur.update(hex3='#ffc39b', mode='tricolore')
        for champ in champs:
            if champ=='couleur' and len(attributs.get('couleurs_pierres',[]))>1:continue
            attributs[champ] = dict(couleur)
        if 'couleur' in champs and not attributs.get('couleurs_pierres'):
            attributs.pop('couleurs_pierres', None)
        if effet and any(c in champs for c in ('couleur', 'couleur_manche')):
            attributs['theme_magique'] = effet
            attributs['effet_element'] = {'theme': effet, 'cible': 'manche' if 'couleur_manche' in champs else 'pierre'}
        if mot == 'glace' and 'couleur' in champs and not re.search(r'garder|conserver|sans changer|forme', clause):
            attributs['forme_cristal'] = 'amas'
        notes.append(nom)
    if notes:
        resultat['compris'] = True
        resultat['message'] = resultat.get('message', '') + ' Palette appliquée : ' + ', '.join(dict.fromkeys(notes)) + '.'
