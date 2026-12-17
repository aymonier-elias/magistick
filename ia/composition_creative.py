"""Dernière passe explicite : chaque composant conserve ses propriétés indépendantes."""
import re
from vocabulaire_creatif import simple, trouver_forme
from couleurs import COULEURS, VARIANTES
NOMBRES={'un':1,'une':1,'deux':2,'trois':3,'quatre':4,'cinq':5,'six':6,'sept':7,'huit':8}
ANCRES=re.compile(r'\b(batons?|manches?|pierres?|gemmes?|diamants?|cristaux|cristals?|artefacts?|ornements?|entourages?|montures?|charmes?|pendentifs?|breloques?|talismans?|piques?|pics?)\b')
def couleur(t):
 candidats=[(m.start(),nom) for nom,vs in VARIANTES.items() for v in vs for m in re.finditer(r'\b'+re.escape(v)+r'\b',t)]
 if not candidats:return None
 nom=max(candidats)[1]
 return {'nom':nom,'hex':COULEURS[nom]}
def appliquer_composition(phrase,resultat,contexte=None):
 if any(resultat.get(k) for k in ['refus','recommencer','navigation','conseils','preferences_modifiees','dialogue']):return
 t=simple(phrase);a=resultat.setdefault('attributs',{});contexte=contexte or {};modifie=False
 if not re.search(r'charmes?|pendentifs?|breloques?|talismans?|piques?|pics?|tete de mort|cranes?|sapins?|citrouill|potiron|cyclope|sauron|glyphes?|flocon|fantome|dragon|papillon|fleur|en forme|ayant la forme|dessines? en',t) and contexte.get('cible_creation')!='pierre':return
 ancres=[]
 for m in ANCRES.finditer(t):
  if m[1]=='pierre' and re.search(r'\ben\s*$',t[max(0,m.start()-4):m.start()]):continue
  if ancres and re.match(r'charme|pendentif|breloque|talisman',ancres[-1][1]):
   liaison=t[ancres[-1].end():m.start()]
   if re.fullmatch(r'piques?|pics?',m[1]):continue
   if re.match(r'pierre|gemme|diamant|cristal',m[1]) and re.search(r'forme|dessin|\ben\s*$',liaison) and not re.search(r'\bet\s+(?:une?|deux|trois|\d+)\s*$',liaison):continue
  ancres.append(m)
 scopes=[]
 for i,m in enumerate(ancres):
  mot=m[1];cible='charmes' if re.match(r'charme|pendentif|breloque|talisman',mot) else 'ornement' if re.match(r'ornement|entourage|piques?|pics?',mot) else 'monture' if mot.startswith('monture') else 'baton' if re.match(r'baton|manche',mot) else 'pierre'
  # Le bâton dans « entourage du bâton » est un complément, pas une nouvelle cible.
  if cible=='baton' and scopes and scopes[-1][0]=='ornement' and re.fullmatch(r'\s*(?:du|de la|de|d un|de mon)?\s*',t[ancres[i-1].end():m.start()]):continue
  fin=ancres[i+1].start() if i+1<len(ancres) else len(t)
  scopes.append((cible,t[m.start():fin],m))
 # Réunit le complément « du bâton » et le reste de sa description.
 for i,(cible,partie,m) in enumerate(scopes):
  fin=scopes[i+1][2].start() if i+1<len(scopes) else len(t)
  partie=t[m.start():fin]
  c=couleur(partie)
  champ={'baton':'couleur_manche','pierre':'couleur','ornement':'couleur_ornements','monture':'couleur_deco_diamant','charmes':'couleur_charmes'}[cible]
  # Les dégradés et mélanges restent confiés aux analyseurs spécialisés.
  if c and not re.search(r'entre|degrade|bicolore|tricolore|multicolore|clair|fonce|\bpas\b|\bsans\b|\bsauf\b',partie):
   a[champ]=c;modifie=True
   if cible=='pierre':a.pop('couleurs_pierres',None)
   if cible=='ornement' and c['nom']!='dore' and a.get('materiau_ornements')=='or':a['materiau_ornements']='metal'
  if cible=='pierre':
   prefixe=t[max(0,m.start()-15):m.start()]
   n=re.search(r'(\d+|un|une|deux|trois|quatre|cinq|six)\s*$',prefixe)
   if n:a['nombre_pierres']=max(1,min(3,int(n[1]) if n[1].isdigit() else NOMBRES[n[1]]));modifie=True
   forme=trouver_forme(partie)
   if forme and (re.search(r'forme|sur mesure|personnali',partie) or forme in ['crane','sapin','citrouille','oeil','oeil_sauron','rune','lune','soleil','flocon','feuille','chauve_souris','fantome','dragon','papillon','fleur','as_de_pique']):
    p=dict(a.get('pierre_personnalisee') or {});p.update(forme=forme)
    for cle,valeur in [('hauteur',12),('largeur',6),('profondeur',4),('facettes',12),('pointes',5),('torsion',0)]:p.setdefault(cle,valeur)
    a.update(forme_cristal='personnalisee',pierre_personnalisee=p,gemme='pierre personnalisée');modifie=True
  if cible=='ornement' and re.search(r'\b(?:piques?|pics?|pointes?|epines?)\b',partie):
   p=dict(a.get('ornement_personnalise') or {});p.update(style='piques');p.setdefault('densite',14);p.setdefault('epaisseur',2.5)
   a.update(type_ornement='personnalise',ornement_personnalise=p);modifie=True
  if cible=='charmes':
   forme=trouver_forme(partie)
   if forme:a['forme_charmes']=forme;modifie=True
   pcle='monture_personnalisee' if any(s[0]=='monture' for s in scopes[:i]) else 'ornement_personnalise'
   p=dict(a.get(pcle) or {});p.setdefault('style','charmes' if pcle.startswith('ornement') else 'griffes')
   n=re.search(r'(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit)\s*$',t[max(0,m.start()-15):m.start()])
   p['pendentifs']=max(0,min(8,int(n[1]) if n and n[1].isdigit() else NOMBRES[n[1]] if n else p.get('pendentifs',3)))
   p['forme_charme']=a.get('forme_charmes',p.get('forme_charme','diamant'));a[pcle]=p
   a['type_ornement' if pcle.startswith('ornement') else 'type_deco_diamant']='personnalise' if pcle.startswith('ornement') else 'personnalisee';modifie=True
 if not ancres and (contexte.get('cible_creation')=='pierre' or resultat.get('creation_cible')=='pierre'):
  forme=trouver_forme(t)
  if forme:
   p=dict(a.get('pierre_personnalisee') or {});p.update(forme=forme)
   a.update(forme_cristal='personnalisee',pierre_personnalisee=p);modifie=True
 if not ancres and resultat.get('creation_cible')=='pierre' and trouver_forme(t):
  avant=contexte.get('attributs',{})
  for cle in ('type_ornement','ornement_personnalise','theme_magique','effet_element','couleur_manche'):
   if cle in avant:a[cle]=avant[cle]
   else:a.pop(cle,None)
 if a.get('forme_cristal')=='personnalisee' and (a.get('pierre_personnalisee') or {}).get('forme')=='oeil_sauron':
  if not couleur(t):a['couleur']={'nom':'ambre de feu','hex':'#ff7b16'}
 if modifie:
  resultat['compris']=True
  if any(s[0]=='charmes' for s in scopes):resultat['message']=resultat.get('message','')+' Les charmes ont leur forme et leur couleur propres, séparées des ornements.'
