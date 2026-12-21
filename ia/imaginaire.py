"""Vocabulaire créatif local : les descriptions deviennent des paramètres bornés."""
import re
from partage import lire_partage
MOTS_INTERDITS_SUPPLEMENTAIRES=set(lire_partage("motsInterditsSupplementaires.json"))
import unicodedata
from difflib import get_close_matches
from couleurs import COULEURS, VARIANTES

THEMES={
 'feu':'feu flamme flammes brasier incendie ardent infernal',
 'air':'air vent brise tornade', 'terre':'terre roche tellurique',
 'eau':'eau ocean oceanique aquatique vague vagues marin mer',
 'nature':'nature ecologie ecolo ecologiste feuille feuilles liane foret printemps',
 'necromancie':'necromancie necromatie neocromatie necromantie zombie zombies mort necromancien tenebres sang',
 'soin':'soin soins sante guerison soigneur',
 'electrique':'electrique electricite eclair eclairs foudre pikachu pikkachu laser',
 'royal':'royal royale royaute princesse couronne couronnes majestueux',
 'nuit':'nuit nuitee nocturne lune etoile etoiles astral',
 'noel':'noel sapin sapins guirlande guirlandes cadeau cadeaux bougie bougies',
 'halloween':'halloween citrouille citrouilles fantome fantomes',
 'paques':'paques oeuf oeufs lapin lapins',
 'fete':'fete fetes crepe crepes galette confetti confettis',
 'hiver':'hiver glace neige givre', 'automne':'automne', 'ete':'ete soleil solaire',
 'magie':'magie magique enchante enchantee sorcier sorciere sortilege sortileges harry potter poudlard hogwarts hermione dumbledore patronus lumos nox accio protego expelliarmus alohomora wingardium leviosa expecto grimoire arcanum lux ignis aqua terra ventus sanitas fulgur tenebrae latin incantation',
}
def caracteres_pointes(t,p,style):
 """Longueur, irrégularité, agressivité ou douceur des piques décrites avec des mots."""
 if style in ('piques','barbeles'):
  if re.search(r'\b(?:longs?|longues?|hauts?|grands?|grandes?)\b',t):p['longueur']=1.6
  if re.search(r'\b(?:courts?|courtes?|petits?|petites?)\b',t):p['longueur']=.6
  if re.search(r'\b(?:fins?|fines?)\b',t):p['epaisseur']=1.4
  if re.search(r'\b(?:epais|epaisses?|gros|grosses?)\b',t):p['epaisseur']=4.5
  if re.search(r'\b(?:agressi\w*|acere\w*|menacant\w*)\b',t):p.update(epaisseur=max(p.get('epaisseur',2.5),3.2),longueur=max(p.get('longueur',1),1.4))
  if re.search(r'\b(?:arrondi\w*|doux|douces?|elegant\w*)\b',t):p['arrondi']=True
 if re.search(r'\b(?:asymetri\w*|irreguli\w*|desordonn\w*)\b',t):p['asymetrie']=.6
 return p
STYLES={
 'guirlandes':'guirlande guirlandes','bougies':'bougie bougies','cadeaux':'cadeau cadeaux','sapins':'sapin sapins','crepes':'crepe crepes','galettes':'galette galettes',
 'oeils':'oeil yeux oeils sauron', 'barbeles':'barbele barbeles epine epines piquant piquants',
 'cristaux':'cristaux cristal incruste incrustes', 'poils':'poilu poilue poils cheveux chevelu',
 'losanges':'losange losanges carre carres carreau carreaux', 'triangles':'triangle triangles triangulaire',
 'anneaux':'cercle cercles rond ronds anneau anneaux', 'etoiles':'etoile etoiles pentagramme',
 'spirale':'spirale spirales fil fils brin brins tige tiges helicoidal torsade',
 'tresse':'tresse tresses tressee entrelace', 'charmes':'charme charmes pendentif pendentifs suspendu suspendus pendent',
 'couronnes':'couronne couronnes',
 'africain':'africain africains africaine africaines', 'americain':'americain americains americaine americaines',
 'russe':'russe russes', 'sculpte':'sculpte sculptee sculpture biscornu biscornue noueux noueuse cisele ciselee relief',
 # Lexique élargi : chaque famille correspond à un ornement réellement modélisé.
 'piques':'pique piques pic pics pointe pointes pointu pointus pointue pointues clou clous dard dards aiguille aiguilles',
 'ecailles':'ecaille ecailles reptile reptilien lezard cotte',
 'flammes':'flamme flammes flammeche flammeches brasier enflamme enflammee',
 'vagues':'vague vagues ondulation ondulations ondule ondulee onde ondes',
 'feuilles':'feuille feuilles feuillage lierre liane lianes vigne vegetal vegetale vegetaux',
 'ossements':'ossement ossements squelette squelettes',
 'eclairs':'eclair eclairs zigzag zigzags',
 'runes':'rune runes runique runiques',
 'soleils':'soleil soleils',
 'citrouilles':'citrouille citrouilles potiron potirons',
 'oeufs':'oeuf oeufs',
}
for _cle,_mots in {'anneaux':'bague bagues bracelet bracelets','spirale':'enroule enroulee enroulement vrille vrilles ressort','tresse':'natte nattes tisse tissee','charmes':'breloque breloques grigri talisman talismans pampille pampilles','cristaux':'strass serti sertis','etoiles':'constellation constellations astre astres','losanges':'damier geometrique geometriques'}.items():
 STYLES[_cle]+=' '+_mots
