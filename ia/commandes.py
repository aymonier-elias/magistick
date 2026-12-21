"""Commandes conversationnelles et tirages locaux indépendants du modèle entraîné."""
import re
import random
import unicodedata
from couleurs import COULEURS

def normaliser_commande(texte):
    t=''.join(c for c in unicodedata.normalize('NFD',texte.lower()) if unicodedata.category(c)!='Mn')
    for a,b in [('chooisis','choisis'),('sugestion','suggestion'),('propositon','proposition'),('pierrre','pierre'),('piere','pierre')]:t=t.replace(a,b)
    t=re.sub(r'\bchoisi\b','choisis',t)
    return re.sub(r'\s+',' ',re.sub(r'[^a-z0-9 ]',' ',t)).strip()

def preference_suggestions(phrase):
    t=normaliser_commande(phrase)
    sujets=r'(?:suggestions?|propositions?|choix|questions?|tout ca)'
    if re.search(rf'(?:ne .*?(?:pas|plus)|pas de|plus de|sans|arrete|stop|aucune?|rien de).{{0,35}}{sujets}',t) or re.fullmatch(r'(?:non )?rien de tout ca(?: merci)?',t):return True
    if re.search(r'(?:propose|montre|donne|veux|reprends|reprend).{0,25}(?:a nouveau|encore|de nouveau).{0,20}(?:suggestions|propositions|choix|questions)|(?:reprends|reprend|reactive) (?:les |tes )?(?:suggestions|propositions|questions)',t):return False
    return None

def demande_recommencer(phrase):
    t=normaliser_commande(phrase)
    if re.search(r'\b(?:ne|pas|sans|non)\b',t) and re.search(r'recomm|zero|nouveau sceptre|nouvelle creation',t):return False
    return bool(re.search(r'(?:repren|repar|recomm|repart|recomenc).{0,16}(?:a|de) zero|(?:repren\w*|repart\w*|recommenc\w*|refai\w*).{0,12}(?:depuis|des|du) (?:le )?debut|refai\w*.{0,12}(?:a|de) zero|(?:tout|on|je veux|je voudrais|peux tu|pourrais tu|j aimerais)\s+(?:tout\s+)?recommenc|^recommenc(?:er|e|ons)(?: tout| le sceptre| stp| merci| s il te plait)*$|(?:je veux|je voudrais|j aimerais|on va|peux tu|creer|cree|faire|fais|faisons|commencer)\s+(?:(?:creer|faire|commencer)\s+)?(?:un |une |de |tout )*(?:nouveau sceptre|nouvelle creation|nouveau baton)|^nouveau sceptre$',t))

def catalogue_vise(phrase):
    t=normaliser_commande(phrase)
    demande=re.search(r'(?:remets?|revoir|reaffiche|affiche|montre|voir|retrouver|catalogue|liste).{0,42}(?:tous?|toutes?|les|des|choix|catalogue)',t)
    changement=re.search(r'(?:changer|change|modifi\w*) de (?:pierres?|gemmes?|ornements?|montures?|decorations?)\s*(?:merci|stp|svp)?$',t)
    if not (demande or changement):return None
    if re.search(r'montures?|autour de la pierre|autour du diamant|entourages? de la pierre|decorations? de la pierre',t):return 'pierre'
    if re.search(r'ornements?|entourage du baton|entourage du manche|decorations?',t):return 'manche'
    if re.search(r'couleurs?|teintes?|nuances?',t):return 'couleurPrecise'
    if re.search(r'runes?|symboles?',t):return 'motifsGravure'
    if re.search(r'gravures?|inscriptions?',t):return 'gravure'
    if re.search(r'pierres?|gemmes?|artefacts?|diamants?',t):return 'forme'
    return None

