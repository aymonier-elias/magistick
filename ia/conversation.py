"""Couche de conversation de l'IA des sceptres, placée avant l'analyse des réglages.

1. discussion()  : salutations, remerciements, questions (prix, magies, aide…) -> une réponse,
                   sans toucher au sceptre.
2. reformuler()  : formulations libres ramenées à ce que l'analyse comprend déjà
                   (« fais comme tu veux » -> « surprends-moi », « pour un roi » -> « sceptre royal »…).
3. ajuster_lueur(): « qu'il brille plus / moins ».
4. rediger()     : la réponse décrit ce qui a VRAIMENT changé sur le sceptre (comparaison
                   avant / après), à la place des phrases toutes faites qui se trompaient de pièce.
"""
import random
import re
import unicodedata

from dialogue import reconnaitre_suite


def simplifier(texte):
    """Minuscules, sans accents ni ponctuation : « Ça coûte combien ?! » -> « ca coute combien »."""
    texte = unicodedata.normalize('NFD', texte.lower().replace('’', "'"))
    texte = ''.join(c for c in texte if unicodedata.category(c) != 'Mn')
    return ' '.join(re.findall(r"[a-z0-9]+", texte))


def au_choix(phrase, *variantes):
    """Une variante stable pour une même phrase : la réponse reste la même si on rejoue la demande."""
    return random.Random(simplifier(phrase)).choice(variantes)


# --------------------------------------------------
# 1. DISCUSSION (aucune modification du sceptre)
# --------------------------------------------------

POLITESSE = r"(?: (?:stp|svp|s il te plait|s il vous plait|merci|please|l artisan|l ia|toi|a toi|mon ami|l ami))*"
SALUT = r"(?:salut|bonjour|bonsoir|coucou|hello|hey|yo|hi|re|rebonjour|bjr|slt|cc)"
CA_VA = r"(?: (?:ca va|comment ca va|tu vas bien|la forme|quoi de neuf))?"
AIDE = r"(?: (?:tu peux m aider|peux tu m aider|aide moi|j ai besoin d aide|je peux avoir de l aide))?"

MAGIES = ("feu, eau, glace, nature, soin, céleste, royale, amour, ancestrale, maudite et magie noire")


def _sceptre_existe(precedent):
    return bool((precedent or {}).get('attributs'))


COMPLIMENTS = re.compile(
    r"\b(?:oh|ah|waouh|wow|ouah|ouais|oui|trop|vraiment|tres|tellement|grave|beaucoup|bien|infiniment|encore|a toi|"
    r"merci|super|genial|geniale|parfait|parfaite|top|cool|excellent|magnifique|sublime|splendide|incroyable|bravo|"
    r"j adore|je l adore|j aime beaucoup|j aime bien|il me plait|elle me plait|ca me plait|"
    r"il est|elle est|c est|il|elle|beau|belle|joli|jolie|canon|ouf|stylé|style|classe|"
    r"stp|svp|l artisan|l ia|toi|mon ami)\b")


def _que_des_compliments(t):
    """Vrai si la phrase n'est faite que de remerciements ou de compliments."""
    if not re.search(r"\b(?:merci|super|genial|parfait|top|cool|excellent|magnifique|sublime|splendide|incroyable|bravo|adore|plait|beau|belle|joli|jolie|canon|classe|ouf|style)\b", t):
        return False
    return not COMPLIMENTS.sub(' ', t).strip()


