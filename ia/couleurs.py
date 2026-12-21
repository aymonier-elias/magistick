
import re
import unicodedata

# --------------------------------------------------
# 1. COULEURS DISPONIBLES
# --------------------------------------------------

COULEURS = {
    "rouge": "#ff3030",
    "bleu": "#3282ff",
    "vert": "#35e06f",
    "violet": "#8c5cff",
    "mauve": "#b481bc",
    "rose": "#ff62c8",
    "orange": "#ff8a2b",
    "jaune": "#ffd83d",
    "blanc": "#ffffff",
    "noir": "#181818",
    "cyan": "#32e6e6",
    "gris": "#777777",
    "marron": "#70452b",
    "dore": "#d4af37",
    "argente": "#8e9caa",
    "cuivre": "#b87333",
    "bronze": "#cd7f32",
    "ivoire": "#eee1bf"
}

# Variantes : féminin, pluriel et synonymes
VARIANTES = {
    "rouge": ["rouge", "rouges", "ecarlate", "carmin"],
    "bleu": ["bleu", "bleue", "bleus", "bleues", "azur"],
    "vert": ["vert", "verte", "verts", "vertes", "emeraude"],
    "violet": ["violet", "violette", "violets", "violettes"],
    "mauve": ["mauve", "mauves"],
    "rose": ["rose", "roses"],
    "orange": ["orange", "oranges"],
    "jaune": ["jaune", "jaunes"],
    "blanc": ["blanc", "blanche", "blancs", "blanches"],
    "noir": ["noir", "noire", "noirs", "noires"],
    "cuivre": ["cuivre", "cuivree", "cuivres", "cuivrees"],
    "bronze": ["bronze", "bronzee"],
    "ivoire": ["ivoire"],
    "cyan": ["cyan"],
    "gris": ["gris", "grise", "grises"],
    "marron": ["marron", "marrons", "brun", "brune"],
    "dore": ["dore", "doree", "dores", "dorees", "or"],
    "argente": ["argente", "argentee", "argentes", "argentees", "argent"]
}

# --------------------------------------------------
# 2. NORMALISATION
# --------------------------------------------------

def normaliser(texte):
    texte = texte.lower()
    texte = unicodedata.normalize("NFD", texte)

    return "".join(
        caractere
        for caractere in texte
        if unicodedata.category(caractere) != "Mn"
    )


# --------------------------------------------------
# 3. RECHERCHE D'UNE COULEUR
# --------------------------------------------------

def rechercher_couleur(texte):

    texte = normaliser(texte)

    # Rechercher une variante de couleur
    for nom, variantes in VARIANTES.items():
        for variante in variantes:

            motif = r"\b" + re.escape(variante) + r"\b"

            correspondance = re.search(motif, texte)

            if correspondance:

                # Détecter une nuance après la couleur
                suite = texte[correspondance.end():]

                nuance = re.match(
                    r"\s+(clair|claire|fonce|foncee|sombre)",
                    suite
                )

                hexadecimal = COULEURS[nom]

                if nuance:
                    if nuance.group(1) in ("clair", "claire"):
                        hexadecimal = eclaircir(hexadecimal)
                    else:
                        hexadecimal = assombrir(hexadecimal)

                return {
                    "nom": nom,
                    "hex": hexadecimal
                }

    return None


# --------------------------------------------------
# 4. NUANCES
# --------------------------------------------------

def modifier_luminosite(hexadecimal, facteur):

    rouge = int(hexadecimal[1:3], 16)
    vert = int(hexadecimal[3:5], 16)
    bleu = int(hexadecimal[5:7], 16)

    if facteur > 1:
        rouge = rouge + (255 - rouge) * (facteur - 1)
        vert = vert + (255 - vert) * (facteur - 1)
        bleu = bleu + (255 - bleu) * (facteur - 1)
    else:
        rouge *= facteur
        vert *= facteur
        bleu *= facteur

    return "#{:02x}{:02x}{:02x}".format(
        max(0, min(255, round(rouge))),
        max(0, min(255, round(vert))),
        max(0, min(255, round(bleu)))
    )