def demande_hasard(phrase,contexte):
    t=normaliser_commande(phrase)
    if re.search(r'\ba a z\b|\ba z\b|en entier|entierement|debut a la fin|occupe toi de tout|fais tout|surprends moi|cree tout|tout le sceptre',t):return 'complet'
    if re.search(r'(?:ne |pas |sans ).{0,10}(?:hasard|aleatoire)|ne choisis pas',t):return None
    if not re.search(r'choisis.{0,30}(?:pour moi|a ma place)|choisis toi|choisis a ma place|(?:donne|propose|fais|genere|cree).{0,22}(?:autre choix|autre proposition|au hasard|aleatoire)|(?:au hasard|aleatoire)|un autre choix',t):return None
    if 'sceptre' in t and re.search(r'autre|nouveau|hasard|aleatoire',t):return 'complet'
    if 'couleur' in t or 'teinte' in t:
        if re.search(r'gravure|rune|symbole|prenom',t):return 'couleur_gravure'
        if re.search(r'manche|baton',t):return 'couleur_manche'
        if re.search(r'monture|autour de la pierre',t):return 'couleur_deco_diamant'
        return 'couleur'
    if re.search(r'monture|autour de la pierre|autour du diamant|decoration de la pierre',t):return 'monture'
    if re.search(r'ornement|entourage du baton|entourage du manche',t):return 'ornement'
    if re.search(r'\bpierres?\b|diamant|gemme|artefact',t):return 'pierre'
    if re.search(r'gravure|rune|symbole|prenom',t):return 'gravure'
    if 'taille' in t:return 'taille'
    if contexte.get('cible_creation'):return 'creation_'+contexte['cible_creation']
    etape=contexte.get('etape_question')
    if etape:return {'forme':'pierre','manche':'ornement','pierre':'monture','aspect':'aspect_monture','taille':'taille','gravure':'gravure','prenom':'gravure','motifsGravure':'gravure','couleurPrecise':contexte.get('cible_question') or 'couleur'}.get(etape,'complet')
    if 'autre choix' in t:return {'couleur':'pierre','couleur_manche':'ornement','couleur_ornements':'ornement','couleur_deco_diamant':'monture','couleur_gravure':'gravure'}.get(contexte.get('derniere_cible'),'complet')
    return 'complet'

FORMES=['diamant','ovale','poire','coussin','prisme','allonge','sauvage','amas','trillion','lune','octogone','dome','briolette']
ORNEMENTS=['aucun','anneaux','spirale','tresse','ecailles','losanges']
MONTURES=['aucun','lunaire','astrale','lotus','talismans','griffes','couronne','berceau','volutes','ailes','petales','cage','epines','filigrane','vrilles','lames','anneau_epines','croissant','soleil','couronne_cornes']
RUNES=['rune-feu','rune-protection','rune-equilibre','rune-lien','rune-croissance','rune-voyage','rune-eveil','rune-destin','rune-glace','rune-foudre','rune-memoire','rune-harmonie']
SYMBOLES=['symbole-soleil','symbole-lune','symbole-etoile','symbole-oeil','symbole-boussole','symbole-lotus','symbole-cristal','symbole-infini','symbole-dragon','symbole-arbre','symbole-triquetra','symbole-aile','symbole-crane','symbole-eclair','symbole-coeur','symbole-epee','symbole-couronne','symbole-plume','symbole-serpent','symbole-flocon','symbole-papillon','symbole-chauve-souris','symbole-toile','symbole-cle','symbole-fleur','symbole-montagne','symbole-vague','symbole-flamme','symbole-goutte','symbole-spirale','symbole-feuille','symbole-alchimie','symbole-mercure','symbole-hexagramme','symbole-geometrique','symbole-sceau']

def completer_au_hasard(attributs,rng=None):
    """Premier sceptre sans précision : pierre, monture et embout tirés au hasard.
    Ne touche qu’aux éléments que la personne n’a pas encore choisis (une monture
    retirée vaut « aucun » et reste donc sans monture)."""
    from personnalisation_ciblee import NOMS_EMBOUT
    rng=rng or random.SystemRandom();ajouts={}
    if not attributs.get('forme_cristal'):
        ajouts['forme_cristal']=rng.choice(FORMES)
    if not attributs.get('type_deco_diamant'):
        ajouts['type_deco_diamant']=rng.choice([m for m in MONTURES if m!='aucun'])
    if not attributs.get('forme_embout'):
        ajouts['forme_embout']=rng.choice([f for f in NOMS_EMBOUT if f!='creation'])
        ajouts['graine_embout']=rng.randint(1,10**6)
    return ajouts