def discussion(phrase, precedent=None):
    """Réponse de conversation, ou None si la phrase parle du sceptre."""
    t = simplifier(phrase)
    if not t or reconnaitre_suite(phrase) is not None:
        return None
    existe = _sceptre_existe(precedent)

    # Salutations, éventuellement avec « ça va » ou une demande d'aide
    if re.fullmatch(SALUT + POLITESSE + CA_VA + AIDE + POLITESSE, t) or re.fullmatch(r"(?:ca va|comment ca va|tu vas bien)" + POLITESSE, t):
        if existe:
            return au_choix(phrase,
                "Rebonjour ! Ton sceptre t'attend. Dis-moi ce que tu veux changer : la pierre, le manche, les couleurs…",
                "Bonjour ! On reprend ton sceptre ? Dis-moi simplement ce que tu veux modifier.")
        return au_choix(phrase,
            "Bonjour et bienvenue à l'atelier ! Décris-moi le sceptre dont tu rêves, par exemple « un sceptre de glace avec une pierre bleue », ou écris « surprends-moi ».",
            "Bonjour ! Je suis l'artisan de l'atelier. Raconte-moi ton sceptre idéal : une couleur, une pierre, un univers… ou écris « surprends-moi ».",
            "Bienvenue ! Quel sceptre veux-tu façonner ? Une idée suffit, comme « un sceptre royal doré » ou « un bâton de druide ».")

    # Qui es-tu / que sais-tu faire / comment ça marche
    if re.fullmatch(r"(?:(?:et )?(?:qui es tu|tu es qui|t es qui|c est quoi cette page|c est quoi ici|tu fais quoi|que fais tu|qu est ce que tu fais|que (?:peux|sais) tu faire|tu (?:peux|sais) faire quoi|qu est ce que (?:tu peux|tu sais) faire|comment (?:ca marche|ca fonctionne|on fait|je fais|faire)|je fais comment|on fait comment|aide|help|besoin d aide|j ai besoin d aide|explique moi|que dois je (?:faire|ecrire)|je dois ecrire quoi))" + POLITESSE, t):
        return ("Je suis l'artisan de l'atelier Magistick. Décris ton sceptre avec tes mots et je le façonne en 3D : "
                "une couleur, une pierre (saphir, rubis, améthyste…), la matière du manche, sa taille, des ornements ou un univers "
                "comme le feu ou la glace. Tu peux ensuite tout retoucher, par exemple « mets la pierre en vert » ou « plus long ». "
                "Si tu n'as pas d'idée, écris « surprends-moi ».")

    # Les univers / types de magie
    if re.search(r"\b(?:types?|sortes?|genres?|ecoles?|familles?|univers|styles?) de (?:magies?|sceptres?)\b", t) and re.search(r"\b(?:quels?|quelles?|c est quoi|quoi|lesquel\w*|liste|existe|disponibles?|connais|propose\w*|possibles?)\b|\?", phrase.lower() + ' ' + t) \
            or re.fullmatch(r"(?:quelles? (?:magies?|univers)(?: (?:existent|il y a|y a t il|connais tu|proposes tu))?|(?:il y a )?quoi comme (?:magies?|univers))" + POLITESSE, t):
        return (f"Je connais plusieurs univers : {MAGIES}. Écris par exemple « un sceptre de glace » ou « magie noire » "
                "et j'adapte la pierre, le manche et les effets. Tu peux aussi seulement t'en inspirer : « un sceptre de feu mais avec une pierre bleue ».")

    # Le prix
    if re.search(r"\b(?:combien|prix|tarifs?|coute|coutent|couter|cout|cher|payer|euros?)\b", t) and not re.search(r"\b(?:mets?|met|change|ajoute|enleve|retire|fais|rends|veux|voudrais)\b", t):
        return ("Le prix dépend surtout de la taille du bâton, des matières et des pierres choisies. "
                "Tu le vois en détail, ligne par ligne, sur l'écran final juste avant de l'ajouter au panier, "
                "et il se met à jour à chaque retouche.")

    # Délai, livraison
    if re.search(r"\b(?:delai|livraison|livre|livrer|expedition|expedie|recevoir|reçu|quand)\b", t) and re.search(r"\b(?:combien de temps|quand|delai|livr\w*|expedi\w*|recevoir)\b", t) and not re.search(r"\b(?:pierre|manche|baton|couleur)\b", t):
        return ("Chaque sceptre sur mesure est façonné à la main après ta commande. Les délais et la livraison sont précisés "
                "dans le panier et dans la FAQ du site. En attendant, on peut peaufiner ton sceptre ensemble !")

    # Remerciements et compliments, même enchaînés (« merci, il est super ! »)
    if _que_des_compliments(t):
        if existe:
            return au_choix(phrase,
                "Avec plaisir ! Il a fière allure. Tu veux encore retoucher un détail, ou il est prêt pour le panier ?",
                "Merci, j'y ai mis tout mon savoir-faire ! Une dernière retouche, ou on le garde comme ça ?",
                "Ravi qu'il te plaise ! Tu peux encore ajouter une gravure ou des ornements si tu veux.")
        return "Avec plaisir ! Décris-moi le sceptre que tu imagines et je m'y mets."

    # Mécontentement vague : on demande ce qui ne va pas plutôt que de tout casser
    if existe and re.fullmatch(r"(?:(?:il|elle|c|ca) (?:est )?|(?:je le trouve|je la trouve) )?(?:(?:trop |vraiment |un peu )?(?:moche|laid|nul|bof|horrible|affreux|pas (?:beau|terrible|top|ouf))|(?:j aime pas|je n aime pas|j aime pas trop|ca me plait pas|ca ne me plait pas|il me plait pas|il ne me plait pas|pas fan|bof))(?: du tout)?" + POLITESSE, t):
        return au_choix(phrase,
            "Dommage ! Qu'est-ce qui te gêne le plus : la pierre, le manche ou les couleurs ? Dis-le-moi et je corrige. Tu peux aussi écrire « refais-le » pour une proposition toute neuve.",
            "Pas de souci, on va l'améliorer. Plutôt la pierre, le manche ou les couleurs ? Sinon écris « refais-le » et je repars de zéro.")

    return None


