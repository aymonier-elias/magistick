"""Couche « actions de configuration » au-dessus de l’analyse par règles.

1. ``traduire`` : formulations anglaises et familières ramenées au vocabulaire français.
2. ``decouper_actions`` : une phrase à plusieurs ordres (« mets…, enlève… et ajoute… »)
   est découpée en actions traitées l’une après l’autre, chacune partant du
   résultat de la précédente.
3. ``appliquer_univers`` : univers créatifs (amour, maudit, ancestral, céleste…).
4. ``embellir_puissance`` : un sceptre puissant reçoit aussi des finitions travaillées.
5. ``corriger_coherence`` : une forme de pierre ne change pas l’univers, un cœur
   « au bout des charmes » ne remplace pas la pierre, « pas de phénix »…
6. ``lister_actions`` : différence avant/après exprimée en actions
   (ajouter / modifier / supprimer, par partie du sceptre).

Tout reste local et déterministe : aucune IA externe n’est appelée.
"""
import re
import unicodedata

# --------------------------------------------------------------------------
# 1. Traduction légère
# --------------------------------------------------------------------------
ANGLAIS = [
    (r'\bvery powerful\b|\bsuper powerful\b|\bextremely powerful\b|\boverpowered\b', 'très puissant'),
    (r'\bpowerful\b', 'puissant'), (r'\bdark magic\b|\bblack magic\b', 'magie noire'),
    (r'\blove\b|\bromance\b|\bromantic\b|\bvalentine\b', 'amour'),
    (r'\bfire\b|\bflame\b', 'feu'), (r'\bwater\b', 'eau'), (r'\bice\b|\bfrozen\b', 'glace'), (r'\bfrost\b', 'givre'),
    (r'\bocean\b|\bsea\b', 'océan'), (r'\bforest\b', 'forêt'), (r'\bcelestial\b', 'céleste'), (r'\bcursed\b', 'maudit'),
    (r'\bancient\b|\bancestral\b', 'ancestral'), (r'\broyal\b', 'royal'), (r'\bhealing\b', 'soin'),
    (r'\bstaff\b|\bscepter\b|\bsceptre\b|\bwand\b', 'sceptre'), (r'\bstone\b|\bgem\b', 'pierre'),
    (r'\bshort\b|\bsmall\b|\btiny\b', 'petit'), (r'\bmedium\b|\bnormal size\b', 'moyen'),
    (r'\btall\b|\bbig\b|\blong\b', 'grand'), (r'\bheart\b', 'coeur'), (r'\bstar\b', 'étoile'), (r'\bmoon\b', 'lune'),
    (r'\bred\b', 'rouge'), (r'\bpink\b', 'rose'), (r'\bblue\b', 'bleu'), (r'\bgreen\b', 'vert'), (r'\bpurple\b', 'violet'),
    (r'\bblack\b', 'noir'), (r'\bwhite\b', 'blanc'), (r'\bgold\b|\bgolden\b', 'doré'), (r'\bsilver\b', 'argenté'),
    (r'\bwithout\b|\bno\b', 'sans'), (r'\bremove\b', 'enlève'), (r'\badd\b', 'ajoute'),
]
FAMILIER = [
    (r'\bstp\b|\bsvp\b|\bsteuplait\b|\bs il te plait\b', ''), (r'\bchui\b', 'je suis'), (r'\bjveux\b|\bjvoudrais\b', 'je veux'),
    (r'\bmet moi\b|\bmets moi\b|\bfous moi\b|\bfou moi\b', 'mets'), (r'\bvire\b', 'enlève'),
    (r'\bun truc\b|\bun machin\b', 'un'), (r'\bgrave\b(?= (?:puissant|beau|sombre))', 'très'),
    (r'\bsceptr\b|\bseptre\b|\bspectre\b|\bsceptere\b', 'sceptre'), (r'\bbatton\b|\bbaton\b', 'bâton'),
    (r'\bpuisant\b|\bpuissan\b', 'puissant'), (r'\bpaillete\b|\bpaillette\b(?!s)', 'paillettes'),
]


