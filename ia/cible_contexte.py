"""Barre de recherche adaptée à la partie ouverte dans l’atelier.

Quand la personne est dans « Les pierres », « Le manche », etc., une demande
courte comme « finalement du rose » ou « de l’or » vise cette partie, même si
l’analyse générale l’avait attribuée au manche. Si la phrase nomme une autre
partie (« change la couleur du bâton »), c’est cette partie qui change.
"""
import re
import unicodedata

PARTIES = {
    'pierre': {'couleur': 'couleur', 'materiau': 'materiau_pierre', 'finition': 'finition_pierre'},
    'baton': {'couleur': 'couleur_manche', 'materiau': 'materiau', 'finition': 'finition_manche'},
    'ornement': {'couleur': 'couleur_ornements', 'materiau': 'materiau_ornements', 'finition': 'finition_ornements'},
    'monture': {'couleur': 'couleur_deco_diamant', 'materiau': 'materiau_deco_diamant', 'finition': 'finition_deco_diamant'},
    'gravure': {'couleur': 'couleur_gravure', 'finition': 'finition_gravure'},
    'embout': {'couleur': 'couleur_embout', 'materiau': 'materiau_embout'},
}
# Mots qui désignent explicitement une partie.
REFERENTS = {
    'pierre': r'pierres?|gemmes?|cristal|cristaux|diamants?|artefacts?|joyaux?|saphirs?|rubis|emeraudes?|amethystes?|quartz|topazes?|opales?|jade|citrines?|grenats?|turquoises?',
    'baton': r'batons?|manches?|tiges?|cannes?|baguettes?',
    'ornement': r'ornements?|entourages?(?: du (?:baton|manche))?|spirales?|tresses?|anneaux|ecailles?|lianes?',
    'monture': r'montures?|decorations?|deco|griffes?|sertissage|serti|ecrin|couronne',
    'gravure': r'gravures?|inscriptions?|prenom|runes?|symboles?',
    'embout': r'embout|extremite|pommeau|bout du (?:baton|sceptre|manche)',
}
# Demandes qui concernent tout le sceptre : on ne les recentre pas.
GLOBAL = r'\b(?:sceptre|spectre|cep|tout|toutes?|ensemble|entier|entierement|partout|magie noire|puissan\w*|theme|univers)\b'


def _simple(texte):
    return ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn').replace("'", ' ').replace('’', ' ')


def parties_citees(phrase):
    t = _simple(phrase)
    citees = set()
    # « entourage du bâton » désigne les ornements, pas le bâton.
    t_sans_entourage = re.sub(r'\b(?:entourages?|ornements?)\s+du\s+(?:baton|manche)\b', ' ornement ', t)
    for partie, motif in REFERENTS.items():
        if re.search(r'\b(?:' + motif + r')\b', t_sans_entourage):
            citees.add(partie)
    # « un embout en cristal » ou « une pierre en bois » : le mot après « en » est une matière.
    for mot in ('cristal', 'pierre', 'bois'):
        if re.search(r'\ben\s+' + mot + r'\b', t) and not re.search(r'\b(?:une?|la|le|les|des|ma|mon)\s+' + mot + r'\b', t):
            if mot in ('cristal', 'pierre') and not re.search(r'\b(?:' + REFERENTS['pierre'] + r')\b', re.sub(r'\ben\s+(?:cristal|pierre)\b', '', t)):
                citees.discard('pierre')
    return citees


def recentrer_sur_cible(phrase, resultat, precedent):
    precedent = precedent or {}
    cible = precedent.get('cible_description')
    if cible not in PARTIES or resultat.get('refus') or resultat.get('recommencer') or resultat.get('navigation'):
        return resultat
    t = _simple(phrase)
    if re.search(GLOBAL, t):
        return resultat
    citees = parties_citees(phrase)
    if citees:
        return resultat  # La personne a nommé la partie : on respecte son choix.
    avant = precedent.get('attributs', {}) or {}
    apres = resultat.get('attributs', {})
    if apres.get('theme_magique') != avant.get('theme_magique') or apres.get('effet_element') != avant.get('effet_element'):
        return resultat
    cles = PARTIES[cible]
    deplace = False
    for autre, champs in PARTIES.items():
        if autre == cible:
            continue
        for sorte, champ in champs.items():
            if apres.get(champ) == avant.get(champ):
                continue
            destination = cles.get(sorte)
            nouvelle = apres.get(champ)
            # Remet l’autre partie dans son état précédent.
            if champ in avant:
                apres[champ] = avant[champ]
            else:
                apres.pop(champ, None)
            if destination and apres.get(destination) == avant.get(destination) and nouvelle is not None:
                if sorte == 'materiau' and cible == 'pierre':
                    # « de l’or » sur une pierre : une teinte dorée, pas un changement de matière.
                    continue
                apres[destination] = nouvelle
            deplace = True
    if cible == 'pierre' and deplace:
        apres.pop('couleurs_pierres', None) if apres.get('couleur') != avant.get('couleur') else None
    if deplace:
        noms = {'pierre': 'la pierre', 'baton': 'le manche', 'ornement': 'les ornements', 'monture': 'la monture', 'gravure': 'la gravure', 'embout': 'l’embout'}
        resultat['message'] = f'J’applique ta demande à {noms[cible]}, la partie ouverte dans l’atelier.'
        resultat['compris'] = True
        resultat['derniere_cible'] = cles['couleur']
    return resultat
