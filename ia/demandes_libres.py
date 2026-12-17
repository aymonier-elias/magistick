"""Dernière passe : matières (« en verre », « en porcelaine ») et ambiance des couleurs
(« tout coloré », « très coloré », « pâle », « pastel », « plus foncé »).

Les autres analyseurs passent avant : ici, on complète seulement ce qu’ils n’ont pas compris.
"""
import random
import re

from cible_contexte import PARTIES, REFERENTS, _simple
from couleurs import COULEURS, VARIANTES

# --------------------------------------------------
# 1. MATIÈRES
# --------------------------------------------------
# mot reconnu : (matière 3D, nom affiché, couleur si la personne n’en donne pas, finition)
MATIERES = {
    r'verres?(?! d )|vitree?s?|vitrail|vitraux|pyrex': ('verre', 'verre', '#d6f1f7', None),
    r'transparente?s?|translucides?|invisibles?': ('verre', 'verre transparent', '#eaf6fa', None),
    r'plexi(?:glas+)?|plastiques?': ('verre', 'plastique', '#e6e9f2', 'mat'),
    r'resine|ambre': ('cristal', 'résine', '#e8a64a', None),
    r'cristal|cristallin[es]*': ('cristal', 'cristal', '#bcecff', None),
    r'porcelaine|ceramique|faience|email': ('pierre', 'porcelaine', '#f3eee6', None),
    r'marbre': ('pierre', 'marbre', '#e9e5e1', None),
    r'ossements?|os': ('pierre', 'os', '#e6dcc3', 'mat'),
    r'ivoire': ('pierre', 'ivoire', '#eee1bf', None),
    r'nacre|perles?': ('pierre', 'nacre', '#efe4ee', None),
    r'corail': ('pierre', 'corail', '#f2766b', 'mat'),
    r'granite?': ('pierre', 'granit', '#7d7b80', None),
    r'ardoise': ('pierre', 'ardoise', '#4a4f5a', 'mat'),
    r'argile|terre cuite': ('pierre', 'terre cuite', '#b5654a', 'mat'),
    r'platine': ('metal', 'platine', '#d9dbe0', None),
    r'etain|plomb': ('metal', 'étain', '#a9adb3', None),
    r'chromee?s?|chrome|inox|aluminium': ('metal', 'métal chromé', '#c9d0d6', None),
    r'acier|titane': ('metal', 'acier', '#9aa3ab', None),
    r'fer': ('metal', 'fer', '#6f747a', None),
}
# Ces mots ont un autre sens : il faut « en » devant (« en cristal », « en os »).
AVEC_EN = re.compile(r'os|ossements?|cristal|ivoire|perles?|nacre|ambre|email|corail')
NOMS_PARTIES = {'pierre': 'La pierre est', 'baton': 'Le manche est', 'ornement': 'Les ornements sont',
                'monture': 'La monture est', 'embout': 'L’embout est'}
FINITIONS = {'pierre': 'finition_pierre', 'baton': 'finition_manche', 'ornement': 'finition_ornements', 'monture': 'finition_deco_diamant'}

# Mots à ne pas « corriger » (« pale » devenait « opale », « verre » devenait « vert »).
MOTS_CONNUS = ('verre verres vitre vitree transparent transparente translucide plexiglas plastique resine ambre cristallin porcelaine '
               'ceramique faience marbre os ossements ivoire nacre corail granit ardoise argile platine etain plomb chrome inox '
               'aluminium acier titane fer pale pales pastel pastels colore coloree colores colorees vif vive vives flashy').split()

_PARTIE = re.compile(r'(?<!en )\b(?:' + '|'.join(f'(?P<{p}>{m})' for p, m in REFERENTS.items() if p != 'gravure') + r'|(?P<tout>sceptres?|spectres?|ensemble|partout))\b')
_NOMS_COULEURS = {v: nom for nom, variantes in VARIANTES.items() for v in variantes}
_COULEUR = re.compile(r'\b(' + '|'.join(sorted(_NOMS_COULEURS, key=len, reverse=True)) + r')\b')


