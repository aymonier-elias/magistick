"""IA des sceptres : comprend une phrase et renvoie les réglages du sceptre 3D.

Aucune bibliothèque à installer, Python 3.9 ou plus suffit.
  python api_ia.py "un sceptre en or"   une réponse, en JSON
  python serveur.py                     un serveur (voir serveur.py)
"""
import sys
import json
import re
from pathlib import Path

from commandes import completer_au_hasard
from conversation import MOTS_SCEPTRE, ajuster_lueur, discussion, rediger, reformuler, simplifier
from comprehension import analyser_demande
from normalisation import normaliser_phrase
from reseau import calculer, sigmoide
from tokenizer_v5 import creer_tokens


# L'analyse utilise un millier d'expressions régulières : Python n'en garde que 512 en mémoire
# et recompile les autres à chaque phrase. Avec une mémoire plus grande, c'est 10 fois plus rapide.
re._MAXCACHE = 5000


# --------------------------------------------------
# 1. CHARGEMENT DES DEUX RÉSEAUX DE NEURONES
# --------------------------------------------------

# Poids appris avec PyTorch (langage_model_v5 et sceptre_generator_v2), exportés en JSON.
MODELES = json.loads(Path(__file__).with_name("modeles.json").read_text(encoding="utf-8"))

vocabulaire = MODELES["langage"]["vocabulaire"]
couches_langage = MODELES["langage"]["couches"]
couches_generateur = MODELES["generateur"]["couches"]
y_min = MODELES["generateur"]["y_min"]
y_max = MODELES["generateur"]["y_max"]


# --------------------------------------------------
# 3. PHRASE -> VECTEUR
# --------------------------------------------------

def phrase_vers_vecteur(phrase):

    tokens = creer_tokens(phrase)

    return [
        1 if token in tokens else 0
        for token in vocabulaire
    ]


# --------------------------------------------------
# 4. ANALYSE DU LANGAGE
# --------------------------------------------------

def analyser_phrase(phrase):

    phrase = normaliser_phrase(phrase)

    vecteur = phrase_vers_vecteur(phrase)

    resultat = sigmoide(calculer(couches_langage, vecteur))

    return {
        "elegant": resultat[0],
        "sombre": resultat[1],
        "puissant": resultat[2],

        "elegant_present": resultat[3],
        "sombre_present": resultat[4],
        "puissant_present": resultat[5]
    }


# --------------------------------------------------
# 5. GÉNÉRATION DU SCEPTRE
# --------------------------------------------------

def generer_sceptre(elegant, sombre, puissant):

    resultat_normalise = calculer(couches_generateur, [elegant, sombre, puissant])

    resultat = [
        valeur * (haut - bas) + bas
        for valeur, bas, haut in zip(resultat_normalise, y_min, y_max)
    ]

    return {
        "longueur": round(resultat[0], 2),
        "cristal": round(resultat[1], 1),
        "branches": round(resultat[2]),

        "epaisseur": round(resultat[3], 2),

        "courbure_manche": round(
            resultat[4], 2
        ),

        "courbure_branches": round(
            resultat[5], 2
        ),

        "asymetrie": round(
            resultat[6], 2
        ),

        "finesse": round(
            resultat[7], 2
        ),

        "ornements": round(
            resultat[8], 2
        ),

        "taille_tete": round(
            resultat[9], 2
        ),

        "agressivite_cristal": round(
            resultat[10], 2
        ),

        "lueur": round(
            resultat[11], 2
        )
    }


# --------------------------------------------------
# 6. DÉTECTION DE LA FORME DU CRISTAL
# --------------------------------------------------