def generer_hasard(portee,precedent=None,rng=None):
    rng=rng or random.SystemRandom();a=precedent or {};r={}
    def choix(valeurs,actuel=None):return rng.choice([v for v in valeurs if v!=actuel] or valeurs)
    def couleur(champ,palette):
        nom=choix(palette,a.get(champ,{}).get('nom'));r[champ]={'nom':nom,'hex':COULEURS[nom]}
    if portee in ('complet','taille'):
        # Création au hasard : proportions standard ; seule une demande de taille au hasard les change.
        taille=choix(['court','standard','long'],a.get('taille_baton')) if portee=='taille' else 'standard';r.update(taille_baton=taille,longueur={'court':.95,'standard':1.15,'long':1.35}[taille])
    if portee in ('complet','pierre'):
        r['forme_cristal']=choix(FORMES,a.get('forme_cristal'))
        couleur('couleur',['bleu','rose','violet','vert','cyan','jaune','orange'])
        r['gemme']=choix(['saphir','diamant','quartz','amethyste','topaze','citrine','grenat','jade','opale','turquoise'],a.get('gemme'))
        r['materiau_pierre']=choix(['cristal','verre','pierre'],a.get('materiau_pierre'))
    if portee=='complet':
        r['materiau']=choix(['bois','metal','pierre'],a.get('materiau'))
        couleur('couleur_manche',['marron','noir','ivoire','cuivre','violet','bleu','rose'])
        r['courbure_manche']=0
    if portee in ('complet','ornement'):
        r['type_ornement']=choix(ORNEMENTS,a.get('type_ornement'))
        r['materiau_ornements']=choix(['or','metal','bois'],a.get('materiau_ornements'))
        couleur('couleur_ornements',['dore','argente','cuivre','ivoire','bleu','violet'])
    if portee in ('complet','monture'):
        r['type_deco_diamant']=choix(MONTURES,a.get('type_deco_diamant'))
    if portee in ('complet','monture','aspect_monture'):
        r['materiau_deco_diamant']=choix(['metal','bois','pierre','verre'],a.get('materiau_deco_diamant'))
        r['finition_deco_diamant']=choix(['poli','brosse','mat','martele'],a.get('finition_deco_diamant'))
        couleur('couleur_deco_diamant',['dore','argente','cuivre','violet','rose','bleu'])
    if portee in ('complet','gravure'):
        type_gravure=choix(['aucune','runes','symboles'],a.get('type_gravure'))
        r.update(type_gravure=type_gravure,prenom_gravure='',motifs_gravure=rng.sample(RUNES if type_gravure=='runes' else SYMBOLES,rng.randint(1,3)) if type_gravure!='aucune' else [])
    if portee.startswith('couleur'):
        couleur(portee,['bleu','rose','violet','vert','cyan','jaune','orange','dore','argente'])
    if portee.startswith('creation_'):
        cible=portee.split('_',1)[1]
        if cible=='pierre':r.update(forme_cristal='personnalisee',gemme='pierre personnalisée',pierre_personnalisee={'forme':choix(['etoile','coeur','sphere','flamme','poire','coussin','prisme'],a.get('pierre_personnalisee',{}).get('forme')),'hauteur':rng.randint(8,20),'largeur':rng.randint(5,12),'profondeur':rng.randint(3,7),'facettes':rng.choice([6,8,12,16]),'pointes':rng.randint(4,7),'torsion':rng.choice([0,20,45,70])})
        elif cible=='ornement':r.update(type_ornement='personnalise',ornement_personnalise={'style':choix(['spirale','tresse','anneaux','ecailles','etoiles'],a.get('ornement_personnalise',{}).get('style')),'tours':rng.randint(3,7),'brins':rng.randint(1,4),'epaisseur':rng.choice([1.5,2,3]),'densite':rng.randint(6,16)})
        else:r.update(type_deco_diamant='personnalisee',monture_personnalisee={'style':choix(['spirales','petales','couronne','orbites','griffes'],a.get('monture_personnalisee',{}).get('style')),'branches':rng.randint(4,9),'hauteur':rng.randint(50,90),'ecartement':rng.randint(110,155),'epaisseur':rng.choice([1.5,2,2.5]),'pendentifs':rng.randint(0,5)})
    return r