def _partie_visee(t, position, contexte):
    """Pièce nommée juste avant (ou, à défaut, juste après) ; None si la demande vise tout le sceptre."""
    avant = [m for m in _PARTIE.finditer(t) if m.start() < position]
    noms = avant[-1:] or [m for m in _PARTIE.finditer(t) if m.start() > position][:1]
    if noms:
        partie = noms[0].lastgroup
        return None if partie == 'tout' else partie
    ouverte = contexte.get('cible_description')
    if ouverte in NOMS_PARTIES and not re.search(r'\btou(?:t|te|s|tes)\b', t):
        return ouverte
    return None


def _refusee(t, position):
    return re.search(r'\b(?:pas|sans|jamais|sauf|ni)\b[^,;.]{0,14}$', t[:position])


def appliquer_matieres(t, resultat, anciens, contexte):
    a = resultat['attributs']
    ajouts = []
    for motif, (matiere, nom, teinte, finition) in MATIERES.items():
        for m in re.finditer(r'\b(?P<en>(?:en|de|matiere)\s+)?(?P<mot>' + motif + r')\b', t):
            if _refusee(t, m.start()) or (AVEC_EN.fullmatch(m['mot']) and not (m['en'] or '').startswith(('en', 'matiere'))):
                continue
            partie = _partie_visee(t, m.start(), contexte)
            ornement_actif = a.get('type_ornement') not in (None, 'aucun')
            if partie == 'ornement' and not ornement_actif:
                continue
            partie = partie or 'baton'
            champs = PARTIES[partie]
            a[champs['materiau']] = matiere
            # « en cristal » parlait du manche : la pierre garde sa matière.
            if partie != 'pierre' and matiere == 'cristal' and not re.search(r'\b(?:pierres?|gemmes?)\b[^,;.]*\ben cristal', t):
                if 'materiau_pierre' in anciens:
                    a['materiau_pierre'] = anciens['materiau_pierre']
                else:
                    a.pop('materiau_pierre', None)
            champ = champs['couleur']
            suite = _COULEUR.match(t[m.end():].lstrip())
            if suite and m['mot'] not in _NOMS_COULEURS:
                couleur = _NOMS_COULEURS[suite[1]]
                # « un sceptre en verre bleu » : c’est le manche qui est bleu, pas la pierre.
                if partie == 'baton' and not re.search(r'\b(?:pierres?|gemmes?|diamants?|cristaux)\b', t) and a.get('couleur') != anciens.get('couleur'):
                    if 'couleur' in anciens:
                        a['couleur'] = anciens['couleur']
                    else:
                        a.pop('couleur', None)
                # « verre bleu clair » : la nuance déjà comprise est gardée.
                if a.get(champ) == anciens.get(champ) or couleur not in (a.get(champ) or {}).get('nom', ''):
                    a[champ] = {'nom': couleur, 'hex': COULEURS[couleur]}
            elif partie != 'pierre' and (champ not in a or (partie == 'baton' and (nom == 'ivoire' or a[champ].get('nom') == a.get('essence_bois')))):
                a[champ] = {'nom': nom, 'hex': teinte}
            if partie == 'baton':
                a.pop('essence_bois', None)
            if partie in FINITIONS and finition:
                a[FINITIONS[partie]] = finition
            if nom == 'ivoire' and partie != 'pierre' and (a.get('couleur') or {}).get('nom') == 'ivoire':
                a.pop('couleur')
            ajouts.append(f'{NOMS_PARTIES[partie]} en {nom}.')
    return ajouts