# Lexique élargi : chaque famille demandée est rattachée au générateur d’ornement qui la dessine.
for _cle,_mots in {'tresse':'entrelacs entrelace entrelaces entrelacee celtique celtiques','feuilles':'racine racines branche branches branchage ronce ronces fleur fleurs floral florale floraux bourgeon bourgeons','anneaux':'chaine chaines chainette maillon maillons','etoiles':'celeste celestes astral astrale','couronnes':'royal royaux royale royales','ossements':'macabre macabres crane cranes','runes':'ancestral ancestraux antique antiques','losanges':'egyptien egyptiens egyptienne egyptiennes hieroglyphe hieroglyphes','barbeles':'ronce epineuse epineux'}.items():
 STYLES[_cle]+=' '+_mots
BOIS={'chene':'#92704c','ebene':'#30252a','acajou':'#873e32','bouleau':'#d7c297','pin':'#c69b60','bambou':'#af9b57','noyer':'#674735','frene':'#b29a73','hetre':'#bb906e','cerisier':'#a5644e','olivier':'#998049','saule':'#b0a183'}
ALIASES={'amincit':'amincis','amincie':'amincis','amincir':'amincis','grossit':'grossis','grossi':'grossis','grossir':'grossis','grossse':'grosse','biscornu':'biscornu','biscornue':'biscornu','biscornus':'biscornu','biscornut':'biscornu','brimlant':'brillant','brilant':'brillant','pikkachu':'pikachu','bluee':'buee','bueu':'buee','neocromatie':'necromancie','necro':'necromancie','pierrre':'pierre','piere':'pierre','runne':'rune','symboll':'symbole','batton':'baton','grandit':'agrandis','agrandit':'agrandis'}
ADJECTIFS='magnifique joli jolie jolies joliement beau belle superbe radieux radieuse monstrueux monstrueuse terrifiant effrayant peur malefique malefiques malefik malephique diabolique demoniaque sinistre biscornu amincis grossis agrandis retrecis diminue reduis grosse grand grande petit petite large mince fine epaisse brillant brillante fluo fluorescent paillettes mat mate sexy degrade bicolore'.split()
VOCAB=set(ADJECTIFS+list(BOIS)+list(ALIASES))
VOCAB.update('pierre pierres gemme gemmes cristal cristaux diamant diamants artefact artefacts baton batons manche manches sceptre sceptres ornement ornements entourage entourages monture montures decoration decorations prenom inscription inscriptions symbole symboles rune runes couleur couleurs hauteur largeur profondeur epaisseur longueur facettes pointes torsion personnalise personnalisee personnalises personnalisees prisme coussin allonge sauvage forme formes anneaux ecailles rouge bleu vert jaune violet orange rose noir blanc cuivre argent dore argente materiau matiere choisis hasard propose propositions suggestions entier entierement taille standard'.split())
VOCAB.update('point points rond ronds pois tache taches trait traits rayure rayures ligne lignes bande bandes horizontal horizontale horizontales vertical verticale verticales diagonal diagonale diagonales'.split())
ALIASES.update({'poin':'point','poins':'points','pionts':'points','rondss':'ronds','rayurre':'rayure','rayurres':'rayures'})
for d in (THEMES,STYLES):
 for v in d.values():VOCAB.update(v.split())

