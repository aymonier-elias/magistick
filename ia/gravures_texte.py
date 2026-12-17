"""Compose une inscription de runes et de symboles à partir d’une phrase.

Exemple : « je veux 3 symboles, une tête de mort, un éclair et une rune magique ».
Les motifs nommés sont gravés dans l’ordre ; un nombre demandé plus grand que
les motifs nommés est complété au hasard dans la bonne famille (5 au maximum).
"""
import random
import re

RUNES = {
    'rune-feu': r'(?:de |du )?feu|flamme', 'rune-protection': r'(?:de )?protection|bouclier', 'rune-equilibre': r'(?:d )?equilibre',
    'rune-lien': r'(?:de )?lien', 'rune-croissance': r'(?:de )?croissance', 'rune-voyage': r'(?:de |du )?voyage',
    'rune-eveil': r'(?:d )?eveil', 'rune-destin': r'(?:du )?destin', 'rune-glace': r'(?:de )?(?:glace|givre)',
    'rune-foudre': r'(?:de )?(?:foudre|tonnerre)', 'rune-memoire': r'(?:de )?memoire', 'rune-harmonie': r'(?:d )?harmonie',
}
SYMBOLES = [
    ('symbole-crane', r'tetes? de mort|cranes?|squelettes?'), ('symbole-eclair', r'eclairs?|foudre'),
    ('symbole-coeur', r'coeurs?'), ('symbole-epee', r'epees?|lames?|glaives?'), ('symbole-couronne', r'couronnes?'),
    ('symbole-plume', r'plumes?'), ('symbole-serpent', r'serpents?|vipere'), ('symbole-flocon', r'flocons?|neige'),
    ('symbole-papillon', r'papillons?'), ('symbole-chauve-souris', r'chauves? souris|vampires?'),
    ('symbole-toile', r'toiles? d araignee|araignees?|toiles?'), ('symbole-cle', r'cles?|clefs?'),
    ('symbole-fleur', r'fleurs?|roses? fleurie'), ('symbole-montagne', r'montagnes?|pics?'), ('symbole-vague', r'vagues?|ocean|mer'),
    ('symbole-dragon', r'(?:tetes? de )?dragons?'), ('symbole-princesse', r'princesses?|reines?'), ('symbole-soleil', r'soleils?'),
    ('symbole-lune', r'lunes?|croissants?'), ('symbole-etoile', r'etoiles?'), ('symbole-oeil', r'(?:oeil|yeux)(?: mystique)?'),
    ('symbole-boussole', r'rose des vents|boussoles?'), ('symbole-lotus', r'lotus'), ('symbole-cristal', r'cristal|cristaux'),
    ('symbole-infini', r'infini'), ('symbole-arbre', r'arbres?(?: de vie)?'), ('symbole-triquetra', r'triquetra|noeud celtique'),
    ('symbole-aile', r'ailes?'),
    ('symbole-flamme', r'flammes?|feux?'), ('symbole-goutte', r'gouttes?(?: d eau)?|larmes?'), ('symbole-spirale', r'spirales?|tourbillons?'),
    ('symbole-feuille', r'feuilles?'), ('symbole-mercure', r'mercure'),
    ('symbole-alchimie', r'(?:symboles? )?alchimi\w*|triangles? alchimiques?'),
    ('symbole-hexagramme', r'hexagrammes?|etoiles? a six branches'), ('symbole-geometrique', r'(?:symboles? )?geometriques?|cercles?'),
    ('symbole-sceau', r'sceaux?|(?:symboles? )?mystiques?'),
]
NOMBRES = {'un': 1, 'une': 1, 'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5, 'six': 6, 'sept': 7, 'huit': 8}


def _nombre(m):
    return int(m) if m.isdigit() else NOMBRES.get(m, 1)


def _simple(texte):
    import unicodedata
    t = ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[’\'-]', ' ', t)


def analyser_gravures(phrase, rng=random):
    """Renvoie (type, ids, message) ou None."""
    t = re.sub(r'(\d)(?=[a-z])', r'\1 ', _simple(phrase))
    if not re.search(r'\b(?:runes?|symboles?|motifs?|grav\w*|inscriptions?|dessins?)\b', t):
        return None
    if re.search(r'\bpr[e]nom\b|\bsans (?:gravure|runes?|symboles?)\b|\bcouleurs?\b|\b(?:pas|plus|enleve\w*|retire\w*|supprime\w*)\b', t):
        return None
    from couleurs import VARIANTES
    couleur_citee = any(re.search(r'\b' + re.escape(v) + r'\b', t) for vs in VARIANTES.values() for v in vs)
    elements = []  # (position, id)
    occupe = []
    # Runes nommées : « une rune de feu », « rune de protection ».
    for m in re.finditer(r'\brunes?\s+(?:magiques?\s+)?(' + '|'.join(f'(?:{v})' for v in RUNES.values()) + r')\b', t):
        for rid, motif in RUNES.items():
            if re.fullmatch(motif, m[1]):
                elements.append((m.start(), rid)); occupe.append(m.span()); break
    # Symboles nommés.
    for sid, motif in SYMBOLES:
        for m in re.finditer(r'\b(?:' + motif + r')\b', t):
            if any(a < m.end() and m.start() < b for a, b in occupe):
                continue
            elements.append((m.start(), sid)); occupe.append(m.span())
    # Runes sans précision : « une rune magique », « deux runes ».
    total = re.search(r'\b(\d+|deux|trois|quatre|cinq|six|sept|huit)\s+(symboles?|runes?|motifs?)\b', t)
    # « 3 symboles, une tête de mort… » ou « 3 runes : … » annonce le total de la liste qui suit.
    annonce = bool(total and re.match(r'\s*(?:[:,(]|avec|dont|soit)', t[total.end():]))
    for m in re.finditer(r'\b(?:(\d+|un|une|deux|trois|quatre|cinq)\s+)?runes?\b(?:\s+magiques?)?', t):
        if any(a < m.end() and m.start() < b for a, b in occupe):
            continue
        if annonce and total and m.start() == total.start():
            continue
        if total and not annonce and m.start() == total.start() and not total[2].startswith('rune'):
            continue
        elements.append((m.start(), ('rune-libre', _nombre(m[1]) if m[1] else 1)))
    if total and not annonce and not total[2].startswith('rune'):
        annonce = True  # « 4 symboles » : nombre total de symboles.
    elements.sort(key=lambda e: e[0])
    # Runes et symboles ne se mélangent pas sur une même inscription.
    nombre_famille = r'\b(?:\d+|une?|deux|trois|quatre|cinq|six|sept|huit|des|quelques)\s+'
    veut_runes = any(isinstance(e, tuple) or e.startswith('rune') for _, e in elements) or (total and total[2].startswith('rune'))
    veut_symboles = any(not isinstance(e, tuple) and e.startswith('symbole') for _, e in elements) or bool(re.search(nombre_famille + r'symboles?\b', t))
    if veut_runes and veut_symboles:
        return 'refus', [], ('Ce n’est pas possible de cumuler des runes et des symboles sur une même inscription. '
                             'Choisis seulement des runes ou seulement des symboles (5 au maximum).')
    # Un même motif ne peut pas être gravé plusieurs fois.
    nommes_vus = [e for _, e in elements if not isinstance(e, tuple)]
    plusieurs = r'\b(?:[2-9]|deux|trois|quatre|cinq|six|sept|huit|plusieurs)\s+'
    double = len(nommes_vus) != len(set(nommes_vus)) or re.search(r'\bmemes?\s+(?:symboles?|runes?|motifs?)\b|\b(?:[2-9]|deux|trois|quatre|cinq|plusieurs)\s+fois\b', t)
    if not double:
        for sid, motif in SYMBOLES:
            if re.search(plusieurs + r'(?:' + motif + r')\b', t):
                double = True; break
    if not double and re.search(plusieurs + r'runes?\s+(?:magiques?\s+)?(?:' + '|'.join(f'(?:{v})' for v in RUNES.values()) + r')\b', t):
        double = True
    if double:
        return 'refus', [], ('Ce n’est pas possible de graver deux fois (ou plus) le même motif. '
                             'Chaque symbole ou rune ne peut apparaître qu’une seule fois sur l’inscription.')
    ids = []
    restantes = [r for r in RUNES if r not in [e[1] for e in elements]]
    rng.shuffle(restantes)
    for _, e in elements:
        if isinstance(e, tuple):
            n = e[1]
            for _ in range(n):
                if restantes:
                    ids.append(restantes.pop())
        elif e not in ids:
            ids.append(e)
    if not ids and not total:
        return None
    nommes = [i for _, i in elements if not isinstance(i, tuple)]
    # « des runes » sans nombre ni nom : le catalogue s’ouvre, rien n’est tiré au hasard.
    if not total and not nommes and not re.search(r'\b(?:une?|1)\s+(?:rune|symbole)', t):
        return None
    # « mets mon rune en rouge » : demande de couleur, pas de composition.
    if couleur_citee and not nommes and not total:
        return None
    voulu = _nombre(total[1]) if total and annonce else len(ids)
    famille = 'runes' if total and total[2].startswith('rune') else 'symboles'
    if total and annonce and len(ids) < voulu:
        reserve = [r for r in (list(RUNES) if famille == 'runes' else [s for s, _ in SYMBOLES]) if r not in ids]
        rng.shuffle(reserve)
        ids += reserve[:voulu - len(ids)]
    trop = max(voulu, len(ids)) > 5
    ids = ids[:5]
    type_gravure = 'runes' if all(i.startswith('rune') for i in ids) else 'symboles'
    message = f'{len(ids)} motif{"s" if len(ids) > 1 else ""} gravé{"s" if len(ids) > 1 else ""} sur le manche, dans l’ordre demandé.'
    if trop:
        message += ' L’inscription est limitée à 5 motifs.'
    return type_gravure, ids, message