# --------------------------------------------------
# 2. COLORÉ, PÂLE, FONCÉ
# --------------------------------------------------
COLORE = re.compile(r'\b(?:(?P<force>tres|hyper|super|ultra|trop|bien|vraiment|plus)\s+)?(?:coloree?s?|flash(?:y|ie)s?)\b'
                    r'|\b(?:plein|beaucoup|plusieurs|pleins|haut)\s+(?:de\s+|en\s+)?couleurs?\b|\bcouleurs?\s+(?:tres\s+)?(?:vi(?:ve|f)s?|differentes?)\b')
PALE = re.compile(r'\b(?:pales?|pastels?|delavee?s?|moins\s+coloree?s?|plus\s+claire?s?|(?:couleurs?|teintes?|tons?)\s+(?:claire?s?|douce?s?|doux))\b')
FONCE = re.compile(r'\bplus\s+(?:foncee?s?|sombres?)\b')

# [manche (3 teintes), pierre (2 teintes), monture, ornements, embout]
PALETTES_VIVES = [
    (('#ff3b6b', '#ffb02e', '#23c9b8'), ('#7a3cff', '#ff4fc3'), '#ffd83d', '#2f8bff', '#35e06f'),
    (('#2f6bff', '#b23cff', '#ff4f9a'), ('#ffd02e', '#ff6a2b'), '#35e0c0', '#ffe14a', '#ff3b5c'),
    (('#12c48b', '#ffd83d', '#ff6a2b'), ('#ff2f8e', '#7a3cff'), '#3a9bff', '#ff4f6b', '#9b4dff'),
    (('#ff7a1a', '#ff2f8e', '#6b3cff'), ('#1fd0ff', '#35e06f'), '#ffd83d', '#19c9a8', '#2f6bff'),
]
PASTELS = [('rose pâle', '#ffd3e6'), ('bleu pâle', '#cfe4ff'), ('lavande pâle', '#e0d4ff'), ('vert d’eau pâle', '#cdf3e1'),
           ('pêche pâle', '#ffdfc9'), ('jaune pâle', '#fff3c2')]
PAR_DEFAUT = {'couleur': ('violet', '#8c5cff'), 'couleur_manche': ('marron', '#70452b'),
              'couleur_ornements': ('dore', '#d4af37'), 'couleur_deco_diamant': ('dore', '#d4af37'), 'couleur_embout': ('dore', '#d4af37')}
CHAMPS = list(PAR_DEFAUT)


def _melanger(hexa, vers, part):
    a, b = (tuple(int(x[i:i + 2], 16) for i in (1, 3, 5)) for x in (hexa, vers))
    return '#' + ''.join(f'{round(x + (y - x) * part):02x}' for x, y in zip(a, b))


def _nuancer(couleur, vers, part, suffixe):
    nom = re.sub(r'\s+(?:clair|foncé|pâle)$', '', couleur.get('nom', 'couleur')) + ' ' + suffixe
    if couleur.get('mode') == 'arcenciel':
        # L’arc-en-ciel vif n’a pas de version pâle en 3D : trois teintes douces le remplacent.
        couleur = {'hex': '#ff8a9a', 'hex2': '#ffe07a', 'hex3': '#8ab8ff', 'mode': 'tricolore'}
    return {**couleur, 'nom': nom, **{k: _melanger(couleur[k], vers, part) for k in ('hex', 'hex2', 'hex3') if couleur.get(k)}}


def _champs_vises(t, position, contexte):
    partie = _partie_visee(t, position, contexte)
    return [PARTIES[partie]['couleur']] if partie else CHAMPS


