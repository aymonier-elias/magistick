"""Calcul d'un réseau de neurones (couches linéaires + ReLU) sans PyTorch."""
import math


def calculer(couches, entree):
    for numero, couche in enumerate(couches):
        # Les entrées à zéro ne changent rien au résultat : on les saute
        actives = [(i, x) for i, x in enumerate(entree) if x]
        entree = [
            biais + sum(poids[i] * x for i, x in actives)
            for poids, biais in zip(couche["poids"], couche["biais"])
        ]
        if numero < len(couches) - 1:
            entree = [x if x > 0 else 0.0 for x in entree]
    return entree


def sigmoide(valeurs):
    return [1 / (1 + math.exp(-x)) for x in valeurs]
