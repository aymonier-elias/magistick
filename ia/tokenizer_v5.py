import re


# --------------------------------------------------
# 1. NETTOYAGE
# --------------------------------------------------

def nettoyer_phrase(phrase):

    phrase = phrase.lower()
    phrase = re.sub(r"[^\w\s]", "", phrase)

    return phrase.split()


# --------------------------------------------------
# 2. EXPRESSIONS IMPORTANTES
# --------------------------------------------------

expressions_importantes = [

    # Élégance
    "pas élégant",
    "un peu élégant",
    "très élégant",

    # Sombre
    "pas sombre",
    "un peu sombre",
    "très sombre",

    # Puissance
    "pas puissant",
    "peu puissant",
    "un peu puissant",
    "très puissant"
]


# --------------------------------------------------
# 3. CRÉATION DES TOKENS
# --------------------------------------------------

def creer_tokens(phrase):

    mots = nettoyer_phrase(phrase)

    # On garde tous les mots simples
    tokens = list(mots)

    phrase_nettoyee = " ".join(mots)

    # On ajoute seulement les expressions utiles
    for expression in expressions_importantes:

        if expression in phrase_nettoyee:

            token_expression = expression.replace(
                " ",
                "_"
            )

            tokens.append(token_expression)

    return tokens