def appliquer_tons(t, resultat, anciens, contexte, rng=random):
    a = resultat['attributs']
    existe = bool(anciens)
    # « rose pâle », « bleu pastel » : la couleur nommée est éclaircie.
    nuances = [(_NOMS_COULEURS[m[1]], m) for m in re.finditer(_COULEUR.pattern + r'\s+(?:tres\s+|tout\s+)?(?:pales?|pastels?)\b', t)]
    if nuances:
        for nom, _ in nuances:
            for champ in CHAMPS + ['couleur_gravure', 'couleur_charmes']:
                c = a.get(champ)
                if c and c != anciens.get(champ) and not c.get('hex2') and c.get('nom', '').split(' ')[0] == nom:
                    a[champ] = {'nom': nom + ' pâle', 'hex': _melanger(COULEURS[nom], '#ffffff', .62)}
        return ['Les teintes sont pâles et douces.']

    m = PALE.search(t)
    if m and not _refusee(t, m.start()):
        choix = rng.sample(PASTELS, len(PASTELS))
        for i, champ in enumerate(_champs_vises(t, m.start(), contexte)):
            # « un sceptre bleu avec une pierre pâle » : le bleu demandé ailleurs ne bouge pas.
            if a.get(champ) and a[champ] != anciens.get(champ) and len(_champs_vises(t, m.start(), contexte)) > 1 and _COULEUR.search(t):
                continue
            if existe:
                nom, hexa = PAR_DEFAUT[champ]
                a[champ] = _nuancer(a.get(champ) or {'nom': nom, 'hex': hexa}, '#ffffff', .6, 'pâle')
            else:
                a[champ] = dict(zip(('nom', 'hex'), choix[i % len(choix)]))
        if a.get('couleurs_pierres'):
            a['couleurs_pierres'] = []
        return ['Les couleurs deviennent pâles et douces.' if existe else 'Des couleurs pâles et douces habillent le sceptre.']

    m = FONCE.search(t)
    if m and existe and not _refusee(t, m.start()):
        for champ in _champs_vises(t, m.start(), contexte):
            nom, hexa = PAR_DEFAUT[champ]
            a[champ] = _nuancer(a.get(champ) or {'nom': nom, 'hex': hexa}, '#000000', .38, 'foncé')
        return ['Les couleurs deviennent plus foncées.']

    m = COLORE.search(t)
    # « colore le manche en rouge » est un ordre avec une couleur précise : déjà compris plus haut.
    if m and not _refusee(t, m.start()) and not _COULEUR.search(t):
        manche, pierre, monture, ornements, embout = rng.choice(PALETTES_VIVES)
        vives = {
            'couleur_manche': {'nom': 'multicolore', 'hex': manche[0], 'hex2': manche[1], 'hex3': manche[2], 'mode': 'tricolore'},
            'couleur': {'nom': 'vive', 'hex': pierre[0], 'hex2': pierre[1], 'mode': 'degrade'},
            'couleur_deco_diamant': {'nom': 'vive', 'hex': monture},
            'couleur_ornements': {'nom': 'vive', 'hex': ornements},
            'couleur_embout': {'nom': 'vive', 'hex': embout},
        }
        if m['force']:
            vives['couleur_manche'] = {'nom': 'arc-en-ciel', 'hex': '#ff3030', 'hex2': '#873dff', 'mode': 'arcenciel'}
        champs = _champs_vises(t, m.start(), contexte)
        for champ in champs:
            a[champ] = vives[champ]
        if 'couleur' in champs:
            a['couleurs_pierres'] = []
        if len(champs) == 1:
            return ['Des couleurs vives, comme demandé.']
        return ['Ton sceptre est ' + ('très coloré' if m['force'] else 'tout coloré') + ' : chaque partie a sa propre couleur vive.']
    return []


# --------------------------------------------------
# 3. SCEPTRE ROYAL : prestigieux, en rose et blanc, avec une couronne en or
# --------------------------------------------------
ROYAL = re.compile(r"\b(?:royale?s?|royaux|royaute|(?:de|du|d une?|la|le)\s+(?:roi|reine|princesse|prince))\b")
ROYAL_AUTRE_SENS = re.compile(r'\b(?:bleu|griffes?|soleil|colonne|couronne|embout|monture)\s+royale?s?\b')
OR = {'nom': 'or', 'hex': '#d4af37'}