def _simple(texte):
    t = ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r"[’'\-]", ' ', t)


def traduire(phrase):
    t = str(phrase)
    for motif, remplacement in ANGLAIS + FAMILIER:
        t = re.sub(motif, remplacement, t, flags=re.IGNORECASE)
    # « love staff » → « amour sceptre » → « sceptre d’amour »
    t = re.sub(r'\b(amour|feu|eau|glace|givre|maudit|ancestral|céleste|royal|soin)\s+sceptre\b', r'sceptre \1', t, flags=re.IGNORECASE)
    t = re.sub(r'\bsceptre (amour|feu|eau|glace|givre|soin)\b', lambda m: 'sceptre ' + ('d’' if m[1][0] in 'aeiou' else 'de ') + m[1], t, flags=re.IGNORECASE)
    t = re.sub(r'\b(petit|moyen|grand)\s+sceptre\b', r'\1 bâton', t, flags=re.IGNORECASE)
    return re.sub(r'\s{2,}', ' ', t).strip()


# --------------------------------------------------------------------------
# 2. Découpage en actions
# --------------------------------------------------------------------------
VERBES = (r'mets?|mettre|enleve\w*|retire\w*|supprime\w*|ajoute\w*|rajoute\w*|change\w*|remplace\w*|fais|rends?|donne\w*|'
          r'garde\w*|passe\w*|colore\w*|peins?|ote\w*|grave\w*|agrandi\w*|raccourci\w*|allonge\w*|epaissi\w*|affine\w*|'
          r'transforme\w*|je veux|je voudrais|j aimerais|puis')


def decouper_actions(phrase):
    """Liste des actions (texte d’origine) si la phrase contient plusieurs ordres."""
    morceaux = [m.strip() for m in re.split(r'\s*[;,]\s*|\s+(?:et|puis|ensuite)\s+(?=(?:' + VERBES + r')\b)', phrase, flags=re.IGNORECASE) if m and m.strip()]
    if len(morceaux) < 2:
        return [phrase]
    ordres = [m for m in morceaux if re.match(r'(?:' + VERBES + r')\b', _simple(m))]
    # Il faut au moins deux ordres explicites, sinon c’est une seule description (« bleu, doré et fin »).
    if len(ordres) < 2 or not re.match(r'(?:' + VERBES + r')\b', _simple(morceaux[0])):
        return [phrase]
    actions = []
    for m in morceaux:
        if actions and not re.match(r'(?:' + VERBES + r')\b', _simple(m)):
            actions[-1] += ', ' + m
        else:
            actions.append(m)
    return actions


# --------------------------------------------------------------------------
# 3. Univers créatifs
# --------------------------------------------------------------------------
def _pierre(forme, hauteur=12.0, largeur=10.0, profondeur=6.0):
    return {'forme': forme, 'hauteur': hauteur, 'largeur': largeur, 'profondeur': profondeur, 'facettes': 12, 'torsion': 0.0, 'pointes': 5}


