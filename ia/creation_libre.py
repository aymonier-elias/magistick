"""Interprétation locale des créations paramétriques et de leurs dimensions réelles."""
import re
import unicodedata
import colorsys
from couleurs import COULEURS, VARIANTES, reperer_melanges
from commandes import catalogue_vise
from vocabulaire_creatif import trouver_forme
from profils_creatifs import PROFILS

def texte_simple(texte):
    return ''.join(c for c in unicodedata.normalize('NFD',texte.lower()) if unicodedata.category(c)!='Mn').replace('œ','oe')

def catalogue_demande(phrase):
    return catalogue_vise(phrase)=='forme'

def analyser_creation(phrase,attributs,cible_forcee=None):
    t=texte_simple(phrase).replace(',','.').replace('personal','personnal')
    t=re.sub(r"[’']",' ',t)
    t=re.sub(r'\b(?:haute|hauts|hautes|hauter)\b','haut',t)
    nombres={'un':'1','une':'1','deux':'2','trois':'3','quatre':'4','cinq':'5','six':'6','sept':'7','huit':'8','neuf':'9','dix':'10','douze':'12'}
    t=re.sub(r'\b(un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze)\b(?=\s+(?:griffes?|petales?|orbites?|tours?|brins?|branches?|facettes?|pointes?|pendentifs?|charmes?))',lambda m:nombres[m[0]],t)
    # Une dimension de pierre ou une forme inventée suffit ; les retouches
    # suivantes d'une création existante restent également paramétriques.
    creation=bool(re.search(r'personnali|sur mesure|ma propre|mon propre|mes propres|invent',t) or re.search(r'(?:creer|cree|generer|genere)\s+(?:(?:ma|mon|mes|une?|des|propre|nouvelle?)\s+){0,4}(?:pierre|gemme|monture|ornement)',t))
    if re.search(r'monture|autour (?:de |du |de la |du la )?(?:pierre|diamant)|entourage (?:de la |du )?(?:pierre|diamant)',t): cible='monture'
    elif re.search(r'ornement|entourage (?:du |de la )?(?:baton|manche)',t): cible='ornement'
    elif re.search(r'pierre|gemme|cristal|artefact|diamant',t): cible='pierre'
    else: cible=cible_forcee or ('pierre' if trouver_forme(t) and not re.search(r'gravure|ornement|monture|baton|manche|sceptre|spectre|runes?|symboles?',t) else None)
    cible=cible_forcee or cible
    cle={'pierre':'pierre_personnalisee','ornement':'ornement_personnalise','monture':'monture_personnalisee'}.get(cible)
    if not cle: return None
    motif_cible={'pierre':r'\b(?:pierre|gemme|cristal|diamant|artefact)\b','ornement':r'\b(?:ornements?|entourage)\b','monture':r'\b(?:monture|entourage|decoration|couronne)\b'}[cible]
    marqueur=re.search(motif_cible,t)
    if marqueur and cible=='pierre':t=t[marqueur.start():]
    t=re.split(r'\b(?:et|avec|sur|pour)\s+(?:un|une|le|la|mon|ma)\s+(?:baton|manche)\b',t)[0]
    existe=bool(attributs.get(cle)) and attributs.get({'pierre':'forme_cristal','ornement':'type_ornement','monture':'type_deco_diamant'}[cible]) in ('personnalise','personnalisee')
    dimensions=bool(re.search(r'\d+(?:\.\d+)?\s*(?:cm|mm|facettes?|branches?|brins?|tours?)\b',t))
    forme_vocabulaire=trouver_forme(t)
    forme_libre=forme_vocabulaire in ('etoile','coeur','flamme','sphere','crane','sapin','citrouille','oeil','oeil_sauron','rune','lune','soleil','flocon','feuille','chauve_souris','fantome','dragon','papillon','fleur','as_de_pique')
    matiere_demandee=bool(re.search(r'matiere|materiau|\ben\s+(?:bois|metal|pierre|verre|cristal)\b',t))
    if not (re.search(r'torsad|entremel|piques?',t) or (cible=='monture' and re.search(r'spirale|volute|grand|gand',t)) or cible_forcee or creation or (existe and matiere_demandee) or (dimensions and (cible=='pierre' or existe)) or (forme_libre and cible=='pierre')): return None
    p=dict(attributs.get(cle,{}))
    ajustements=[]
    def nombre(noms,defaut,minimal,maximal):
        for nom in noms:
            m=re.search(rf'\b{nom}\b\s*(?:de\s*|:\s*|=\s*)?(\d+(?:\.\d+)?)\s*(?:cm|mm|%)?',t)
            if not m:m=re.search(rf'(\d+(?:\.\d+)?)\s*(?:cm|mm|%)?\s*(?:de |d )?{nom}\b',t)
            if m:
                valeur=float(m[1])
                if 'mm' in m[0] and nom in ('haut','hauteur','large','largeur','profondeur','epais','epaisseur') and cible=='pierre': valeur/=10
                if 'cm' in m[0] and nom=='epaisseur' and cible!='pierre':valeur*=10
                acceptee=round(max(minimal,min(maximal,valeur)),2)
                if acceptee!=valeur:ajustements.append(f'{nom} : {valeur:g} ajusté à {acceptee:g}')
                return acceptee
        try:return round(max(minimal,min(maximal,float(p.get(noms[0],defaut)))),2)
        except (ValueError,TypeError):return defaut
    couleur_cle={'pierre':'couleur','ornement':'couleur_ornements','monture':'couleur_deco_diamant'}[cible]
    matiere_cle={'pierre':'materiau_pierre','ornement':'materiau_ornements','monture':'materiau_deco_diamant'}[cible]
    changements={}
    couleurs=[]
    for nom,variantes in VARIANTES.items():
        for v in variantes:
            for m in re.finditer(rf'\b{re.escape(v)}\b',t):couleurs.append((m.start(),m.end(),nom))
    if couleurs:
        _,fin_couleur,nom=max(couleurs)
        hex_couleur=COULEURS[nom]
        nuance=re.match(r'\s+(clair(?:e)?|fonce(?:e)?)\b',t[fin_couleur:])
        if nuance:
            h,l,s=colorsys.rgb_to_hls(*(int(hex_couleur[i:i+2],16)/255 for i in (1,3,5)))
            l=min(.76,l+.09) if nuance[1].startswith('clair') else max(.24,l-.09)
            hex_couleur='#'+''.join(f'{round(c*255):02x}' for c in colorsys.hls_to_rgb(h,l,s))
            nom+=' clair' if nuance[1].startswith('clair') else ' foncé'
        changements[couleur_cle]={'nom':nom,'hex':hex_couleur}
    melanges,_=reperer_melanges(re.findall(r'[a-z0-9]+',t))
    if melanges:changements[couleur_cle]=melanges[max(melanges)]
    for mot,matiere in [('cristal','cristal'),('verre','verre'),('bois','bois'),('metal','metal'),('acier','metal'),('or','metal'),('pierre','pierre')]:
        if re.search(rf'\ben\s+{mot}\b',t): changements[matiere_cle]=matiere
    if cible=='pierre':
        forme=p.get('forme','prisme')
        for mot,valeur in [('diamant','diamant'),('ovale','ovale'),('allonge','allonge'),('allongee','allonge'),('brut','sauvage'),('poire','poire'),('goutte','poire'),('coussin','coussin'),('prisme','prisme'),('etoile','etoile'),('coeur','coeur'),('flamme','flamme'),('sphere','sphere'),('boule','sphere')]:
            if re.search(rf'\b{mot}\b',t): forme=valeur
        if re.search(r'\b(?:ronde?|arrondie?)\b',t) and not re.search(r'ovale|coeur|etoile|coussin|diamant|poire|goutte|flamme|prisme',t):forme='sphere'
        forme=forme_vocabulaire or forme
        profil=PROFILS.get(forme,{'hauteur':12,'largeur':6,'profondeur':5})
        if forme!=p.get('forme'):
            for dimension_cle in ('hauteur','largeur','profondeur'):p.pop(dimension_cle,None)
        p.update(forme=forme,hauteur=nombre(['hauteur','haut'],profil['hauteur'],2,40),largeur=nombre(['largeur','large'],profil['largeur'],1,24),profondeur=nombre(['profondeur','epaisseur','epais'],profil['profondeur'],1,24),facettes=int(nombre(['facettes'],12,4,32)),torsion=nombre(['torsion'],p.get('torsion',0),-180,180))
        p['pointes']=int(nombre(['pointes','branches'],5,3,12))
        triple=re.search(r'(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(cm|mm)',t)
        if triple:
            for dimension,i,minimum,maximum in [('hauteur',1,2,40),('largeur',2,1,24),('profondeur',3,1,24)]:
                demandee=float(triple[i])/(10 if triple[4]=='mm' else 1)
                p[dimension]=max(minimum,min(maximum,demandee))
                if p[dimension]!=demandee:ajustements.append(f'{dimension} : {demandee:g} ajusté à {p[dimension]:g}')
        elif not re.search(r'haut|large|profondeur|epais',t):
            mesure=re.search(r'\b(\d+(?:\.\d+)?)\s*(cm|mm)\b',t)
            if mesure:
                h=float(mesure[1])/(10 if mesure[2]=='mm' else 1)
                if forme=='sphere':
                    # Une sphère garde la même mesure dans les trois directions.
                    d=max(2,min(24,h));p.update(hauteur=d,largeur=d,profondeur=d)
                    ajustements.append(f'mesure unique interprétée comme un diamètre de {d:g} cm')
                else:
                    p.update(hauteur=max(2,min(40,h)),largeur=max(1,min(24,h*.5)),profondeur=max(1,min(24,h*5/12)))
                    ajustements.append(f'mesure unique interprétée comme une hauteur de {p["hauteur"]:g} cm')
        if re.search(r'\b(?:plate|aplatie)\b',t) and not re.search(r'profondeur|epais',t):p['profondeur']=round(max(1,p['largeur']*.22),2)
        if 'torsad' in t:p['torsion']=75
        changements.update(forme_cristal='personnalisee',gemme='pierre personnalisée')
        changements.setdefault('materiau_pierre',attributs.get('materiau_pierre','cristal'))
    elif cible=='ornement':
        style=p.get('style','spirale')
        for mot in ['spirale','tresse','anneaux','ecailles','etoiles']:
            if mot in t:style=mot
        p.update(style=style,tours=int(nombre(['tours'],4,1,12)),brins=int(nombre(['brins'],2,1,6)),epaisseur=nombre(['epaisseur'],2.5,.8,8),densite=int(nombre(['densite','motifs','anneaux','ecailles','etoiles'],10,3,28)))
        if re.search(r'torsad|entremel',t):p.update(style='tresse',brins=2)
        changements.update(type_ornement='personnalise')
    else:
        style=p.get('style','spirales')
        for mot,valeur in [('griffe','griffes'),('couronne','couronne'),('spirale','spirales'),('volute','spirales'),('petale','petales'),('orbite','orbites')]:
            if mot in t:style=valeur
        p.update(style=style,branches=int(nombre(['branches','griffes','petales','orbites'],6,3,12)),hauteur=nombre(['hauteur'],70,25,110),ecartement=nombre(['ecartement'],125,90,180),epaisseur=nombre(['epaisseur'],2,.8,6),pendentifs=int(nombre(['pendentifs','charmes'],0,0,8)))
        if re.search(r'charmes? (?:qui pendent|suspendus)|pendentifs',t) and not re.search(r'\d+\s*(?:charmes|pendentifs)',t):p['pendentifs']=3
        if re.search(r'piques?|pointes?',t):p.update(style='griffes',pointes=True,hauteur=105 if re.search(r'grand|gand|long',t) else 85)
        if re.search(r'\b(?:grande?|gande?|haute?)\b',t):p.update(hauteur=105,ecartement=145)
        if re.search(r'torsad|entremel',t):p.update(torsade=True)
        changements.update(type_deco_diamant='personnalisee')
    changements[cle]=p
    return {'cible':cible,'attributs':changements,'ajustements':ajustements}