def appliquer_royal(t, resultat, anciens, contexte):
    a = resultat['attributs']
    m = ROYAL.search(t)
    if not m or ROYAL_AUTRE_SENS.search(t) or _refusee(t, m.start()) or _partie_visee(t, m.start(), contexte) not in (None, 'baton'):
        return []
    dites = {_NOMS_COULEURS[x[1]] for x in _COULEUR.finditer(t)}

    def choisir(champ, couleur):
        # Une couleur dite dans la phrase (« un sceptre royal bleu ») garde la priorité.
        if not (a.get(champ) != anciens.get(champ) and any(n in (a.get(champ) or {}).get('nom', '') for n in dites)):
            a[champ] = couleur

    choisir('couleur', {'nom': 'rose royal', 'hex': '#ff5fa8', 'hex2': '#ffd9ea', 'mode': 'degrade'})
    choisir('couleur_manche', {'nom': 'blanc rosé', 'hex': '#ffb3d3', 'hex2': '#ffe6f0', 'mode': 'degrade'})
    if 'couleur_manche' in a and dites and 'couleur' in a and a['couleur'] != anciens.get('couleur') and 'nom' in a['couleur'] \
            and any(n in a['couleur']['nom'] for n in dites) and not re.search(r'\b(?:pierres?|gemmes?|diamants?)\b', t):
        a['couleur_manche'] = dict(a['couleur'])
    if a.get('forme_cristal') == anciens.get('forme_cristal'):
        a['forme_cristal'] = 'briolette'
    a.update(theme_magique='royal', effet_element=None, style_manche='imperial', sculpture_baton=False, courbure_manche=0,
             finition_manche='poli', couleurs_pierres=[], type_deco_diamant='couronne', materiau_deco_diamant='metal',
             couleur_deco_diamant=dict(OR), finition_deco_diamant='poli', monture_personnalisee=None, reglages_monture={'hauteur': 92, 'ecartement': 128, 'epaisseur': 3},
             forme_embout='couronne', couleur_embout=dict(OR), couleur_ornements=dict(OR))
    if not re.search(r'\bbois\b', t) and not a.get('essence_bois') and a.get('materiau', 'bois') == 'bois':
        a['materiau'] = 'pierre'  # poli et lisse, sans veines de bois
    a.pop('essence_bois', None)
    resultat['compris'] = False  # remplace l’ancien message du style royal
    resultat.pop('creation_cible', None)
    resultat['automatique'] = True
    return ['Sceptre royal : un manche clair et précieux, une pierre rose et une monture en couronne dorée.'
            if not dites else 'Sceptre royal : un manche précieux et une monture en couronne dorée, dans les couleurs demandées.']


# --------------------------------------------------
# 4. APPLICATION
# --------------------------------------------------
def appliquer_demandes_libres(phrase, resultat, contexte=None):
    if any(resultat.get(k) for k in ('refus', 'recommencer', 'navigation', 'conseils', 'preferences_modifiees', 'dialogue', 'apprentissage_vocabulaire')) or 'attributs' not in resultat:
        return resultat
    contexte = contexte or {}
    anciens = contexte.get('attributs') or {}
    t = re.sub(r'\s+', ' ', _simple(phrase).replace('-', ' '))
    ajouts = list(dict.fromkeys(appliquer_royal(t, resultat, anciens, contexte) + appliquer_matieres(t, resultat, anciens, contexte) + appliquer_tons(t, resultat, anciens, contexte)))
    if not ajouts:
        return resultat
    message = resultat.get('message', '') if resultat.get('compris') else ''
    if message.startswith('Voici ton sceptre en '):
        message = 'Voici ton sceptre.'
    from actions_config import lister_actions
    resultat.update(compris=True, message=(message + ' ' + ' '.join(ajouts)).strip(), corrections=resultat.get('corrections', []),
                    actions=lister_actions(anciens, resultat['attributs']))
    return resultat
