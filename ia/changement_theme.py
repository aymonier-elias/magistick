"""Quand on demande un nouveau sceptre d’un autre élément, les couleurs héritées
de l’ancien thème (ex. le manche vert d’un sceptre de soin) sont remplacées."""
import re
import unicodedata

THEMES = {
    'feu': r'feu|flammes?|braises?|incendie|ardent',
    'eau': r'eau|aquatique|ocean|mer|vagues?',
    'glace': r'glace|glaciale?s?|givre|neige|hiver|gel',
    'soin': r'soins?|sante|guerison',
    'nature': r'nature|foret|vegetale?',
}
PALETTES = {
    'feu': {'couleur': {'nom': 'feu', 'hex': '#e94c28', 'hex2': '#ffbd49', 'mode': 'degrade'},
            'couleur_manche': {'nom': 'bois de braise', 'hex': '#2b0f0a', 'hex2': '#9c2a12', 'mode': 'degrade'}},
    'eau': {'couleur': {'nom': 'bleu aquatique', 'hex': '#168ed6', 'hex2': '#84eafa', 'mode': 'degrade'},
            'couleur_manche': {'nom': 'bleu abyssal', 'hex': '#0b2a4a', 'hex2': '#1d6fa8', 'mode': 'degrade'}},
    'glace': {'couleur': {'nom': 'bleu glacial', 'hex': '#91dafa', 'hex2': '#e4f8ff', 'mode': 'degrade'},
              'couleur_manche': {'nom': 'givre', 'hex': '#d6f1ff', 'hex2': '#7fb8d8', 'mode': 'degrade'}},
    'nature': {'couleur': {'nom': 'vert nature', 'hex': '#45b879', 'hex2': '#c5d484', 'mode': 'degrade'},
               'couleur_manche': {'nom': 'bois de mousse', 'hex': '#4a3a22', 'hex2': '#5f7d3a', 'mode': 'degrade'}},
}
EMBLEMES = ('cerf_lunaire', 'phenix', 'coeur_taille')
NOMS = {'feu': 'du feu', 'eau': 'de l’eau', 'glace': 'de la glace', 'nature': 'de la nature', 'soin': 'du soin'}


def _simple(texte):
    return ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn')


def theme_demande(texte):
    """Thème d’élément demandé pour le sceptre entier, ou None."""
    t = _simple(texte)
    for theme, mots in THEMES.items():
        if re.search(r"\b(?:sceptre|spectre|baton|magie)\b[^,;.!]*?\b(?:de |du |d |d'|d’|en |a )?(?:la |l'|l’)?(?:" + mots + r")\b", t):
            if re.search(r"\b(?:pas|sans|ni)\b[^,;.!]*\b(?:" + mots + r")\b", t):
                continue
            return theme
    return None


def appliquer_changement_theme(phrase, resultat, precedent=None):
    if resultat.get('refus') or resultat.get('recommencer'):
        return resultat
    theme = theme_demande(phrase)
    if not theme:
        return resultat
    a = resultat.setdefault('attributs', {})
    avant = (precedent or {}).get('attributs') or {}
    ancien = avant.get('theme_magique') or (avant.get('effet_element') or {}).get('theme')
    if ancien == theme:
        return resultat
    # Un nouvel univers sans mot de puissance repart sans orage.
    if not re.search(r'puissan|surpuissan|magie noire', _simple(phrase)):
        a.pop('puissance', None)
    palette = PALETTES.get(theme, {})
    change = False
    for cle, valeur in palette.items():
        # Une couleur donnée dans la phrase (donc différente de l’ancienne) reste prioritaire.
        if a.get(cle) == avant.get(cle) or a.get(cle) is None:
            a[cle] = dict(valeur)
            if cle == 'couleur':
                a['couleurs_pierres'] = []
            change = True
    # Une pierre emblème de l’ancien thème (cerf, phénix) n’a plus de sens.
    if avant.get('forme_cristal') in EMBLEMES and a.get('forme_cristal') == avant.get('forme_cristal') \
            and not re.search(r'cerf|phenix|phoenix', _simple(phrase)):
        a['forme_cristal'] = 'diamant'
        change = True
    if theme != 'soin':
        a['theme_magique'] = 'glace' if theme == 'glace' else theme
        if theme in ('feu', 'eau', 'glace'):
            a['effet_element'] = {'theme': 'eau' if theme == 'glace' else theme, 'cible': 'manche', **({'variante': 'glace'} if theme == 'glace' else {})}
    MESSAGES = {'feu': 'Sceptre de feu : une pierre rouge orangé, un bois couleur braise, de la fumée et le crépitement des flammes.',
                'eau': 'Sceptre de l’eau : une pierre bleu océan, un manche abyssal et un tourbillon d’eau qui remonte jusqu’à la pierre.',
                'glace': 'Sceptre de glace : une pierre bleu glacier, un manche givré et le tintement de la glace.',
                'nature': 'Sceptre de la nature : une pierre verte, un bois moussu et des feuilles.'}
    if not ancien and theme in MESSAGES and re.search(r'ornements suivent|pas compris|appliqu', _simple(resultat.get('message', ''))):
        resultat['compris'] = True
        resultat['message'] = MESSAGES[theme]
    if change:
        resultat['compris'] = True
        note = f'Le manche et la pierre prennent les couleurs {NOMS.get(theme, "")} à la place de celles de l’ancien thème.' if ancien else ''
        resultat['message'] = (resultat.get('message', '').strip() + ' ' + note).strip()
    return resultat