# --------------------------------------------------
# 2. REFORMULATION vers le vocabulaire déjà compris
# --------------------------------------------------

INDECIS = (r"(?:je (?:ne )?sais pas(?: trop)?(?: quoi (?:choisir|faire|mettre|prendre))?|aucune idee|pas d idee|j ai pas d idee|"
           r"fais comme tu (?:veux|le sens|preferes)|comme tu (?:veux|preferes|le sens)|a toi de (?:voir|choisir|jouer)|"
           r"peu importe|n importe (?:quoi|lequel)|je te laisse (?:choisir|faire)|inspire moi|propose moi (?:quelque chose|un sceptre|un truc)|"
           r"fais moi (?:une|un) (?:surprise|proposition)|etonne moi|tu choisis|choisis toi|vas y)")
REFAIRE = r"(?:refais(?: le| la| en un| un)?(?: autre)?|recree(?: le)?|un autre(?: sceptre)?|autre chose|une autre proposition|change tout|tout changer|propose(?: moi)? autre chose|essaie autre chose|encore un autre)"

UNIVERS = [
    (r"\b(?:roi|rois|reine|reines|prince|princesse|empereur|imperatrice|monarque|royaute|couronnement|majeste|souverain\w*)\b", "sceptre royal", "royal"),
    (r"\b(?:druide|druidique|elfe|elfes|elfique|sylvestre|foret|forets|foretier|nature|vegetal|feuillage)\b", "sceptre nature", "nature"),
    (r"\b(?:demon|demons|demoniaque|tenebres|tenebreux|vampire|vampirique|sorcier noir|sorciere noire|seigneur des tenebres)\b", "magie noire", "noire"),
    (r"\b(?:ange|angelique|divin|divine|paradis|celeste|etoiles?|cosmos|cosmique|galaxie)\b", "sceptre celeste", "celeste"),
    (r"\b(?:guerisseu\w*|guerison|soigneu\w*|pretre\w*|clerc)\b", "sceptre de soin", "soin"),
    (r"\b(?:pyromancien\w*|volcan\w*|lave|braise|flamme|flammes|dragon de feu)\b", "sceptre de feu", "feu"),
    (r"\b(?:ocean|mer|marin|marine|sirene|sirenes|vagues?|aquatique)\b", "sceptre d'eau", "eau"),
    (r"\b(?:hiver|hivernal|neige|givre|gel|glacial|glaciale|banquise)\b", "sceptre de glace", "glace"),
]


MOTS_SCEPTRE = re.compile(r"\b(?:pierre|pierres|gemme|cristal|manche|baton|embout|monture|ornements?|gravure|couleur|bleu|rouge|vert|violet|rose|noir|blanc|jaune|orange|dore|argent|or|bois|metal|taille|long|court|piques?|runes?)\b")


