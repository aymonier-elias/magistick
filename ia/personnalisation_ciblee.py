"""Descriptions attachées à une partie, sans modifier les autres composants."""
import re
from imaginaire import simple
from couleurs import COULEURS, VARIANTES

# Formes d’embout comprises. Les quatre premières sont dans le menu ; les autres
# sont cachées et apparaissent quand on les décrit ou au hasard.
NOMS_EMBOUT={'griffes':'griffes royales','boule':'boule','lotus':'lotus impérial','reliquaire':'reliquaire torsadé',
 'pointe':'pointe de lance','cristal':'cristal suspendu','etoile':'étoile','croissant':'croissant de lune','spirale':'spirale',
 'cube':'cube sur la pointe','flamme':'flamme','coeur':'cœur','goutte':'goutte','cloche':'bulbe','anneaux':'anneaux empilés',
 'serre':'serre de dragon','crane':'petit crâne','ailes':'ailes','racines':'racines','couronne':'couronne','gemme':'gemme taillée','geometrique':'polyèdre géométrique','trident':'trident','pyramide':'pyramide','lanterne':'lanterne','tulipe':'tulipe','creation':'création unique'}
FORMES_EMBOUT_CACHEES=[f for f in NOMS_EMBOUT if f not in ('griffes','boule','lotus','reliquaire')]
MOTS_EMBOUT=[
 ('trident',r'tridents?|fourches?'),('pyramide',r'pyramides?|pyramida\w*'),('lanterne',r'lanternes?|lampions?|lampes?'),('tulipe',r'tulipes?|corolles?'),
 ('couronne',r'couronnes?|diademes?|tiares?'),('geometrique',r'geometri\w*|polyedr\w*|icosaedr\w*|dodecaedr\w*|hexagon\w*'),
 ('gemme',r'gemmes?|joyaux?|bijou|brillant|pierre precieuse'),
 ('lotus',r'lotus|floral|fleur|fleuri\w*|petales?'),('reliquaire',r'reliquaire|torsad\w*|tresse\w*'),
 ('serre',r'serres?|dragon|patte|talons?'),('griffes',r'griffes?|royale?s?'),
 ('cristal',r'(?:un|une|1|des|en forme de|forme de)\s+(?:cristal|cristaux|quartz|gemme|diamant|prisme)|cristal suspendu|pointe de cristal'),
 ('boule',r'boules?|spheres?|spheriques?|arrondie?s?|ronde?s?|billes?|orbes?|globes?|perles?'),
 ('pointe',r'pointes?|pointue?s?|point|pics?|lances?|coniques?|cones?|aiguilles?|dagues?|epees?|lames?|flech\w*|piques?'),
 ('etoile',r'etoiles?|astres?'),('croissant',r'lunes?|croissants?|lunaires?'),
 ('spirale',r'spirales?|vrilles?|tourbillons?|helices?|coquillages?|escargots?|tire-?bouchon'),
 ('cube',r'cubes?|carree?s?|blocs?|facett\w*|des a jouer'),('flamme',r'flammes?|feu|enflamm\w*'),
 ('coeur',r'coeurs?|amour'),('goutte',r'gouttes?|larmes?|poires?'),
 ('cloche',r'cloches?|domes?|bulbes?|oignons?|coupoles?|toupies?'),('anneaux',r'anneaux|bagues|cercles|empil\w*'),
 ('crane',r'cranes?|tetes? de mort|squelettes?|os'),('ailes',r'ailes?|plumes?|ange'),('racines',r'racines?|branches?|arbres?|lianes?|tentacules?|vegeta\w*|nature\w*'),
]
def comprendre_forme_embout(t,actuelle):
 """Renvoie (forme, graine éventuelle, mot inconnu décrit)."""
 import random
 hasard=re.search(r'\b(?:hasard|aleatoire\w*|surprend\w*|surprise|invente\w*|imagine\w*|cree|creer|creation|createur|creative?|originale?|unique|inedite?|autre forme|forme differente|nouvelle forme|n importe|choisis|propose)\b',t)
 for forme,motif in MOTS_EMBOUT:
  if re.search(r'\b(?:'+motif+r')\b',t):
   return forme,(random.randint(1,10**6) if forme=='racines' else None),None
 # Un style (ancien, mystique, gothique…) n’a pas de modèle fixe : création procédurale stable pour ce style.
 style=re.search(r'\b(ancien\w*|mystique\w*|ancestra\w*|antique\w*|occult\w*|elfique\w*|gothique\w*|baroque\w*|steampunk|celt\w*|tribal\w*)\b',t)
 if style:
  import zlib
  return 'creation',zlib.crc32(style[1].encode())%10**6+1,style[1]
 if hasard:
  if re.search(r'\bcrea\w*|\bcree|\binvent|\bunique|\binedit',t):return 'creation',random.randint(1,10**6),None
  choix=[f for f in FORMES_EMBOUT_CACHEES if f!=actuelle]
  return random.choice(choix),random.randint(1,10**6),None
 # Description d’une forme inconnue : création unique et stable pour ces mots.
 forme_decrite=re.search(r'\b(?:forme|facon|style|allure|genre)\s+(?:de|d|d un|d une|comme)\s+(?:une?\s+|des?\s+|la\s+|le\s+)?([a-z][a-z -]{2,30}?)(?:\s+(?:en|de couleur|avec|et)\b|$)',t) or re.search(r'^(?:je veux |je voudrais |mets? |fais |un embout )?(?:une?|des)\s+([a-z]{4,20})\s*$',t)
 if forme_decrite:
  mot=forme_decrite[1].strip()
  if not any(mot in v for v in VARIANTES.values()) and mot not in ('embout','metal','bois','verre','cristal','pierre','couleur'):
   import zlib
   return 'creation',zlib.crc32(mot.encode())%10**6+1,mot
 return (actuelle if actuelle in NOMS_EMBOUT else 'griffes'),None,''