UNIVERS = {
    'amour': {
        'mots': r'amour|amoureu\w*|romanti\w*|romance|passion\w*|saint valentin|coup de foudre|tendresse|love',
        'attributs': {
            'forme_cristal': 'personnalisee', 'pierre_personnalisee': _pierre('coeur', 12.0, 12.0, 6.0),
            'couleur': {'nom': 'rouge passion', 'hex': '#d3122f', 'hex2': '#ff5a7a', 'mode': 'degrade'}, 'couleurs_pierres': [],
            'couleur_manche': {'nom': 'rouge', 'hex': '#b5121b'}, 'motif_manche': {'type': 'ronds', 'hex': '#ff8fc4'},
            'theme_magique': 'amour', 'effet_element': {'theme': 'amour', 'cible': 'manche'},
        },
        'message': 'Sceptre de l’amour : une pierre en forme de cœur rouge, un bâton rouge semé de pois roses et une pluie de petits cœurs.',
    },
    'maudit': {
        'mots': r'maudits?|malediction|malefique|damne\w*|hante\w*|ensorcele\w*',
        'attributs': {
            'couleur': {'nom': 'vert maudit', 'hex': '#5f8f2e', 'hex2': '#0b0f08', 'mode': 'degrade'}, 'couleurs_pierres': [],
            'couleur_manche': {'nom': 'bois calciné', 'hex': '#1a1414', 'hex2': '#3b2a2a', 'mode': 'degrade'},
            'theme_magique': 'necromancie', 'effet_element': {'theme': 'necromancie', 'cible': 'manche'},
        },
        'ornement': 'ossements',
        'message': 'Sceptre maudit : une pierre vert poison qui s’enfonce dans le noir, un bois calciné et des ossements qui s’enroulent autour du manche.',
    },
    'ancestral': {
        'mots': r'ancestra\w*|antique|millenaire|legendaire|druid\w*|celte|runique',
        'attributs': {
            'couleur': {'nom': 'ambre ancien', 'hex': '#d08a2c', 'hex2': '#5a3210', 'mode': 'degrade'}, 'couleurs_pierres': [],
            'couleur_manche': {'nom': 'bois ancien', 'hex': '#4a3020', 'hex2': '#7a5636', 'mode': 'degrade'},
            'theme_magique': 'ancestral', 'type_gravure': 'runes', 'motifs_gravure': ['rune-memoire', 'rune-protection', 'rune-feu'], 'prenom_gravure': '',
        },
        'ornement': 'runes',
        'message': 'Sceptre ancestral : une pierre d’ambre, un bois patiné et des runes anciennes gravées le long du manche.',
    },
    'celeste': {
        'mots': r'celestes?|cosmi\w*|galax\w*|astral\w*|constellation\w*|etoile\w* filante',
        # Les couleurs viennent de la palette « céleste » existante (rose, or et pêche d’aube).
        'attributs': {'finition_manche': 'paillettes', 'theme_magique': 'magie', 'effet_element': {'theme': 'magie', 'cible': 'manche'}},
        'ornement': 'etoiles',
        'message': 'Sceptre céleste : des teintes d’aube rose, or et pêche, un manche pailleté comme un ciel étoilé et des étoiles en ornement.',
    },
}


def univers_demande(t):
    for nom, u in UNIVERS.items():
        if re.search(r'\b(?:sceptre|baton|magie|univers|theme|style|ambiance)\b[^,;.!]*?\b(?:' + u['mots'] + r')\b', t) \
                or re.search(r'\b(?:' + u['mots'] + r')\b[^,;.!]*?\b(?:sceptre|baton)\b', t) \
                or re.fullmatch(r'\s*(?:' + u['mots'] + r')\s*[.!]?\s*', t):
            if re.search(r'\b(?:pas|sans|ni)\b[^,;.!]*\b(?:' + u['mots'] + r')\b', t):
                continue
            return nom
    return None


def appliquer_univers(phrase, resultat, precedent=None):
    if resultat.get('refus') or resultat.get('recommencer'):
        return resultat
    t = _simple(phrase)
    nom = univers_demande(t)
    if not nom:
        return resultat
    u = UNIVERS[nom]
    a = resultat.setdefault('attributs', {})
    if not re.search(r'puissan', t):
        a.pop('puissance', None)
    avant = (precedent or {}).get('attributs') or {}
    couleur_explicite = re.search(r'\b(?:rouge|rose|bleue?|verte?|violette?|noire?|blanche?|jaune|orange|doree?|argentee?)\b', t)
    for cle, valeur in u['attributs'].items():
        # Une couleur dite dans la phrase garde la priorité.
        if couleur_explicite and cle in ('couleur', 'couleur_manche') and a.get(cle) != avant.get(cle):
            continue
        a[cle] = dict(valeur) if isinstance(valeur, dict) else list(valeur) if isinstance(valeur, list) else valeur
    style = u.get('ornement')
    if style and a.get('type_ornement') in (None, 'aucun') and not re.search(r'\bsans\s+ornements?\b', t):
        a.update(type_ornement='personnalise', ornement_personnalise={'style': style, 'tours': 4, 'brins': 2, 'epaisseur': 2.2, 'densite': 10, 'pendentifs': 0})
    resultat['compris'] = True
    resultat['automatique'] = True
    resultat['message'] = u['message']
    resultat.pop('creation_cible', None)
    return resultat