def reformuler(phrase, precedent=None):
    """Phrase réécrite pour l'analyse, et l'univers déduit (ou None)."""
    t = simplifier(phrase)
    if re.fullmatch(r"(?:(?:bon|ok|alors|euh|hmm|bah|ben) )*" + INDECIS + r"(?: (?:alors|du coup|stp|svp|merci))*", t):
        return "surprends-moi", None
    if _sceptre_existe(precedent) and (
            re.fullmatch(r"(?:(?:bon|non|bof|ok|alors|euh) )*" + REFAIRE + r"(?: (?:stp|svp|merci|alors|du coup))*", t)
            or (re.search(r"\b(?:refais|recommence|recree|un autre|autre chose|change tout)\b", t) and not MOTS_SCEPTRE.search(t))):
        return "surprends-moi", None
    # « … pour un roi », « un bâton de druide » : l'univers correspondant, si aucun n'est déjà nommé
    deja = re.search(r"\b(?:royal|royale|nature|magie noire|celeste|soin|feu|eau|glace|amour|ancestral|maudit)\b", t)
    if not deja:
        for motif, ajout, univers in UNIVERS:
            if re.search(motif, t):
                return re.sub(motif, ajout, t, count=1), univers
    return phrase, None


# --------------------------------------------------
# 3. LUEUR : « qu'il brille plus »
# --------------------------------------------------

def ajuster_lueur(phrase):
    """+1 plus de lueur, -1 moins de lueur, 0 rien demandé."""
    t = simplifier(phrase)
    if re.search(r"\b(?:brille|brillent|briller|lumineu\w*|lueur|eclat|eclatant\w*|luise|luit|scintill\w*|rayonn\w*|eclaire|lumiere)\b", t):
        if re.search(r"\b(?:moins|pas trop|trop (?:brillant|lumineux)|plus discret\w*|attenue|adoucis|tamise|eteins)\b", t):
            return -1
        if re.search(r"\b(?:plus|davantage|encore|beaucoup|fort|forte|intense|vive|max|maximum|augmente|qu il brille|que ca brille|briller)\b", t):
            return 1
    return 0


# --------------------------------------------------
# 4. RÉDACTION de la réponse à partir des changements réels
# --------------------------------------------------

GEMMES = {
    'saphir': ('le', 'saphir'), 'rubis': ('le', 'rubis'), 'quartz': ('le', 'quartz'), 'diamant': ('le', 'diamant'),
    'onyx': ('le', 'onyx'), 'grenat': ('le', 'grenat'), 'jade': ('le', 'jade'), 'cristal': ('le', 'cristal'),
    'ambre': ("l'", 'ambre'), 'peridot': ('le', 'péridot'), 'lapis': ('le', 'lapis-lazuli'),
    'emeraude': ("l'", 'émeraude'), 'amethyste': ("l'", 'améthyste'), 'citrine': ('la', 'citrine'),
    'opale': ("l'", 'opale'), 'perle': ('la', 'perle'), 'topaze': ('la', 'topaze'), 'tourmaline': ('la', 'tourmaline'),
    'aigue-marine': ("l'", 'aigue-marine'), 'aiguemarine': ("l'", 'aigue-marine'), 'obsidienne': ("l'", 'obsidienne'),
    'pierre de lune': ('la', 'pierre de lune'), 'morganite': ('la', 'morganite'), 'tanzanite': ('la', 'tanzanite'),
}
GEMMES_FEMININES = {'emeraude', 'amethyste', 'citrine', 'opale', 'perle', 'topaze', 'tourmaline', 'aigue-marine',
                    'aiguemarine', 'obsidienne', 'pierre de lune', 'morganite', 'tanzanite'}