def analyser_personnalisation(phrase,avant,contexte):
 t=simple(phrase);cible=contexte.get('cible_description')
 # Runes et symboles décrits librement : « 3 symboles, une tête de mort, un éclair et une rune ».
 from gravures_texte import analyser_gravures
 gravure=analyser_gravures(phrase)
 if gravure and gravure[0]=='refus':
  return {'refus':True,'attributs':dict(avant),'intentions':dict(contexte.get('intentions',{})),'compris':False,'message':gravure[2],'corrections':[]}
 if gravure:
  type_gravure,ids,message=gravure
  a=dict(avant);a.update(type_gravure=type_gravure,motifs_gravure=ids,prenom_gravure='')
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':message,'compris':True,'corrections':[],
   'automatique':True,'gemme_explicite':contexte.get('gemme_explicite',False),'derniere_cible':'couleur_gravure'}
 motif=re.search(r'\b(ronds?|pois|points?|petits pois|taches?|traits?|rayures?|lignes?|bandes?)\b',t)
 if motif and (cible in ('baton','manche') or re.search(r'\b(?:baton|manche|sceptre|fond|reste)\b',t)) and not re.search(r'grav|autour (?:de la pierre|du diamant)',t):
  couleurs=sorted((m.start(),m.end(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',t))
  # La couleur placée juste après « ronds/taches » appartient au motif.
  apres=[c for c in couleurs if c[0]>=motif.end() and not re.search(r'\b(?:fond|reste|base|baton|manche|sceptre|pierre|monture)\b',t[motif.end():c[0]])]
  m=apres[0] if apres else next((c for c in reversed(couleurs) if c[1]<=motif.start() and re.fullmatch(r'\s*',t[c[1]:motif.start()])),None)
  if not m:return None
  base=next((c for c in couleurs if c[2]!=m[2]),None)
  a=dict(avant);a['motif_manche']={'type':'taches' if motif[1].startswith('tache') else 'traits' if re.match(r'trait|rayure|ligne|bande',motif[1]) else 'ronds','hex':COULEURS[m[2]]}
  if a['motif_manche']['type']=='traits':
   a['motif_manche']['orientation']='verticale' if re.search(r'vertical|longitudinal',t) else 'diagonale' if re.search(r'diagonal|oblique',t) else 'horizontale'
  for matiere in ['bois','metal','pierre','verre','cristal']:
   if re.search(r'\ben '+matiere+r'\b',t):a['materiau']=matiere
  if base:a['couleur_manche']={'nom':base[2],'hex':COULEURS[base[2]]}
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':'Le manche reçoit le motif coloré demandé, avec une couleur de fond indépendante. Les ornements restent conservés.','compris':True,'corrections':[],'automatique':True,'gemme_explicite':contexte.get('gemme_explicite',False),'derniere_cible':'couleur_manche'}
 # Analyser les descriptions composées avant les raccourcis multicolores.
 morceau=re.search(r'\b(\d+)\s+pierres?\b(.*?)(?=\b(?:avec|entourage|monture|baton|manche)\b|$)',t)
 if morceau:
  noms=[n for _,n in sorted((m.start(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',morceau[2]))]
  nombre=min(3,max(1,int(morceau[1])))
  if len(noms)==nombre:
   a=dict(avant)
   a.update(nombre_pierres=nombre,couleurs_pierres=[{'nom':n,'hex':COULEURS[n]} for n in noms],couleur={'nom':noms[0],'hex':COULEURS[noms[0]]})
   if re.search(r'tord|distord|biscornu|deform',morceau[2]):a['torsion_pierres']=.22 if 'peu' in morceau[2] else .45
   monture=re.search(r'(?:entourage|monture)(.*?)(?=\b(?:baton|manche)\b|$)',t)
   if monture:
    for nom,variantes in VARIANTES.items():
     if any(re.search(r'\b'+re.escape(v)+r'\b',monture[1]) for v in variantes):a['couleur_deco_diamant']={'nom':nom,'hex':COULEURS[nom]};break
    if 'metal' in monture[1]:a['materiau_deco_diamant']='metal'
    if a.get('type_deco_diamant') in (None,'aucun'):a['type_deco_diamant']='griffes'
   if re.search(r'(?:baton|manche).*?multicolore',t):a['couleur_manche']={'nom':'multicolore','hex':'#ff3030','hex2':'#873dff','mode':'arcenciel'}
   return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':'Les '+str(nombre)+' pierres sont '+', '.join(noms)+('. Elles sont légèrement torsadées.' if a.get('torsion_pierres') else '.'),'compris':True,'corrections':[],'automatique':bool(avant),'gemme_explicite':True,'derniere_cible':'couleur'}
 # Changer l'élément d'une pierre est une retouche de son aspect.
 element=re.search(r"\b(?:d |de |en |soit |devienne )(eau|feu)\b",t)
 if element and (re.search(r'\b(?:pierr+es?|gemmes?|diamants?)\b',t) or cible=='pierre') and not re.search(r'\b(?:baton|manche|monture|ornement)\b',t):
  theme=element[1]
  palette={'nom':'eau','hex':'#168ed6','hex2':'#84f5fa','mode':'degrade'} if theme=='eau' else {'nom':'feu','hex':'#fa4621','hex2':'#ffc64b','mode':'degrade'}
  a=dict(avant)
  a.update(effet_element={'theme':theme,'cible':'pierre'},couleur=palette)
  a.pop('couleurs_pierres',None)
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':'La pierre garde sa forme et reçoit un dégradé '+('bleu turquoise.' if theme=='eau' else 'rouge et or.'),'compris':True,'corrections':[],'automatique':True,'gemme_explicite':True,'derniere_cible':'couleur'}
 # Dans une liste, la position de la couleur désigne la pierre.
 nombre=re.search(r'\b(\d+)\s*(?:pierres?|gemmes?|diamants?)\b',t)
 quantite=int(nombre[1]) if nombre else avant.get('nombre_pierres',1)
 noms=[n for _,n in sorted((m.start(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',t))]
 manche_multi=bool(re.search(r'(?:baton|manche)\s+(?:soit\s+)?multicolore',t))
 manche_multi=manche_multi or bool(re.search(r'(?:baton|manche)\s+(?:(?:soit|en|est)\s+)*(?:arc ?en ?ciel)',t))
 variantes={v:n for n,formes in VARIANTES.items() for v in formes}
 termes='|'.join(sorted(variantes,key=len,reverse=True))
 occurrences=re.findall(r'\b(?:une?|1)\s+(?:(?:pierre|gemme|diamant)\s+)?('+termes+r')\b(?:\s+(fluo(?:rescent[e]?)?))?',t)
 if len(occurrences)>=2 and ('pierre' in t or avant.get('nombre_pierres',0)>1 or 'gemme' in t or 'diamant' in t):
  a=dict(avant)
  a['nombre_pierres']=min(3,max(len(occurrences),int(nombre[1]) if nombre else avant.get('nombre_pierres',1)))
  neons={'rose':'#ff08b8','vert':'#45ff08','jaune':'#efff00','orange':'#ff6600','bleu':'#085dff','violet':'#a008ff'}
  pierres=[]
  for variante,fluo in occurrences[:3]:
   nom=variantes[variante]
   pierres.append({'nom':nom+(' fluo' if fluo else ''),'hex':neons.get(nom,COULEURS[nom]) if fluo else COULEURS[nom],**({'finition':'fluo'} if fluo else {})})
  a['couleurs_pierres']=pierres+list(avant.get('couleurs_pierres',[]))[len(pierres):a['nombre_pierres']]
  a['couleur']=dict(pierres[0])
  if manche_multi:a['couleur_manche']={'nom':'arc-en-ciel','hex':'#ff3030','hex2':'#873dff','mode':'arcenciel'}
  message='Les pierres prennent leurs couleurs dans cet ordre : '+', '.join(p['nom'] for p in pierres)+'.'
  if max(len(occurrences),quantite)>3:message+=' Le maximum est de trois pierres.'
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':message,'compris':True,'corrections':[],'automatique':bool(avant),'gemme_explicite':True,'derniere_cible':'couleur'}
 liste=quantite>1 and len(noms)==min(3,quantite) and not re.search(r'degrade|bicolore|tricolore|entre|ornement|monture|gravure',t) and (not re.search(r'baton|manche|sceptre|spectre',t) or manche_multi or (nombre and 'pierre' in t and not re.search(r'baton|manche',t)))
 if liste or manche_multi:
  a=dict(avant);messages=[]
  if nombre:a['nombre_pierres']=min(3,max(1,quantite))
  if liste:
   a['couleurs_pierres']=[{'nom':n,'hex':COULEURS[n]} for n in noms]
   a['couleur']=dict(a['couleurs_pierres'][0])
   messages.append('Les pierres prennent chacune leur couleur : '+', '.join(noms)+'.')
  if manche_multi:
   a['couleur_manche']={'nom':'multicolore','hex':'#ff3030','hex2':'#873dff','mode':'arcenciel'}
   messages.append('Le manche reçoit un dégradé multicolore.')
  if quantite>3:messages.append('Le maximum est de trois pierres.')
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':' '.join(messages),'compris':True,'corrections':[],'automatique':bool(avant),'gemme_explicite':True,'derniere_cible':'couleur_manche' if manche_multi else 'couleur'}
 # Une retouche de teinte conserve la forme et le serti déjà choisis.
 if avant and not re.search(r'manche|baton|monture|ornement|gravure|embout|forme|taille|matiere',t):
  couleurs=couleurs_individuelles(phrase,avant)
  palette=None
  if 'degrade' in t and re.search(r'pierr+es?|gemmes?|diamants?',t):
   occurrences=sorted((m.start(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',t))
   noms=list(dict.fromkeys(n for _,n in occurrences))
   if len(noms)==2:palette={'nom':' et '.join(noms),'hex':COULEURS[noms[0]],'hex2':COULEURS[noms[1]],'mode':'degrade'}
  if couleurs or palette:
   a=dict(avant)
   if palette:
    a['couleur']=palette
    a.pop('couleurs_pierres',None)
    message='Le dégradé '+palette['nom']+' est appliqué aux pierres.'
   else:
    a['couleurs_pierres']=couleurs+list(avant.get('couleurs_pierres',[]))[len(couleurs):]
    message='Les pierres prennent leurs couleurs dans cet ordre : '+', '.join(c['nom'] for c in couleurs)+'.'
   return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':message,'compris':True,'corrections':[],'automatique':True,'gemme_explicite':True,'derniere_cible':'couleur'}
 # Une liste de trois couleurs ne doit pas devenir la dernière teinte seule.
 occurrences=sorted((m.start(),m.end(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',t))
 teintes=[]
 for c in occurrences:
  if all(c[2]!=x[2] for x in teintes):teintes.append(c)
 liste=len(teintes)==3 and all(re.fullmatch(r'\s*(?:(?:et|du|de|la|le|des|couleur|couleurs|clair|claire|fonce|foncee|en|degrade)\s*)*',t[teintes[i][1]:teintes[i+1][0]]) for i in range(2))
 parties=re.findall(r'\b(pierres?|gemmes?|diamants?|montures?|manche|baton|ornements?|gravures?|runes?|embout)\b',t)
 global_sceptre=bool(re.search(r'\b(?:sceptre|spectre)\b|\b(?:mon|ton|le|un) cep\b',t)) and not parties
 if liste and not re.search(r'\b(?:ronds?|taches?|pois|entre)\b',t) and (global_sceptre or len(set(parties))<=1):
  noms=[c[2] for c in teintes];palette={'nom':', '.join(noms),'hex':COULEURS[noms[0]],'hex2':COULEURS[noms[1]],'hex3':COULEURS[noms[2]],'mode':'tricolore'}
  a=dict(avant)
  if global_sceptre:
   a.update(couleur_manche=dict(palette),couleur={'nom':noms[-1],'hex':COULEURS[noms[-1]]},couleur_ornements=dict(palette),couleur_deco_diamant=dict(palette),couleur_embout={'nom':noms[0],'hex':COULEURS[noms[0]]})
   if not a.get('materiau_ornements') or a.get('materiau_ornements')=='or':a['materiau_ornements']='metal'
   for matiere in ['bois','metal','pierre','verre','cristal']:
    if re.search(r'\ben '+matiere+r'\b',t):a['materiau']=matiere
   champ='couleur_manche';message=f"Les trois couleurs sont appliquées au sceptre : {', '.join(noms)} sur le manche, avec une pierre {noms[-1]}."
  else:
   cible='gravure' if re.search(r'gravure|rune',t) else 'monture' if 'monture' in t else 'ornement' if 'ornement' in t else 'baton' if re.search(r'baton|manche',t) else 'embout' if 'embout' in t else 'pierre' if re.search(r'pierre|gemme|diamant',t) else cible or 'pierre'
   champ={'baton':'couleur_manche','pierre':'couleur','gravure':'couleur_gravure','monture':'couleur_deco_diamant','ornement':'couleur_ornements','embout':'couleur_embout'}.get(cible,'couleur')
   a[champ]=palette;message=f"La palette contient bien les trois couleurs : {', '.join(noms)}."
  return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':message,'compris':True,'corrections':[],'automatique':bool(avant),'gemme_explicite':True,'derniere_cible':champ}
 if re.search(r'grav|inscription|dessin|symbole',t):cible='gravure'
 elif re.search(r'embout|pommeau|bout du (?:baton|sceptre)|extremite',t):cible='embout'
 elif re.search(r'\b(?:pierre|gemme|diamant|monture|manche|baton|ornements?)\b',t):
  if not (cible=='gravure' and re.search(r'dragon|princesse',t)):return None
 if not cible and contexte.get('etape_question') in ('gravure','motifsGravure'):cible='gravure'
 a=dict(avant)
 if cible=='gravure':
  motifs={'dragon':'symbole-dragon','princesse':'symbole-princesse','soleil':'symbole-soleil','lune':'symbole-lune','arbre':'symbole-arbre','etoile':'symbole-etoile','lotus':'symbole-lotus','aile':'symbole-aile','cristal':'symbole-cristal','infini':'symbole-infini'}
  selection=sorted((m.start(),identifiant) for mot,identifiant in motifs.items() for m in re.finditer(r'\b'+mot+r's?\b',t))
  ids=list(dict.fromkeys(v for _,v in selection))[:5]
  if not ids:return None
  a.update(type_gravure='symboles',motifs_gravure=ids,prenom_gravure='')
  message='Les motifs demandés sont gravés sur le manche, sans changer les ornements.'
 elif cible=='embout':
  forme,graine,inconnu=comprendre_forme_embout(t,a.get('forme_embout'))
  a['forme_embout']=forme
  if graine is not None:a['graine_embout']=graine
  for nom,variantes in VARIANTES.items():
   if any(re.search(r'\b'+re.escape(v)+r'\b',t) for v in variantes):a['couleur_embout']={'nom':nom,'hex':COULEURS[nom]};break
  for mot,matiere in [('metal','metal'),('verre','verre'),('cristal','cristal'),('bois','bois'),('pierre','pierre')]:
   if re.search(r'\ben\s+'+mot+r'\b',t) or (mot in ('metal','bois','verre') and re.search(r'\b'+mot+r'\b',t)):a['materiau_embout']=matiere
  nom_forme=NOMS_EMBOUT.get(forme,forme)
  if inconnu=='':message='L’embout est personnalisé ; le reste du manche conserve sa couleur et sa matière.'
  elif inconnu:message=f'Je n’ai pas de modèle exact pour « {inconnu} » : j’ai inventé un embout unique inspiré de ta description. Redemande-le pour une autre variante.'
  elif graine is not None and forme=='creation':message='J’ai créé un embout unique, sculpté au hasard. Redemande une création pour en obtenir un autre.'
  elif graine is not None and forme!='racines':message=f'Surprise : l’embout devient « {nom_forme} ». Redemande au hasard pour une autre forme.'
  else:message=f'L’embout prend la forme « {nom_forme} » ; le reste du manche conserve sa couleur et sa matière.'
 else:return None
 return {'attributs':a,'intentions':dict(contexte.get('intentions',{})),'message':message,'compris':True,'corrections':[],
  'automatique':True,'gemme_explicite':contexte.get('gemme_explicite',False),'derniere_cible':'couleur_gravure' if cible=='gravure' else 'couleur_embout'}


def couleurs_par_partie(phrase):
 """Attache les nuances et la fluorescence au nom de pièce le plus proche."""
 t=simple(phrase)
 references=list(re.finditer(r'\b(pierres?|gemmes?|diamants?|artefacts?|baton|manche|sceptre|spectre)\b',t))
 changements={}
 for i,ref in enumerate(references):
  segment=t[ref.end():references[i+1].start() if i+1<len(references) else len(t)]
  segment=re.split(r'\b(?:ornements?|monture|entourage|couronne|griffes?|petales?|lotus|berceau|volutes?|ailes?|gravures?|runes?|symboles?|charmes?|pendentifs?)\b',segment)[0]
  couleurs=sorted((m.start(),nom) for nom,variantes in VARIANTES.items() for v in variantes for m in re.finditer(r'\b'+re.escape(v)+r'\b',segment))
  champ='couleur_manche' if ref[1] in ('baton','manche','sceptre','spectre') else 'couleur'
  finition='finition_manche' if champ=='couleur_manche' else 'finition_pierre'
  if re.search(r'fluo|fluorescen',segment):changements[finition]='fluo'
  # Une nuance composée est une teinte intermédiaire, pas la dernière couleur seule.
  if re.search(r'jaune[ -]+orange[e]?|orange[e]?[ -]+jaune',segment):
   changements[champ]={'nom':'jaune orangé','hex':'#ffb526'}
  elif couleurs and re.search(r'fluo|fluorescen',segment):
   nom=couleurs[0][1];teintes={'rose':'#ff08b8','vert':'#45ff08','jaune':'#efff00','orange':'#ff6600','bleu':'#085dff','violet':'#a008ff'}
   changements[champ]={'nom':nom+' fluo','hex':teintes.get(nom,COULEURS[nom])}
  elif couleurs and len(references)>1:
   noms=list(dict.fromkeys(nom for _,nom in couleurs))
   if len(noms)>=2 and 'entre' not in segment:
    changements[champ]={'nom':' et '.join(noms[:2]),'hex':COULEURS[noms[0]],'hex2':COULEURS[noms[1]],'mode':'degrade' if 'degrade' in segment else 'bicolore'}
   elif 'entre' not in segment:
    nom=couleurs[0][1];changements[champ]={'nom':nom,'hex':COULEURS[nom]}

 if re.search(r'\b(?:sceptre|spectre)\b',t) and len(references)==1 and 'couleur_manche' in changements:
  changements['couleur']=dict(changements['couleur_manche'])
  if changements.get('finition_manche')=='fluo':changements['finition_pierre']='fluo'
 return changements


def couleurs_individuelles(phrase,attributs):
 nombre=attributs.get('nombre_pierres',2 if attributs.get('forme_cristal')=='double' else 1)
 if nombre<2:return []
 variantes={v:nom for nom,formes in VARIANTES.items() for v in formes}
 termes='|'.join(sorted(variantes,key=len,reverse=True))
 motif=r"\b(?:une?|la premiere|la deuxieme|la seconde|la troisieme|l autre|lautre)\s+(?:(?:pierre|gemme|diamant)\s+)?(?:en |de couleur )?("+termes+r")\b"
 noms=re.findall(motif,simple(phrase).replace("’"," ").replace("'"," "))
 return [{'nom':variantes[n],'hex':COULEURS[variantes[n]]} for n in noms[:nombre]] if len(noms)>=2 else []


def appliquer_palette_speciale(phrase,resultat,contexte):
 import random
 t=simple(phrase)
 a=resultat['attributs']
 differentes=re.search(r'couleurs? (?:toutes? )?(?:differentes?|distinctes?|variees?)|differentes? couleurs?|pas (?:les |la )?memes? couleurs?',t)
 if differentes and a.get('nombre_pierres',1)>1:
  noms=random.sample(['rouge','bleu','jaune','vert','orange','violet','rose','cyan','blanc','cuivre'],min(3,a['nombre_pierres']))
  a['couleurs_pierres']=[{'nom':n,'hex':COULEURS[n]} for n in noms]
  a['couleur']=a['couleurs_pierres'][0]
  resultat['message']='Chaque pierre reçoit une couleur différente : '+', '.join(noms)+'.'
  quantite=re.search(r'(\d+) (?:pierres?|gemmes?|diamants?|cristaux)',t)
  if quantite and int(quantite[1])>3:resultat['message']+=' Le maximum est de trois pierres.'
 elif re.search(r'\barc ?en ?ciel\b',t):
  palette={'nom':'arc-en-ciel','hex':'#ff3030','hex2':'#873dff','mode':'arcenciel'}
  cibles=[champ for motif,champ in [('pierre|gemme|diamant|artefact','couleur'),('manche|baton','couleur_manche'),('ornement','couleur_ornements'),('monture','couleur_deco_diamant'),('gravure|rune','couleur_gravure')] if re.search(motif,t)]
  if not cibles:cibles=['couleur','couleur_manche'] if 'sceptre' in t else [contexte.get('cible_question') or 'couleur']
  for champ in cibles:a[champ]=dict(palette)
  if 'couleur' in cibles:a.pop('couleurs_pierres',None)
  resultat['message']='Le dégradé arc-en-ciel est appliqué.'+(' La limite est de trois pierres.' if '3 pierres' in resultat.get('message','') and 'Maximum' in resultat['message'] else '')
 else:return
 resultat['compris']=True


def appliquer_soin_et_monture(phrase,resultat):
 t=simple(phrase)
 a=resultat['attributs']
 notes=[]
 # Le nom de la pierre dans « autour de la pierre » désigne la monture.
 clauses=re.split(r'\b(?:avec|et)\s+(?=(?:une?|le|la|mon|ma)\b)|[,;]',t)
 for clause in clauses:
  monture=bool(re.search(r'entourage|monture|serti|decoration autour',clause))
  if monture and re.search(r'\b(?:en or|dore|doree)\b',clause) and not re.search(r'sans|aucun|pas d',clause):
   a.update(materiau_deco_diamant='metal',couleur_deco_diamant={'nom':'or','hex':'#d4af37'})
   if a.get('type_deco_diamant') in (None,'aucun'):a['type_deco_diamant']='griffes'
   notes.append('La monture est en or.')
  if monture and not re.search(r'\b(?:sans|aucun|aucune|pas)\b',clause):
   couleurs_monture=[nom for nom,variantes in VARIANTES.items() if any(re.search(r'\b'+re.escape(v)+r'\b',clause) for v in variantes)]
   if couleurs_monture and a.get('couleur_deco_diamant'):
    if a.get('type_deco_diamant') in (None,'aucun'):
     a['type_deco_diamant']='griffes'
     a.setdefault('materiau_deco_diamant','metal')
    notes.append('La monture prend la couleur '+a['couleur_deco_diamant'].get('nom','demandée')+'.')
  if monture:continue
  blanche='magie blanche' in clause
  soin=bool(re.search(r'\b(?:sante|soins?|guerison)\b',clause))
  if not (blanche or soin):continue
  pierre=bool(re.search(r'\b(?:pierres?|gemmes?|diamants?)\b',clause))
  manche=bool(re.search(r'\b(?:baton|manche|sceptre|scetre)\b',clause))
  champ='couleur' if pierre or not manche else 'couleur_manche'
  a[champ]={'nom':'magie blanche','hex':'#ffffff'} if blanche else {'nom':'vert de santé','hex':'#42d887'}
  if champ=='couleur':a.pop('couleurs_pierres',None)
  a['effet_element']={'theme':'soin','cible':'pierre' if champ=='couleur' else 'manche'}
  notes.append(('La pierre' if champ=='couleur' else 'Le manche')+(' est blanche.' if blanche else ' est vert de santé.'))
 if notes:
  resultat['compris']=True
  resultat['message']=' '.join(notes)


def completer_gemmes_et_style(phrase,resultat):
 t=simple(phrase)
 a=resultat['attributs']
 gemmes={'saphir':('#3282ff','diamant'),'rubis':('#e82942','ovale'),'emeraude':('#35bf79','rectangle'),'amethyste':('#9a59d9','prisme'),'opale':('#e4eaff','ovale'),'diamant':('#e4f8ff','diamant'),'quartz':('#e4bbd8','prisme'),'topaze':('#eab746','rectangle')}
 m=re.search(r'\b(\d+|deux|trois|quatre|cinq|six)\s*('+ '|'.join(gemmes)+r')s?\b',t)
 notes=[]
 if m:
  n=int(m[1]) if m[1].isdigit() else {'deux':2,'trois':3,'quatre':4,'cinq':5,'six':6}[m[1]]
  teinte,forme=gemmes[m[2]]
  portion=re.split(r'\b(?:baton|manche|ornement|monture|entourage)\b',t[m.end():])[0]
  explicites=[(c.start(),nom) for nom,vs in VARIANTES.items() for v in vs for c in re.finditer(r'\b'+re.escape(v)+r'\b',portion)]
  cnom=sorted(explicites)[0][1] if explicites else None
  a.update(nombre_pierres=min(3,max(1,n)),gemme=m[2],couleur={'nom':cnom,'hex':COULEURS[cnom]} if cnom else {'nom':m[2],'hex':teinte})
  a.pop('couleurs_pierres',None)
  if not re.search(r'rectang|ovale|poire|coeur|sphere|tordu|forme|allonge',t):a['forme_cristal']=forme
  notes.append(str(a['nombre_pierres'])+' '+m[2]+'s ornent le sceptre.')
  if n>3:notes.append('Le maximum est de trois pierres.')
 if re.search(r'\b(?:sceptre|spectre|baton|manche)\b.*?\b(?:multicolore|arc en ciel)\b',t):
  a['couleur_manche']={'nom':'arc-en-ciel','hex':'#ff3030','hex2':'#873dff','mode':'arcenciel'}
  notes.append('Le manche reçoit un dégradé arc-en-ciel.')
 if re.search(r'\bornements?\b',t) and not re.search(r'ornements? autour (?:de la pierre|du diamant)',t):
  if a.get('type_ornement') in (None,'aucun') and not re.search(r'sans|aucun|pas d',t):
   a.update(type_ornement='tresse',materiau_ornements='metal',ornements=.4)
   notes.append('Un ornement tressé suit le manche.')
 if m and re.search(r'ornement',t):
  a.setdefault('sculpture_baton',True)
 if notes:
  resultat['compris']=True
  resultat['message']=' '.join(notes)
