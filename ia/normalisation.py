import re
from difflib import get_close_matches


# --------------------------------------------------
# 1. ABRÉVIATIONS COURANTES
# --------------------------------------------------

abreviations = {
    "jveux": "je veux",
    "jvoudrais": "je voudrais",
    "jsp": "je ne sais pas",
    "bcp": "beaucoup",
    "stp": "s'il te plaît"
}


# --------------------------------------------------
# 2. VARIANTES / FAUTES COURANTES
# --------------------------------------------------

corrections = {
    "tres": "très",
    "trés": "très",
    "veu": "veux",

    "elegant": "élégant",
    "elegante": "élégante",

    "tenebreux": "ténébreux",
    "tenebreuse": "ténébreuse",

    "obscure": "obscur"
}


# --------------------------------------------------
# 3. VOCABULAIRE IMPORTANT DU SCEPTRE
# --------------------------------------------------

mots_importants = [
    "élégant",
    "élégante",
    "raffiné",
    "raffinée",
    "magnifique",

    "sombre",
    "obscur",
    "ténébreux",
    "lumineux",

    "puissant",
    "puissante",
    "dangereux",
    "imposant",

    "simple",
    "peu",
    "très",

    "veux",
    "voudrais",
    "sceptre"
]


# --------------------------------------------------
# 4. CORRECTION D'UN MOT
# --------------------------------------------------

def corriger_mot(mot):

    # Correction connue
    if mot in corrections:
        return corrections[mot]

    # Le mot est déjà correct
    if mot in mots_importants:
        return mot

    # On évite de corriger les mots très courts
    if len(mot) < 4:
        return mot

    # Recherche d'un mot ressemblant
    correspondance = get_close_matches(
        mot,
        mots_importants,
        n=1,
        cutoff=0.80
    )

    if correspondance:
        return correspondance[0]

    return mot


# --------------------------------------------------
# 5. NORMALISATION D'UNE PHRASE
# --------------------------------------------------

def normaliser_phrase(phrase):

    phrase = phrase.lower().strip()

    # Suppression de ponctuation inutile
    phrase = re.sub(
        r"[^\w\sàâäéèêëîïôöùûüç'-]",
        "",
        phrase
    )

    mots = phrase.split()

    resultat = []

    for mot in mots:

        # Abréviation
        if mot in abreviations:

            remplacement = abreviations[mot]

            resultat.extend(
                remplacement.split()
            )

        # Mot normal
        else:

            resultat.append(
                corriger_mot(mot)
            )

    return " ".join(resultat)


# --------------------------------------------------
# TEST
# --------------------------------------------------

if __name__ == "__main__":

    tests = [
        "Je veu un sceptre trés éléguant et trés puisssant",
        "Jveux un sceptre sombre et puissant jsp pour le reste",
        "Je veux un sceptre magnifique et dangereux",
        "Je veux un sceptre très puissant mais pas sombre"
    ]

    for phrase in tests:

        print("\nAVANT :")
        print(phrase)

        print("APRÈS :")
        print(normaliser_phrase(phrase))