FORMES = {
    'diamant': 'un diamant taillé', 'coeur': 'un cœur', 'ovale': 'un ovale', 'sauvage': 'un cristal brut',
    'allonge': 'un cristal allongé', 'phenix': 'un phénix', 'personnalisee': 'une forme sur mesure',
    'rond': 'une sphère', 'sphere': 'une sphère', 'goutte': 'une goutte', 'poire': 'une poire', 'etoile': 'une étoile',
    'lune': 'un croissant de lune', 'prisme': 'un prisme', 'amas': 'un amas de cristaux', 'briolette': 'une briolette',
    'rectangle': 'un rectangle biseauté', 'dome': 'un dôme', 'citrouille': 'une citrouille', 'cerf': 'un cerf lunaire',
}
DECOS = {
    'aucun': None, 'griffes': 'quatre griffes', 'couronne': 'une couronne', 'berceau': 'un berceau ajouré',
    'volutes': 'des volutes', 'ailes': 'des ailes sculptées', 'petales': 'des pétales', 'lunaire': 'le croissant de Sélène',
    'astrale': 'un orrery astral', 'lotus': 'un lotus impérial', 'talismans': 'des talismans suspendus',
    'cage': 'une cage d’orfèvre', 'epines': 'une couronne d’épines', 'filigrane': 'un filigrane', 'vrilles': 'des vrilles',
}
MATIERES = {'bois': 'en bois', 'metal': 'en métal', 'pierre': 'en pierre', 'cristal': 'en cristal', 'verre': 'en verre', 'os': 'en os'}
TAILLES = {'court': 'court', 'standard': 'de taille standard', 'long': 'long'}
ORDRE_TAILLE = {'court': 0, 'standard': 1, 'long': 2}
STYLES_ORNEMENT = {
    'piques': 'des piques', 'pointes': 'des pointes', 'feuilles': 'des feuilles', 'flammes': 'des flammes', 'vagues': 'des vagues',
    'ossements': 'des ossements', 'eclairs': 'des éclairs', 'etoiles': 'des étoiles', 'runes': 'des runes', 'spirale': 'une spirale',
    'tresse': 'une tresse', 'anneaux': 'des anneaux', 'losanges': 'des losanges', 'entrelacs': 'des entrelacs', 'racines': 'des racines',
    'branches': 'des branches', 'fleurs': 'des fleurs', 'chaines': 'des chaînes', 'coeurs': 'des cœurs', 'sapins': 'des sapins',
    'citrouilles': 'des citrouilles', 'soleils': 'des soleils', 'cadeaux': 'des cadeaux', 'oeufs': 'des œufs', 'sculpte': 'des sculptures',
    'cristaux': 'des cristaux',
}
# Noms d'univers qui servent parfois de « nom de couleur » : on ne les présente pas comme des couleurs
NOMS_UNIVERS = {'necromancie', 'nature', 'nuit', 'magie', 'feu', 'eau', 'glace', 'soin', 'sombre', 'ancestral', 'royal'}


def _nom(valeur):
    return (valeur or {}).get('nom') if isinstance(valeur, dict) else None


ACCENTS = {'dore': 'doré', 'doree': 'dorée', 'argente': 'argenté', 'argentee': 'argentée', 'eclatant': 'éclatant',
           'fonce': 'foncé', 'emeraude': 'émeraude', 'ebene': 'ébène', 'peche': 'pêche', 'creme': 'crème'}


def _couleur_lisible(valeur):
    nom = _nom(valeur)
    if nom:
        nom = ' '.join(ACCENTS.get(m, m) for m in nom.split(' '))
    if not nom or simplifier(nom) in NOMS_UNIVERS or simplifier(nom).split(' ')[0] in NOMS_UNIVERS:
        return None
    return nom


def _gemme(cle):
    """« une améthyste », « un saphir » (ou None pour une pierre sur mesure)."""
    cle = (cle or '').lower()
    if not cle or 'personnalis' in cle or cle == 'pierre':
        return None
    nom = GEMMES.get(cle, ('', cle))[1]
    return ('une ' if cle in GEMMES_FEMININES else 'un ') + nom


UNIVERS_NOMS = {
    'necromancie': 'de la nécromancie', 'sombre': 'de la magie noire', 'nature': 'de la nature', 'glace': 'de la glace',
    'feu': 'du feu', 'eau': "de l'eau", 'soin': 'du soin', 'nuit': 'de la nuit', 'magie': 'céleste', 'ancestral': 'ancestral',
    'royal': 'royal', 'amour': "de l'amour", 'maudit': 'maudit', 'electrique': 'de la foudre', 'hiver': "de l'hiver",
}


