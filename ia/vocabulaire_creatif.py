"""Lexique extensible lu depuis CSV, sans entraînement implicite sur les messages."""
import csv, re, unicodedata
from pathlib import Path
from functools import lru_cache

def simple(t):
 return ''.join(c for c in unicodedata.normalize('NFD',str(t).lower().replace('œ','oe')) if unicodedata.category(c)!='Mn').replace('’',' ').replace("'",' ').replace('-',' ')
@lru_cache(maxsize=2)
def _charger(signatures):
 lignes=[]
 for fichier,_ in signatures:
  with Path(fichier).open(encoding='utf-8-sig',newline='') as f:
   lignes.extend((simple(r['expression']),r['canonique']) for r in csv.DictReader(f))
 return sorted(lignes,key=lambda r:len(r[0]),reverse=True)
def lexique():
 fichiers=[Path(__file__).with_name('vocabulaire_creatif.csv'),Path(__file__).with_name('vocabulaire_appris.csv')]
 return _charger(tuple((str(p),p.stat().st_mtime_ns) for p in fichiers if p.exists()))
def trouver_forme(texte):
 t=simple(texte)
 return next((canon for expression,canon in lexique() if re.search(r'(?<!\w)'+re.escape(expression)+r'(?!\w)',t)),None)