# --------------------------------------------------------------------------
# 4. Puissance : un sceptre puissant est aussi un bel objet
# --------------------------------------------------------------------------
def embellir_puissance(phrase, resultat, precedent=None):
    a = resultat.get('attributs') or {}
    niveau = a.get('puissance') or 0
    avant = (precedent or {}).get('attributs') or {}
    if not niveau or (avant.get('puissance') or 0) >= niveau:
        return resultat
    t = _simple(phrase)
    ajouts = []
    if a.get('type_deco_diamant') in (None, 'aucun') and not re.search(r'monture|griffe|serti', t):
        a.update(type_deco_diamant='couronne', materiau_deco_diamant='metal', couleur_deco_diamant=a.get('couleur_deco_diamant') or {'nom': 'or', 'hex': '#d4af37'})
        ajouts.append('une monture en couronne')
    if a.get('type_ornement') in (None, 'aucun') and not re.search(r'ornement|pique|spirale|anneau', t):
        a.update(type_ornement='personnalise', ornement_personnalise={'style': 'anneaux', 'tours': 4, 'brins': 2, 'epaisseur': 1.8 if niveau == 1 else 2.4, 'densite': 7 if niveau == 1 else 11, 'pendentifs': 0})
        ajouts.append('des anneaux ciselés')
    if not a.get('finition_manche'):
        a['finition_manche'] = 'poli'
    a['lueur'] = max(float(a.get('lueur') or 0), .75 if niveau == 1 else 1.0)
    if ajouts:
        resultat['message'] = (resultat.get('message', '') + ' Pour qu’il soit aussi beau que puissant : ' + ' et '.join(ajouts) + '.').strip()
    return resultat


# --------------------------------------------------------------------------
# 5. Cohérence
# --------------------------------------------------------------------------
FORMES_PIERRE = r'etoiles?|coeurs?|spheres?|boules?|lunes?|croissants?|soleils?|flocons?|flammes?'
MOTS_UNIVERS = r'sceptre (?:de|d|du)|magie|univers|theme|ambiance|style'


