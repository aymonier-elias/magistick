"""Couleurs nuancées par pièce dans une description complète.

Exemple : « un sceptre bleu clair avec des ornements bleu foncé. Je veux une
pierre vert foncé dégradé vert clair » donne un bâton bleu clair, des
ornements bleu foncé et une pierre en dégradé vert foncé → vert clair.
"""
import re
import unicodedata
from couleurs import COULEURS, VARIANTES, eclaircir, assombrir

PIECES = [
    (r'pierres?|gemmes?|cristal|cristaux|diamants?', 'couleur'),
    (r'sceptres?|spectres?|batons?|manches?', 'couleur_manche'),
    (r'ornements?', 'couleur_ornements'),
    (r'montures?|entourage', 'couleur_deco_diamant'),
    (r'charmes?|pendentifs?|talismans?', 'couleur_charmes'),
    (r'embouts?', 'couleur_embout'),
    (r'gravures?|inscriptions?|runes?|symboles?', 'couleur_gravure'),
]
REFERENCE = re.compile(r'\b(' + '|'.join(m for m, _ in PIECES) + r')\b')
TERMES = sorted(((v, nom) for nom, vs in VARIANTES.items() for v in vs), key=lambda x: -len(x[0]))
TEINTE = re.compile(r'\b(' + '|'.join(re.escape(v) for v, _ in TERMES) + r')\b(?:\s+(clair|claire|claires|clairs|pale|fonce|foncee|foncees|fonces|sombre))?')
NOM_VARIANTE = dict(TERMES)


def _simple(texte):
    texte = ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r"[’']", ' ', texte)


def _champ(mot):
    return next(champ for motif, champ in PIECES if re.fullmatch(motif, mot))


def _teinte(match):
    nom = NOM_VARIANTE[match[1]]
    hexa, libelle = COULEURS[nom], nom
    if match[2]:
        clair = match[2].startswith(('clair', 'pale'))
        hexa = eclaircir(hexa) if clair else assombrir(hexa)
        libelle += ' clair' if clair else ' foncé'
    return libelle, hexa


def couleurs_des_pieces(phrase):
    """Renvoie {champ: couleur} pour chaque pièce suivie de sa propre couleur."""
    resultat = {}
    for phrase_seule in re.split(r'[.!?;]+', _simple(phrase)):
        refs = list(REFERENCE.finditer(phrase_seule))
        for i, ref in enumerate(refs):
            fin = refs[i + 1].start() if i + 1 < len(refs) else len(phrase_seule)
            segment = phrase_seule[ref.end():fin]
            # La couleur doit suivre la pièce de près (« pierre verte », « ornements en bleu foncé »).
            teintes = list(TEINTE.finditer(segment))
            if not teintes or teintes[0].start() > 25 or re.search(r'\b(?:pas|sans|sauf|entre)\b', segment):
                continue
            champ = _champ(ref[1])
            # Les cas fluo, bicolores et à trois teintes restent gérés par les analyseurs dédiés.
            if re.search(r'fluo|fluorescen|bicolore|multicolore|tricolore', segment) or len(teintes) >= 3:
                continue
            if len(teintes) == 2 and 'degrade' in segment[teintes[0].start():teintes[1].start()]:
                (n1, h1), (n2, h2) = _teinte(teintes[0]), _teinte(teintes[1])
                if h1 != h2:
                    resultat[champ] = {'nom': n1 + ' dégradé ' + n2, 'hex': h1, 'hex2': h2, 'mode': 'degrade'}
            elif len(teintes) == 1 and teintes[0][2]:
                nom, hexa = _teinte(teintes[0])
                resultat[champ] = {'nom': nom, 'hex': hexa}
    return resultat


def appliquer_nuances_parties(phrase, resultat, anciens=None):
    """Corrige les couleurs quand la phrase attribue des teintes à plusieurs pièces ou un dégradé."""
    if resultat.get('refus') or resultat.get('recommencer') or 'attributs' not in resultat:
        return
    trouvees = couleurs_des_pieces(phrase)
    if not trouvees:
        return
    a = resultat['attributs']
    # « un sceptre bleu » colore tout ; si la pierre a sa propre couleur, le bleu reste au bâton.
    if 'couleur_manche' in trouvees and 'couleur' not in trouvees and re.search(r'\b(?:sceptre|spectre)\b', _simple(phrase)) and not re.search(r'\b(?:baton|manche)\b', _simple(phrase)):
        trouvees['couleur'] = dict(trouvees['couleur_manche'])
    for champ, couleur in trouvees.items():
        a[champ] = couleur
    if 'couleur' in trouvees:
        a['couleurs_pierres'] = []
    # Une couleur attribuée à une autre pièce ne doit pas déborder sur la monture.
    avant = (anciens or {}).get('couleur_deco_diamant')
    if 'couleur_deco_diamant' not in trouvees and a.get('couleur_deco_diamant') != avant:
        if avant:
            a['couleur_deco_diamant'] = avant
        else:
            a.pop('couleur_deco_diamant', None)
    resultat['compris'] = True
