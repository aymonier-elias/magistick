"""Apprentissage explicite et borné de synonymes ; aucun poids neuronal modifié."""
import csv, os, re
from pathlib import Path
from vocabulaire_creatif import lexique, simple, trouver_forme
FICHIER=Path(__file__).with_name('vocabulaire_appris.csv')
def enregistrer_synonyme(expression,canonique,fichier=None):
 expression=simple(expression).strip()
 if not 2<=len(expression)<=70 or not re.fullmatch(r'[a-z0-9 ]+',expression):raise ValueError('Le synonyme doit contenir de 2 à 70 lettres, chiffres ou espaces.')
 if canonique not in {canon for _,canon in lexique()}:raise ValueError('Cette forme ne fait pas partie du catalogue rendu.')
 existant=trouver_forme(expression)
 if existant and existant!=canonique:raise ValueError('Ce mot désigne déjà une autre forme ; le vocabulaire existant est conservé.')
 chemin=Path(fichier) if fichier else FICHIER
 lignes=[]
 if chemin.exists():
  with chemin.open(encoding='utf-8-sig',newline='') as f:lignes=list(csv.DictReader(f))
 if any(r['expression']==expression and r['canonique']!=canonique for r in lignes):raise ValueError('Ce synonyme a déjà une autre définition.')
 if not any(r['expression']==expression for r in lignes):
  lignes.append({'categorie':'forme','canonique':canonique,'libelle':expression,'expression':expression})
  temporaire=chemin.with_suffix('.tmp')
  with temporaire.open('w',encoding='utf-8-sig',newline='') as f:
   w=csv.DictWriter(f,fieldnames=['categorie','canonique','libelle','expression']);w.writeheader();w.writerows(lignes)
  temporaire.replace(chemin)
 return canonique

def reconnaitre_lecon(phrase):
 # Sur le site public, un visiteur ne doit pas changer le vocabulaire des autres
 if os.environ.get('IA_SANS_APPRENTISSAGE'):return None
 t=simple(phrase).strip()
 m=re.fullmatch(r'(?:apprends que|retiens que) (.+?) (?:signifie|veut dire|designe) (.+?)[.!]?',t)
 if not m:m=re.fullmatch(r'quand je dis (.+?) je veux (.+?)[.!]?',t)
 if not m:return None
 canon=trouver_forme(m[2])
 if not canon:return {'erreur':'Je peux apprendre un synonyme pour une forme déjà disponible. Précise sa forme de référence.'}
 try:enregistrer_synonyme(m[1].strip(' "'),canon)
 except ValueError as erreur:return {'erreur':str(erreur)}
 return {'message':f'Je retiens le synonyme « {m[1]} » pour la forme {canon}. Les autres réglages et le vocabulaire existant sont conservés.'}