def simple(phrase):
 t=''.join(c for c in unicodedata.normalize('NFD',phrase.lower()) if unicodedata.category(c)!='Mn').replace('œ','oe')
 mots=re.findall(r'[a-z0-9]+',t);corr=[]
 for m in mots:
  c=ALIASES.get(m,m)
  if c==m and len(m)>5 and m not in VOCAB:
   candidats=get_close_matches(m,sorted(VOCAB),n=1,cutoff=.9)
   if candidats:c=candidats[0]
  c=ALIASES.get(c,c)
  c=re.sub(r'^pierr+es?$',lambda m:'pierres' if m[0].endswith('s') else 'pierre',c)
  corr.append(c)
 t=' '.join(corr)
 nombres={'un':'1','deux':'2','trois':'3','quatre':'4','cinq':'5','six':'6','sept':'7','huit':'8','neuf':'9','dix':'10','onze':'11','douze':'12'}
 return re.sub(r'\b(un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze)\b(?=\s+(?:brins?|fils?|tiges?|charmes?|pendentifs?|pierres?|gemmes?|cristaux|cristals?|diamants?|artefacts?))',lambda m:nombres[m[1]],t)

def contient(t,termes):
 return any(re.search(r'\b'+re.escape(m)+r'\b',t) for m in termes.split('|'))

def correspond(t,dictionnaire):
 if dictionnaire is STYLES:
  choix=[(m.start(),cle) for cle,termes in dictionnaire.items() for mot in termes.split() for m in re.finditer(r'\b'+re.escape(mot)+r'\b',t)]
  return max(choix)[1] if choix else None
 for cle,termes in dictionnaire.items():
  if any(re.search(r'\b'+re.escape(m)+r'\b',t) for m in sorted(termes.split(),key=len,reverse=True)):return cle
 return None

def contenu_interdit(phrase):
 brut=''.join(c for c in unicodedata.normalize('NFD',phrase.lower()) if unicodedata.category(c)!='Mn').replace('ß','ss')
 if any(m in MOTS_INTERDITS_SUPPLEMENTAIRES for m in re.findall(r'[a-z]+',brut)):return True
 t=simple(phrase)
 return bool(re.search(r'\b(?:nazis?|nazisme|hitler|negro|negre|bite|penis|zizi|caca|sexe|sexuel|crotte de nez|juif|asexuel)\b',t))

