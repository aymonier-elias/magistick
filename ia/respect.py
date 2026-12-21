"""Réponses aux injures dirigées vers l’assistant ; lexique partagé avec React."""

import re
import unicodedata
from partage import lire_partage

LEXIQUE=lire_partage('lexiqueRespect.json')
MOTIFS=[re.compile(m) for m in LEXIQUE['motifs']]

def reponse_respect(phrase):
    t=''.join(c for c in unicodedata.normalize('NFD',phrase.lower()) if unicodedata.category(c)!='Mn')
    t=re.sub(r'\s+',' ',re.sub(r'[^a-z ]',' ',t)).strip()
    return LEXIQUE['reponse'] if any(m.search(t) for m in MOTIFS) else None