def changements(avant, apres):
    """Phrases courtes décrivant ce qui a changé entre deux jeux de réglages."""
    a, b = avant or {}, apres or {}
    phrases = []
    diff = lambda k: a.get(k) != b.get(k) and b.get(k) is not None

    if diff('theme_magique') and b['theme_magique'] in UNIVERS_NOMS:
        phrases.append(f"ton sceptre prend l'univers {UNIVERS_NOMS[b['theme_magique']]}")
    if diff('gemme') and _gemme(b.get('gemme')):
        phrases.append(f"la pierre devient {_gemme(b['gemme'])}")
    elif diff('couleur') and _couleur_lisible(b.get('couleur')):
        phrases.append(f"la pierre passe en {_couleur_lisible(b['couleur'])}")
    if diff('forme_cristal') and b['forme_cristal'] == 'personnalisee':
        phrases.append("elle est taillée sur mesure")
    elif diff('forme_cristal') and b['forme_cristal'] in FORMES:
        phrases.append(f"elle prend la forme d'{FORMES[b['forme_cristal']]}")
    if diff('nombre_pierres') and a.get('nombre_pierres') is not None:
        n = b['nombre_pierres']
        phrases.append("la tête porte une seule pierre" if n == 1 else f"la tête porte {n} pierres")
    if diff('materiau') and b['materiau'] in MATIERES:
        phrases.append(f"le manche est maintenant {MATIERES[b['materiau']]}")
    if diff('couleur_manche') and _couleur_lisible(b.get('couleur_manche')):
        phrases.append(f"le manche passe en {_couleur_lisible(b['couleur_manche'])}")
    if diff('taille_baton') and b['taille_baton'] in TAILLES:
        if a.get('taille_baton') in ORDRE_TAILLE and b['taille_baton'] in ORDRE_TAILLE:
            plus = ORDRE_TAILLE[b['taille_baton']] > ORDRE_TAILLE[a['taille_baton']]
            phrases.append("le bâton s'allonge" if plus else "le bâton raccourcit")
        else:
            phrases.append(f"le bâton est {TAILLES[b['taille_baton']]}")
    if diff('type_ornement') or (b.get('type_ornement') == 'personnalise' and (a.get('ornement_personnalise') or {}).get('style') != (b.get('ornement_personnalise') or {}).get('style')):
        if b.get('type_ornement') == 'aucun':
            phrases.append("les ornements sont retirés du manche")
        else:
            style = (b.get('ornement_personnalise') or {}).get('style') if b.get('type_ornement') == 'personnalise' else b.get('type_ornement')
            if style in STYLES_ORNEMENT:
                phrases.append(f"{STYLES_ORNEMENT[style]} ornent le manche")
            else:
                phrases.append("de nouveaux ornements habillent le manche")
    if diff('couleur_ornements') and _couleur_lisible(b.get('couleur_ornements')):
        phrases.append(f"les ornements passent en {_couleur_lisible(b['couleur_ornements'])}")
    if diff('type_deco_diamant'):
        deco = DECOS.get(b['type_deco_diamant'])
        phrases.append(f"autour de la pierre : {deco}" if deco else "la pierre n'a plus de monture décorative")
    if diff('prenom_gravure') and b.get('prenom_gravure'):
        phrases.append(f"« {b['prenom_gravure']} » est gravé dans le manche")
    elif diff('type_gravure') and b['type_gravure'] in ('runes', 'symboles'):
        phrases.append(f"des {b['type_gravure']} sont gravé{'e' if b['type_gravure'] == 'runes' else ''}s le long du manche")
    elif diff('type_gravure') and b['type_gravure'] in ('aucune', 'aucun'):
        phrases.append("la gravure est retirée")
    if b.get('lueur') is not None and a.get('lueur') is None and b.get('finition_pierre') == 'brillant' and a.get('finition_pierre') != 'brillant':
        phrases.append("la pierre brille davantage")
    elif diff('lueur') and isinstance(a.get('lueur'), (int, float)) and isinstance(b.get('lueur'), (int, float)):
        phrases.append("la pierre brille davantage" if b['lueur'] > a['lueur'] else "la lueur de la pierre s'adoucit")
    return phrases


def joindre(phrases):
    phrases = [p for p in phrases if p]
    if not phrases:
        return ''
    if len(phrases) == 1:
        return phrases[0]
    return ', '.join(phrases[:-1]) + ' et ' + phrases[-1]