def corriger_coherence(phrase, resultat, precedent=None):
    a = resultat.get('attributs')
    if a is None or resultat.get('refus') or resultat.get('recommencer'):
        return resultat
    avant = (precedent or {}).get('attributs') or {}
    t = _simple(phrase)
    forme_changee = (a.get('pierre_personnalisee') or {}).get('forme') != (avant.get('pierre_personnalisee') or {}).get('forme') and a.get('forme_cristal') == 'personnalisee'
    charmes = re.search(r'\b(?:charmes?|pendentifs?|breloques?|pampilles?)\b', t)
    pierre_nommee = re.search(r'\b(?:pierres?|pierrres?|gemmes?|cristal|cristaux|diamants?|artefacts?|saphirs?|rubis|emeraudes?|amethystes?|opales?|quartz|topazes?|onyx)\b', t)
    # Un cœur ou une étoile « au bout des charmes » décrit le charme, pas la pierre.
    if forme_changee and charmes and not pierre_nommee:
        for cle in ('forme_cristal', 'pierre_personnalisee', 'reglages_pierre'):
            if cle in avant:
                a[cle] = avant[cle]
            else:
                a.pop(cle, None)
        forme = re.search(r'\b(coeur|etoile|lune|losange|rectangle|ronds?|boule|goutte|flocon|fleur|flamme|crane|papillon|diamant)s?\b', t)
        if forme:
            nom = {'ronds': 'sphere', 'rond': 'sphere', 'boule': 'sphere', 'goutte': 'poire'}.get(forme[1], forme[1])
            for cle in ('ornement_personnalise', 'monture_personnalisee'):
                if (a.get(cle) or {}).get('pendentifs'):
                    a[cle] = {**a[cle], 'forme_charme': nom}
            resultat['message'] = f'Les charmes suspendus se terminent par {"un cœur" if nom == "coeur" else "une forme " + nom}.'
        forme_changee = False
    # Une forme de pierre ne change que si la phrase parle de la pierre (ou d’une forme de pierre).
    cible_pierre = (precedent or {}).get('cible_description') == 'pierre' or bool(resultat.get('portee_hasard')) or bool((precedent or {}).get('etape_question'))
    if (a.get('forme_cristal') != avant.get('forme_cristal') or forme_changee) and avant.get('forme_cristal') is not None \
            and not (pierre_nommee or cible_pierre or re.search(r'\b(?:' + FORMES_PIERRE + r'|diamant|ovale|allonge\w*|prisme|brut|poire|goutte|coussin|cerf|phenix|phoenix|forme)\b', t)
                     or re.search(r'\b(?:' + MOTS_UNIVERS + r')\b', t) or a.get('theme_magique') != avant.get('theme_magique')):
        for cle in ('forme_cristal', 'pierre_personnalisee'):
            if cle in avant:
                a[cle] = avant[cle]
            else:
                a.pop(cle, None)
        forme_changee = False
    # Choisir une forme de pierre (étoile, lune, sphère…) ne change pas l’univers du sceptre.
    if forme_changee and re.search(r'\b(?:' + FORMES_PIERRE + r')\b', t) and not re.search(r'\b(?:' + MOTS_UNIVERS + r')\b', t):
        theme_ajoute = a.get('theme_magique') if a.get('theme_magique') != avant.get('theme_magique') else None
        for cle in ('theme_magique', 'effet_element', 'couleur_manche', 'type_ornement', 'ornement_personnalise'):
            # Seules les valeurs déduites du faux thème sont annulées (pas « un bâton jaune »).
            if cle == 'couleur_manche' and (a.get(cle) or {}).get('nom') != theme_ajoute:
                continue
            if cle in ('type_ornement', 'ornement_personnalise') and not theme_ajoute:
                continue
            if a.get(cle) != avant.get(cle):
                if cle in avant:
                    a[cle] = avant[cle]
                else:
                    a.pop(cle, None)
        if 'ornements suivent' in resultat.get('message', '') or not resultat.get('message'):
            nom = (a.get('pierre_personnalisee') or {}).get('forme', 'nouvelle')
            resultat['message'] = f'La pierre prend la forme {"d’une " + {"etoile": "étoile", "sphere": "sphère", "lune": "lune"}.get(nom, nom) if nom in ("etoile", "sphere", "lune") else "d’un " + {"coeur": "cœur"}.get(nom, nom)}. Tu peux encore changer sa taille, sa couleur ou sa matière.'
    if charmes and not pierre_nommee and 'pierre est generee' in _simple(resultat.get('message', '')):
        forme = next(((a.get(c) or {}).get('forme_charme') for c in ('ornement_personnalise', 'monture_personnalisee') if (a.get(c) or {}).get('pendentifs')), None)
        nombre = next(((a.get(c) or {}).get('pendentifs') for c in ('ornement_personnalise', 'monture_personnalisee') if (a.get(c) or {}).get('pendentifs')), 0)
        if nombre:
            resultat['message'] = f'{nombre} charme{"s" if nombre > 1 else ""} suspendu{"s" if nombre > 1 else ""}' + (f', terminé{"s" if nombre > 1 else ""} par {"un cœur" if forme == "coeur" else "une forme " + forme}.' if forme else '.')
    # « pas de phénix », « sans cerf »
    if re.search(r'\b(?:pas|sans|plus|aucun|enleve\w*|retire\w*)\b[^,;.!]*\b(?:phenix|phoenix)\b', t) and a.get('forme_cristal') == 'phenix':
        a['forme_cristal'] = avant.get('forme_cristal') if avant.get('forme_cristal') not in (None, 'phenix') else 'diamant'
        resultat['message'] = 'Pas de phénix : la pierre reste une gemme taillée.'
    nettoyer_ancien_univers(a, avant)
    if re.search(r'\b(?:pas|sans|plus|aucun|enleve\w*|retire\w*)\b[^,;.!]*\bcerf\b', t) and a.get('forme_cristal') == 'cerf_lunaire':
        a['forme_cristal'] = avant.get('forme_cristal') if avant.get('forme_cristal') not in (None, 'cerf_lunaire') else 'diamant'
    return resultat