def enrichir(phrase,avant,contexte):
 t=simple(phrase);a=dict(avant);changements={};notes=[]
 cible='monture' if re.search(r'monture|autour (?:de la pierre|du diamant)|entourage de la pierre',t) else 'gravure' if re.search(r'rune|symbole|gravure|prenom|inscription',t) else 'ornement' if re.search(r'ornement|entourage|decoration',t) else 'baton' if re.search(r'(?:baton|manche) en cristal',t) else 'pierre' if re.search(r'\b(pierres?|gemmes?|diamants?|artefacts?|cristaux|cristals?)\b',t) else 'baton' if re.search(r'baton|manche|bois|sceptre',t) else {'couleur':'pierre','couleur_ornements':'ornement','couleur_gravure':'gravure'}.get(contexte.get('derniere_cible'),'pierre')
 if cible=='pierre' and not re.search(r'pierre|gemme|diamant|artefact|cristal',t) and correspond(t,STYLES) not in (None,'cristaux'):cible='ornement'
 theme=correspond(t,THEMES)
 if theme and not re.search(r'\b(?:pierre|gemme|diamant|artefact|cristal|cristaux|ornement|ornements|monture|gravure|rune|runes|symbole|symboles)\b',t):cible='baton'
 if 'nouvel an' in t:theme='fete'
 if 'magie blanche' in t:theme='soin'
 if theme and (cible!='pierre' or re.search(r'fond|ambiance|theme',t)):
  changements['theme_magique']=theme
  changements['effet_element']={'theme':theme,'cible':'manche'}
 if re.search(r'fond|ambiance|arriere plan',t) and theme:changements['theme_fond']=theme
 # Les dimensions relatives restent des dimensions réelles, mémorisées entre les messages.
 ajuster=bool(re.search(r'amincis|grossis|agrandis|retrecis|diminue|reduis|plus (?:grand|grande|gros|grosse|petit|petite|mince|fin|fine|large)|moins (?:grand|grande|gros|grosse|large)|trop (?:gros|grosse|grand|grande)|biscornu',t))
 if cible=='pierre' and ajuster:
  p=dict(avant.get('pierre_personnalisee') or {'hauteur':12,'largeur':6,'profondeur':5,'facettes':12,'forme':avant.get('forme_cristal','diamant'),'pointes':5,'torsion':0})
  if p['forme']=='personnalisee':p['forme']='diamant'
  petit=bool(re.search(r'amincis|retrecis|diminue|reduis|moins|trop|plus (?:petit|mince|fin)',t));facteur=.8 if petit else 1.2
  dimensions=['largeur','profondeur'] if re.search(r'amincis|mince|fin|large',t) else ['hauteur','largeur','profondeur']
  if not 'biscornu' in t:
   for cle in dimensions:p[cle]=round(max(2 if cle=='hauteur' else 1,min(40 if cle=='hauteur' else 24,p[cle]*facteur)),2)
  else:p.update(forme='sauvage',torsion=min(150,p.get('torsion',0)+25),facettes=7)
  changements.update(forme_cristal='personnalisee',pierre_personnalisee=p)
  notes.append('Les proportions de la pierre sont ajustées en conservant ses autres réglages.')
 malefique=bool(re.search(r'\b(?:malefiques?|malefik|malephique|diabolique|demoniaque|sinistre)\b',t)) and not re.search(r'(?:pas|sans|plus)\s+(?:de |une? |la |pierre )*(?:malefique|diabolique|demoniaque|sinistre)',t)
 if cible=='pierre' and malefique:
  changements.update(forme_cristal='sauvage',agressivite_cristal=.88,lueur=.72,finition_pierre='brillant')
  couleur_explicite=any(re.search(r'\b'+re.escape(v)+r'\b',t) for variantes in VARIANTES.values() for v in variantes)
  if not couleur_explicite:changements['couleur']={'nom':'améthyste maléfique','hex':'#60258f','hex2':'#ae2059','mode':'degrade'}
  notes.append('La pierre devient maléfique : facettes irrégulières, pointes acérées et lueur profonde. Sa monture et le manche restent conservés.')
 elif cible=='pierre' and re.search(r'monstrueux|monstrueuse|peur|terrifiant|effrayant',t):
  changements.update(forme_cristal='sauvage',agressivite_cristal=.85,lueur=.65)
 elif cible=='pierre' and re.search(r'magnifique|joli|jolie|superbe|radieux|radieuse|belle',t):
  changements.update(lueur=.9,finition_pierre='brillant')
  if not avant.get('forme_cristal'):changements['forme_cristal']='poire'
 if cible=='pierre' and re.search(r'\brectang(?:ulaire|ulaires|le|les|ulairee|ulair)\b',t):
  changements.update(forme_cristal='rectangle',agressivite_cristal=0)
  notes.append('Les pierres ont une taille rectangulaire à angles biseautés.')
 quantite=re.search(r'\b(\d+)\s+(pierres?|gemmes?|cristaux|cristals?|diamants?|artefacts?)\b',t)
 if quantite and not re.search(r'(?:dans|incrust\w*).{0,15}(?:baton|manche)',t):
  demande=int(quantite[1]);changements['nombre_pierres']=max(1,min(3,demande))
  if quantite[2].startswith('crist'):changements['forme_cristal']='allonge'
  elif avant.get('forme_cristal')=='double':changements['forme_cristal']='diamant'
  if changements['nombre_pierres']==1:notes.append('La pierre devient un cristal allongé.' if changements.get('forme_cristal')=='allonge' else 'La tête porte une seule pierre.')
  else:notes.append(f"La tête comporte {changements['nombre_pierres']} pierres distinctes avec leurs supports adaptés.")
  if demande>3:notes.append('La tête peut porter jusqu’à 3 pierres.')
 if re.search(r'double pierre|double cristal|pierres jumelles',t):changements['nombre_pierres']=2
 if re.search(r'une seule pierre|une pierre unique|1 pierre',t):changements['nombre_pierres']=1
 # Un lexique thématique produit des objets, pas seulement une réponse textuelle.
 sur_le_manche=bool(re.search(r'\b(?:sur|autour d?u?|le long du) (?:le |mon |ce )?(?:baton|manche)\b',t))
 if cible=='ornement' or (theme and theme not in ('feu','eau','soin','nature') and cible=='baton') or (cible=='baton' and (theme not in ('feu','eau','soin','nature') or sur_le_manche) and correspond(t,STYLES) not in (None,'sculpte','cristaux')):
  style=correspond(t,STYLES)
  if not style and theme:style={'feu':'flammes','eau':'vagues','nature':'feuilles','necromancie':'ossements','electrique':'eclairs','noel':'sapins','halloween':'citrouilles','paques':'oeufs','fete':'cadeaux','soin':'feuilles','hiver':'etoiles','automne':'feuilles','ete':'soleils','nuit':'etoiles','magie':'runes'}.get(theme)
  if style and not (style in ('spirale','tresse','anneaux','losanges') and avant.get('type_ornement')==style and not re.search(r'\d+|brin|fils|tiges|sur mesure|personnali',t)):
   p=dict(avant.get('ornement_personnalise') or {});p.update(style=style)
   # Densité et épaisseur décrites avec des mots.
   if re.search(r'\b(?:serre|serres|serree|serrees|dense|denses|beaucoup|nombreux|nombreuses|plein|partout)\b',t):p['densite']=20
   elif re.search(r'\b(?:espace|espaces|espacee|espacees|aere|aeree|quelques|peu de|discret|discrets|discrete)\b',t):p['densite']=6
   if re.search(r'\b(?:fin|fins|fine|fines|delicat|delicats|delicate|delicates|leger|legers)\b',t):p['epaisseur']=1.4
   elif re.search(r'\b(?:epais|epaisse|epaisses|gros|grosse|grosses|massif|massifs|imposant|imposants)\b',t):p['epaisseur']=5
   # Caractère général de l’ornement.
   if re.search(r'\b(?:minimalistes?|sobres?|simples?|discrets?|discretes?)\b',t):p.update(densite=min(p.get('densite',10),6),epaisseur=min(p.get('epaisseur',2.5),1.6))
   if re.search(r'\b(?:complexes?|detailles?|detaillees?|charges?|chargees?|riches?|foisonnants?)\b',t):p.update(densite=max(p.get('densite',10),22),brins=max(p.get('brins',2),3))
   caracteres_pointes(t,p,style)
   for cle,noms in [('brins','brins?|fils?|tiges?'),('pendentifs','charmes?|pendentifs?')]:
    m=re.search(rf'(\d+)\s*(?:{noms})',t)
    if m:
     limite=8 if cle=='pendentifs' else 6
     p[cle]=max(0 if cle=='pendentifs' else 1,min(limite,int(m[1])))
     if int(m[1])>limite:notes.append(f'Maximum : {limite} {cle}.')
   changements.update(type_ornement='personnalise',ornement_personnalise=p)
   notes.append('Les ornements suivent le motif demandé et laissent l’inscription dégagée.')
 if theme=='halloween' and cible!='gravure':
  changements.update(couleur_manche={'nom':'orange ambré','hex':'#e77722'},forme_cristal='citrouille',couleur={'nom':'orange potiron','hex':'#ff842b'})
  if not re.search(r'ornement|motif|sur le manche',t):
   changements['type_ornement']='aucun'
   changements.pop('ornement_personnalise',None)
 if theme=='noel' and cible!='ornement' and not re.search(r'\b(?:sapins?|cadeaux?|bougies?|guirlandes?)\b',t):
  changements.update(theme_magique='noel',type_ornement='anneaux',materiau_ornements='metal',couleur_ornements={'nom':'or doux','hex':'#c6a354'},couleur_manche={'nom':'vert sapin','hex':'#145b42'},couleur={'nom':'rouge rubis','hex':'#c92340'},finition_manche='brillant',finition_pierre='brillant',type_deco_diamant='griffes',couleur_deco_diamant={'nom':'or doux','hex':'#c6a354'})
  changements.pop('ornement_personnalise',None)
  notes.append('Une palette de Noël : vert sapin, pierre rouge rubis et détails dorés fins.')
 if theme=='royal' and not re.search(r'\bcouronnes?\b',t) and cible!='pierre':
  changements.update(theme_magique='royal',type_ornement='anneaux',materiau_ornements='or',
   couleur_ornements={'nom':'or champagne','hex':'#d6b86b'},finition_ornements='poli',
   sculpture_baton=True,courbure_manche=.055,finition_manche='poli')
  if 'type_deco_diamant' not in avant:changements.update(type_deco_diamant='griffes',materiau_deco_diamant='metal',couleur_deco_diamant={'nom':'or champagne','hex':'#d6b86b'})
  notes.append('Le style royal privilégie une silhouette élancée, un manche sculpté, des anneaux ciselés et de fins détails dorés, sans couronnes rapportées.')
 if cible=='baton' and re.search(r'sculpt|biscornu|noueux|tordu',t):changements.update(sculpture_baton=True,courbure_manche=.32)
 if re.search(r'baton (?:en )?cristal|manche (?:en )?cristal',t):changements['materiau']='cristal'
 for bois,hex in BOIS.items():
  if re.search(r'\b'+bois+r'\b',t) and cible!='pierre':changements.update(materiau='bois',essence_bois=bois,couleur_manche={'nom':bois,'hex':hex})
 if cible=='gravure' and re.search(r'latin|sortilege|harry potter|incantation',t):
  mot='Lumos' if 'harry potter' in t or 'lumos' in t else 'Lux Aeterna' if 'latin' in t else 'Arcanum'
  m=re.search(r'[«“\"]([^»”\"]{1,20})[»”\"]',phrase)
  changements.update(type_gravure='prenom',prenom_gravure=m[1] if m else mot)
 # Deux teintes gardées séparément ; « entre » continue de produire une nuance mélangée.
 champs={'pierre':'couleur','ornement':'couleur_ornements','gravure':'couleur_gravure','baton':'couleur_manche','monture':'couleur_deco_diamant'}
 couleurs=[]
 for nom,variantes in VARIANTES.items():
  for v in variantes:
   for m in re.finditer(r'\b'+re.escape(v)+r'\b',t):couleurs.append((m.start(),m.end(),nom))
 couleurs=sorted(set(couleurs));distinct=[]
 for debut,fin,nom in couleurs:
  if all(nom!=c[2] for c in distinct):distinct.append((debut,fin,nom))
 if theme and not distinct and cible in ('baton','ornement','monture'):
  teintes={'feu':('#e94c28','#ffbd49'),'eau':('#1467b8','#6be8ef'),'nature':('#517d3d','#c5d484'),'necromancie':('#502147','#a592ba'),'soin':('#ffffff','#e7edf3'),'electrique':('#ffe63d','#d7f6ff'),'royal':('#bd943c','#e4c7e9'),'nuit':('#353975','#bfc2ee')}
  if theme in teintes:
   c1,c2=teintes[theme];changements[champs[cible]]={'nom':theme,'hex':c1,'hex2':c2,'mode':'degrade'}
 if 'sang' in t and not distinct:changements[champs[cible]]={'nom':'sang','hex':'#931d31'}
 if len(distinct)>=2 and 'entre' not in t:
  c1,c2=distinct[:2];liaison=t[c1[1]:c2[0]]
  if re.fullmatch(r'\s*(?:(?:clair|claire|fonce|foncee)\s+)?(?:et|avec|vers|puis|au|a|en|degrade|/)\s*',liaison) or 'degrade' in t or 'bicolore' in t:
   changements[champs[cible]]={'nom':c1[2]+' et '+c2[2],'hex':COULEURS[c1[2]],'hex2':COULEURS[c2[2]],'mode':'degrade' if 'degrade' in t else 'bicolore'}
 if cible=='ornement' and re.search(r'\bcourb(?:e|es|ees|ee)\b',t):
  changements['type_ornement']='tresse'
  if re.search(r'\bor\b',t) and re.search(r'\bargent(?:e)?\b',t):
   changements.update(materiau_ornements='metal',couleur_ornements={'nom':'or et argent','hex':'#e3b54f','hex2':'#bac7d3','mode':'bicolore'})
   notes.append('Deux lignes courbes tressées habillent le manche en or et en argent.')
 finition=next((v for motif,v in [(r'\bmat(?:e)?\b','mat'),(r'fluo|fluorescen','fluo'),(r'paillette','paillettes'),(r'brillant|radieux|radieuse','brillant'),(r'buee','givre')] if re.search(motif,t)),None)
 if finition:changements[{'pierre':'finition_pierre','baton':'finition_manche','ornement':'finition_ornements','gravure':'finition_gravure','monture':'finition_deco_diamant'}[cible]]=finition
 if theme=='feu' and cible=='baton' and (avant.get('ornement_personnalise') or {}).get('style')=='flammes':
  changements.update(type_ornement='aucun',ornement_personnalise=None)
 if theme=='feu' and cible=='baton':
  notes=['Le manche prend les couleurs des braises. Une fumée s’élève derrière le manche.']+[n for n in notes if n.startswith('Maximum')]
 if not re.search(r'\b(?:pierre|gemme|diamant|monture|gravure)\b',t):
  ambiances=[
   ('pikachu','pikachu',['#ffda24','#161519']),('zombies?','zombie',['#402548','#294832','#222327']),
   ('sauron','sauron',['#211618','#a52d0b','#ffad26']),('laser','laser',['#f5093c','#ff7698']),
   ('sang','sang',['#540c19','#a71331']),('oceanique|aqua','eau',['#0a427a','#3ac8d2']),
   ('buee','brume',['#99b3c8','#e3edf3']),('fulgur|electrique|electricite|foudre','electrique',['#3257ff','#91f6ff']),
   ('ignis|feu','feu',['#e94c28','#ffbd49']),('sanitas|soin|sante','soin',['#ffffff','#e7edf3']),
   ('terra','nature',['#226341','#9cc96e'])]
  for motif,identifiant,tons in ambiances:
   if not re.search(r'\b(?:'+motif+r')\b',t):continue
   if cible in ('ornement','gravure'):break
   palette={'nom':identifiant,'hex':tons[0],'hex2':tons[1],'mode':'degrade'}
   if len(tons)==3:palette.update(hex3=tons[2],mode='tricolore')
   changements.update(couleur_manche=palette,theme_magique=identifiant,effet_element={'theme':identifiant,'cible':'manche'},clignotement=None)
   if identifiant=='feu':changements.update(couleur={'nom':'ambre de feu','hex':'#ff851e'},couleurs_pierres=[])
   if identifiant=='pikachu':changements.update(couleur={'nom':'jaune','hex':'#ffda24'},couleurs_pierres=[])
   if identifiant in ('pikachu','soin') and not re.search(r'ornement|motif',t):
    changements.update(type_ornement='aucun',ornement_personnalise=None)
   if identifiant=='brume':changements['finition_manche']='givre'
   if identifiant=='sauron':changements.update(type_ornement='personnalise',ornement_personnalise={'style':'sauron'},couleur_ornements={'nom':'braise','hex':'#ff9c23'})
   break
  for motif,style in [('piques?|pics?','piques'),('cheveux|chevelu','cheveux'),('cristaux (?:dans|sur|incrustes)','cristaux')]:
   if re.search(r'\b(?:'+motif+r')\b',t):
    changements.update(type_ornement='personnalise',ornement_personnalise=caracteres_pointes(t,{'style':style,'densite':18},style))
    if style=='cheveux':changements.update(effet_element={'theme':'zombie','cible':'manche'},couleur_ornements={'nom':'brun','hex':'#50352e'})
    if style=='cristaux':changements['couleur_ornements']={'nom':'améthyste','hex':'#a073dc'}
  if re.search(r'clignot|alternance lumineuse',t):
   noms=[c[2] for c in distinct][:2] or ['rouge','vert']
   if len(noms)==1:noms.append('blanc')
   changements.update(clignotement=[COULEURS[n] for n in noms],couleur_manche={'nom':' et '.join(noms),'hex':COULEURS[noms[0]]},type_ornement='personnalise',ornement_personnalise={'style':'guirlandes'})
   notes.append('La guirlande alterne entre '+ ' et '.join(noms)+'.')
 style_nomme=sur_le_manche and correspond(t,STYLES) not in (None,'sculpte','cristaux')
 if not style_nomme and contexte.get('cible_description')!='ornement' and not re.search(r'ornement|entourage|decoration|motif|piques?|pics?|cheveux|chevelu|sauron|clignot|cristaux (?:dans|sur|incrust)',t):
  for champ in ['type_ornement','ornement_personnalise','materiau_ornements','couleur_ornements']:
   changements.pop(champ,None)
 return changements,notes,ajuster and cible=='pierre'