def decrire(attributs):
    """Présentation d'un sceptre tout juste créé."""
    a = attributs or {}
    morceaux = []
    gemme = _gemme(a.get('gemme'))
    coul = _couleur_lisible(a.get('couleur'))
    if gemme:
        morceaux.append(gemme)
    elif coul:
        morceaux.append(f"une pierre {coul}")
    manche = MATIERES.get(a.get('materiau'))
    teinte = _couleur_lisible(a.get('couleur_manche'))
    if manche or teinte:
        morceaux.append("un manche" + (f" {manche}" if manche else '') + (f" aux teintes {teinte}" if teinte else ''))
    deco = DECOS.get(a.get('type_deco_diamant'))
    if deco:
        morceaux.append(f"et {deco} autour de la pierre")
    if not morceaux:
        return ''
    texte = ', '.join(morceaux[:-1]) + (' ' if morceaux[-1].startswith('et ') else (', ' if len(morceaux) > 2 else ' et ')) + morceaux[-1] if len(morceaux) > 1 else morceaux[0]
    return texte.replace(',  et', ' et').replace(', et', ' et')


# Phrases toutes faites de l'analyse, imprécises ou fausses : remplacées par la description des changements
GENERIQUES = [
    r"Voici ton sceptre en [^.]*\. Tu peux encore modifier sa couleur, sa matière ou son style\.",
    r"Autour de la pierre : [^.]*\.",
    r"Les proportions de la pierre sont ajustées en conservant ses autres réglages\.",
    r"Les ornements suivent le motif demandé et laissent l’inscription dégagée\.",
    r"Palette appliquée : [^.]*\.",
    r"Je n’ai pas compris de nouvelle caractéristique\.[^»]*»\.",
]


def rediger(phrase, message, avant, apres, premiere_creation):
    """Message final : les phrases précises de l'analyse sont gardées, les génériques remplacées."""
    message = message or ''
    reste = message
    for motif in GENERIQUES:
        reste = re.sub(motif, '', reste)
    reste = re.sub(r'\s{2,}', ' ', reste).strip()

    univers = re.match(r"^[A-ZÀ-Ýa-zà-ÿ’' -]{3,40} : ", reste)
    if premiere_creation and univers:
        return corriger(reste)
    if premiere_creation:
        description = decrire(apres)
        if not description:
            return message
        intro = au_choix(phrase, "Voici ton sceptre : ", "Ton sceptre prend forme : ", "Et voilà ton sceptre : ")
        texte = intro + description + '.'
        return corriger((texte + (' ' + reste if reste else '')).strip())

    # Univers appliqué (« Sceptre de glace : … », « Magie noire : … ») : sa présentation suffit
    if univers:
        return corriger(reste)

    liste = changements(avant, apres)
    # Ce que l'analyse explique déjà en détail n'est pas répété
    if re.search(r"\bforme\b", reste):
        liste = [p for p in liste if not p.startswith('elle prend la forme') and not p.startswith('elle est taillée')]
    if re.search(r"\bpiques?\b", reste, re.I):
        liste = [p for p in liste if 'piques' not in p and 'ornements sont retirés' not in p]
    if not liste:
        if reste:
            return corriger(reste)
        return au_choix(phrase,
            "Ton sceptre correspond déjà à ta demande. Tu veux changer autre chose ?",
            "C'est déjà le cas sur ton sceptre ! Dis-moi s'il faut ajuster autre chose.")
    texte = joindre(liste)
    debut = au_choix(phrase, "C'est fait : ", "Voilà, ", "Entendu, ", "Très bien : ", "Parfait, ")
    if debut.endswith(': ') and ' : ' in texte:
        debut = "C'est fait, "
    texte = debut + texte + '.'
    # On garde ce que l'analyse disait de plus précis (univers, puissance, maximum atteint…)
    return corriger((texte + (' ' + reste if reste else '')).strip())


FEMININS = r"(émeraude|emeraude|améthyste|amethyste|citrine|opale|perle|topaze|tourmaline|pierre personnalisée|obsidienne)"


def corriger(texte):
    """Petites fautes d'accord des phrases de l'analyse."""
    texte = re.sub(r"\bun " + FEMININS, r"une \1", texte)
    texte = re.sub(r"\bLes piques sont retirés\b", "Les piques sont retirées", texte)
    texte = texte.replace("l'emeraude", "l'émeraude").replace("l'amethyste", "l'améthyste")
    return texte