THEME_UNIVERS = {'amour': 'amour', 'necromancie': 'maudit', 'ancestral': 'ancestral'}


def nettoyer_ancien_univers(a, avant):
    """En passant d’un univers créatif à un autre, ses éléments par défaut restés intacts disparaissent
    (ex. les pois roses et le cœur de l’amour quand on demande ensuite la magie noire)."""
    ancien = THEME_UNIVERS.get(avant.get('theme_magique'))
    if not ancien or a.get('theme_magique') == avant.get('theme_magique'):
        return
    u = UNIVERS[ancien]
    for cle, valeur in u['attributs'].items():
        if cle in ('theme_magique', 'effet_element', 'couleur', 'couleur_manche', 'couleurs_pierres'):
            continue  # remplacés par le nouvel univers ou gardés s’il n’en donne pas
        if a.get(cle) == valeur and avant.get(cle) == valeur:
            if cle == 'forme_cristal':
                a['forme_cristal'] = 'diamant'
                a.pop('pierre_personnalisee', None)
            elif cle == 'pierre_personnalisee':
                continue
            else:
                a[cle] = [] if isinstance(valeur, list) else None
    style = u.get('ornement')
    if style and (a.get('ornement_personnalise') or {}).get('style') == style and (avant.get('ornement_personnalise') or {}).get('style') == style:
        a.update(type_ornement='aucun', ornement_personnalise=None)


# --------------------------------------------------------------------------
# 6. Actions
# --------------------------------------------------------------------------
PARTIES = [
    ('pierre', ('forme_cristal', 'pierre_personnalisee', 'couleur', 'couleurs_pierres', 'materiau_pierre', 'finition_pierre', 'nombre_pierres')),
    ('monture', ('type_deco_diamant', 'monture_personnalisee', 'couleur_deco_diamant', 'materiau_deco_diamant')),
    ('manche', ('couleur_manche', 'materiau', 'finition_manche', 'motif_manche', 'essence_bois', 'style_manche')),
    ('ornements', ('type_ornement', 'ornement_personnalise', 'couleur_ornements')),
    ('inscription', ('type_gravure', 'motifs_gravure', 'prenom_gravure', 'couleur_gravure')),
    ('embout', ('forme_embout', 'graine_embout', 'couleur_embout', 'materiau_embout')),
    ('proportions', ('taille_baton', 'longueur')),
    ('magie', ('theme_magique', 'effet_element', 'puissance')),
]
VIDES = (None, 'aucun', 'aucune', '', [], {})


def lister_actions(avant, apres):
    actions = []
    for partie, cles in PARTIES:
        for cle in cles:
            v0, v1 = (avant or {}).get(cle), (apres or {}).get(cle)
            if v0 == v1:
                continue
            action = 'supprimer' if v1 in VIDES else 'ajouter' if v0 in VIDES else 'modifier'
            actions.append({'action': action, 'partie': partie, 'cle': cle, 'valeur': v1})
    return actions