def eclaircir(hexadecimal):
    return modifier_luminosite(hexadecimal, 1.4)


def assombrir(hexadecimal):
    return modifier_luminosite(hexadecimal, 0.6)


# --------------------------------------------------
# 5. COULEUR D'UN ÉLÉMENT
# --------------------------------------------------

def couleur_element(phrase, elements, defaut):

    texte = normaliser(phrase)

    # Séparer les différentes descriptions
    morceaux = re.split(
        r"[,;.]|\bet\b|\bavec\b",
        texte
    )

    for morceau in morceaux:

        for element in elements:

            motif_element = (
                r"\b" + re.escape(element) + r"\b"
            )

            correspondance = re.search(
                motif_element,
                morceau
            )

            if not correspondance:
                continue

            # Couleur après l'élément :
            # "cristal rouge", "manche en bois bleu"
            apres = morceau[correspondance.end():]
            couleur = rechercher_couleur(apres)

            if couleur:
                return couleur

            # Couleur avant l'élément :
            # "cristal rouge" fonctionne déjà,
            # mais aussi "rouge cristal"
            avant = morceau[:correspondance.start()]
            couleur = rechercher_couleur(avant)

            if couleur:
                return couleur

    return {
        "nom": defaut,
        "hex": COULEURS[defaut]
    }


# --------------------------------------------------
# 6. COULEUR DU CRISTAL
# --------------------------------------------------


def detecter_couleur(phrase):

    # 1. Chercher d'abord une couleur spécifique au cristal
    couleur = couleur_element(
        phrase,
        
[
    "cristal", "cristaux",
    "diamant", "diamants",
    "pierre precieuse", "pierres precieuses",
    "gemme", "gemmes"
],
        "violet"
    )

    if couleur["nom"] != "violet" or couleur["hex"] != COULEURS["violet"]:
        return couleur

    # 2. Si aucun cristal n'est précisé, chercher
    # une couleur associée au sceptre entier
    couleur = couleur_element(
        phrase,
        ["sceptre", "sceptres"],
        "violet"
    )

    return couleur

# --------------------------------------------------
# 7. COULEUR DU MANCHE
# --------------------------------------------------

def detecter_couleur_manche(phrase):

    return couleur_element(
        phrase,
        [
            "manche", "manches",
            "tige", "tiges",
            "baton", "batons",
            "hampe"
        ],
        "marron"
    )


# --------------------------------------------------
# 8. COULEUR DES ORNEMENTS
# --------------------------------------------------

def detecter_couleur_ornements(phrase):

    return couleur_element(
        phrase,
        [
            "ornement", "ornements",
            "anneau", "anneaux",
            "decoration", "decorations",
            "gravure", "gravures"
        ],
        "dore"
    )


def melanger_couleurs(nom_a, nom_b):
    """Teinte médiane des deux couleurs demandées, mélange des canaux sRGB."""
    a, b = COULEURS[nom_a], COULEURS[nom_b]
    canaux = [(int(a[i:i + 2], 16) + int(b[i:i + 2], 16) + 1) // 2 for i in (1, 3, 5)]
    return {'nom': f'entre {nom_a} et {nom_b}', 'hex': '#{:02x}{:02x}{:02x}'.format(*canaux)}


def reperer_melanges(mots):
    variantes = {v: nom for nom, valeurs in VARIANTES.items() for v in valeurs}
    melanges, consommes = {}, set()
    articles = {'le', 'la', 'les', 'l', 'du', 'de', 'un', 'une'}
    for i, mot in enumerate(mots):
        if mot != 'entre':
            continue
        j = i + 1
        while j < len(mots) and mots[j] in articles:
            j += 1
        if j >= len(mots) or mots[j] not in variantes:
            continue
        k = j + 1
        if k >= len(mots) or mots[k] != 'et':
            continue
        k += 1
        while k < len(mots) and mots[k] in articles:
            k += 1
        if k < len(mots) and mots[k] in variantes:
            melanges[j] = melanger_couleurs(variantes[mots[j]], variantes[mots[k]])
            consommes.update(range(j + 1, k + 1))
    return melanges, consommes

