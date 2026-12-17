"""Listes communes à l'IA et à l'atelier 3D (source : frontend/src/*.json).

Dans la version livrée avec le site, « npm run site » les copie à côté de ce fichier.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent


def lire_partage(nom):
    fichier = ICI / nom
    if not fichier.exists():
        fichier = ICI.parent / "frontend" / "src" / nom
    return json.loads(fichier.read_text(encoding="utf-8"))