def detecter_forme_cristal(phrase):
    texte = normaliser_phrase(phrase).lower()

    # Amas de cristaux
    if any(expression in texte for expression in [
        "amas",
        "groupe de cristaux",
        "bouquet de cristaux",
        "plusieurs cristaux"
    ]):
        return "amas"
        
    # Gemme ovale
    if any(mot in texte for mot in [
        "ovale",
        "ovales",
        "oval"
    ]):
        return "ovale"

    # Cristal sauvage / irrégulier
    if any(mot in texte for mot in [
        "sauvage",
        "irregulier",
        "irreguliere",
        "pointes irregulieres",
        "cristal brut"
    ]):
        return "sauvage"

    # Cristal allongé
    if any(mot in texte for mot in [
        "allonge",
        "allongee",
        "long cristal",
        "cristal long",
        "cristal fin"
    ]):
        return "allonge"

    # Diamant facetté
    if any(mot in texte for mot in [
        "diamant",
        "facette",
        "facettes"
    ]):
        return "diamant"

    # Aucun choix explicite : le rendu 3D décide
    return None


# --------------------------------------------------
# 6. PROGRAMME PRINCIPAL
# --------------------------------------------------

def repondre(phrase, precedent=None):

    precedent = precedent or {}

    # Conversation : salutations, remerciements, questions -> une réponse, le sceptre ne change pas
    reponse_libre = discussion(phrase, precedent)
    if reponse_libre:
        return {'discussion': True, 'message': reponse_libre, 'complet': False, 'contexte': precedent}

    # Formulations libres ramenées au vocabulaire compris (« fais comme tu veux », « pour un roi »…)
    phrase_originale = phrase
    phrase, _univers = reformuler(phrase, precedent)
    attributs_avant = dict(precedent.get('attributs') or {})

    comprehension = analyser_demande(phrase, precedent)
    if comprehension.get('recommencer'):
        return {'recommencer':True,'sceptre':None,'contexte':{},'complet':False,'message':comprehension['message']}
    if comprehension.get('refus'):
        return {'refus':True,'message':comprehension['message'],'complet':False}
    if comprehension.get('preferences_modifiees'):
        contexte={**precedent,'attributs':comprehension['attributs'],'intentions':comprehension['intentions'],'sans_suggestions':comprehension['sans_suggestions']}
        return {'message':comprehension['message'],'preferences_modifiees':True,'contexte':contexte,'complet':False}
    if comprehension.get('navigation'):
        return {'message':comprehension['message'],'navigation':comprehension['navigation'],'contexte':precedent,'complet':False}
    if comprehension.get('conseils'):
        return {'message': comprehension['message'], 'conseils': comprehension['conseils'],
                          'vue_conseillee':comprehension.get('vue_conseillee'), 'complet': False, 'contexte': precedent}

    # 1. Analyse de la phrase par l'IA
    intentions = analyser_phrase(phrase)

    SEUIL = 0.5
    VALEUR_DEFAUT = 0.5

    # 2. Vérifier les caractéristiques présentes
    elegant = (
        intentions["elegant"]
        if intentions["elegant_present"] >= SEUIL
        else VALEUR_DEFAUT
    )

    sombre = (
        intentions["sombre"]
        if intentions["sombre_present"] >= SEUIL
        else VALEUR_DEFAUT
    )

    puissant = (
        intentions["puissant"]
        if intentions["puissant_present"] >= SEUIL
        else VALEUR_DEFAUT
    )

    # Les préférences explicites et mémorisées priment sur les prédictions.
    elegant = comprehension["intentions"].get("elegant", elegant)
    sombre = comprehension["intentions"].get("sombre", sombre)
    puissant = comprehension["intentions"].get("puissant", puissant)

    # 3. Générer le sceptre dans tous les cas
    sceptre = generer_sceptre(
        elegant,
        sombre,
        puissant
    )

    # 4. Ajouter les personnalisations
    # Les couleurs et matières explicites sont attribuées par la compréhension
    # à chaque élément. Les anciens détecteurs globaux confondaient les pièces.
    sceptre["couleur"] = {"nom": "violet", "hex": "#8c5cff"}
    sceptre["materiau"] = "bois"
    sceptre["couleur_manche"] = {"nom": "marron", "hex": "#70452b"}
    sceptre["couleur_ornements"] = {"nom": "dore", "hex": "#d4af37"}
    sceptre["forme_cristal"] = detecter_forme_cristal(phrase)

    sceptre["type_ornement"] = "aucun"
    sceptre["type_deco_diamant"] = "aucun"
    sceptre["materiau_deco_diamant"] = "metal"
    sceptre["finition_deco_diamant"] = "poli"
    sceptre["couleur_deco_diamant"] = {"nom": "dore", "hex": "#d4af37"}
    # Rien de précisé pour la pierre, la monture ou l’embout : tirage au hasard,
    # mémorisé dans le contexte pour que les retouches suivantes le conservent.
    complet = bool(comprehension["attributs"] or comprehension["intentions"])
    comprehension["attributs"].update(completer_au_hasard(comprehension["attributs"]))
    # Proportions : standard par défaut, tant que rien d’autre n’est demandé.
    if comprehension["attributs"].get("taille_baton") not in ("court", "standard", "long"):
        comprehension["attributs"].update(taille_baton="standard", longueur=1.15)
    # « Qu'il brille plus / moins »
    sens_lueur = ajuster_lueur(phrase_originale)
    if sens_lueur:
        actuelle = comprehension["attributs"].get("lueur", attributs_avant.get("lueur", sceptre.get("lueur", 0.5)))
        actuelle = actuelle if isinstance(actuelle, (int, float)) else 0.5
        comprehension["attributs"]["lueur"] = round(min(1.0, max(0.1, actuelle + 0.25 * sens_lueur)), 2)
        if sens_lueur > 0:
            comprehension["attributs"]["finition_pierre"] = "brillant"
        # Phrase qui ne parle que de l'éclat : les autres réglages ne bougent pas
        if attributs_avant and not MOTS_SCEPTRE.search(simplifier(phrase_originale)):
            lueur, finition = comprehension["attributs"]["lueur"], comprehension["attributs"].get("finition_pierre")
            comprehension["attributs"] = {**attributs_avant, "lueur": lueur}
            if finition:
                comprehension["attributs"]["finition_pierre"] = finition
            comprehension["message"] = ("La pierre brille davantage." if sens_lueur > 0 else "La lueur de la pierre s'adoucit.")
            attributs_avant = {**attributs_avant, "lueur": lueur, "finition_pierre": finition}
        comprehension["compris"] = True
        complet = True
    sceptre.update(comprehension["attributs"])
    sceptre["courbure_manche"] = comprehension['attributs'].get('courbure_manche',0)

    # Réponse rédigée d'après ce qui a vraiment changé (les messages génériques se trompaient de pièce)
    if comprehension["compris"]:
        comprehension["message"] = rediger(phrase_originale, comprehension["message"], attributs_avant,
                                           comprehension["attributs"], premiere_creation=not attributs_avant)

    # 5. Construire la réponse JSON
    reponse = {
        "compris": comprehension["compris"],
        "complet": complet,
        "message": comprehension["message"],
        "dialogue": comprehension.get("dialogue"),
        "creation_cible": comprehension.get('creation_cible'),
        "automatique": comprehension.get('automatique',False),
        "portee_hasard": comprehension.get('portee_hasard'),
        "taille_ambigue": comprehension.get("taille_ambigue", False),
        "corrections": comprehension.get("corrections", []),
        "contexte": {"sans_suggestions":precedent.get('sans_suggestions',False),"derniere_cible": comprehension.get("derniere_cible", precedent.get("derniere_cible")), "attributs": comprehension["attributs"], "intentions": comprehension["intentions"], "gemme_explicite": comprehension.get("gemme_explicite", False)},
        "intentions": {
            "elegant": round(elegant, 2),
            "sombre": round(sombre, 2),
            "puissant": round(puissant, 2)
        },
        "sceptre": sceptre
    }

    return reponse


if __name__ == "__main__":

    phrase = sys.argv[1] if len(sys.argv) > 1 else ""
    contexte = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}

    print(json.dumps(
        repondre(phrase, contexte) if phrase else {"erreur": "Aucune phrase fournie"},
        ensure_ascii=False
    ))
