"""Compréhension française locale, indépendante des services et des modèles externes."""
import re
import colorsys
import unicodedata
from difflib import get_close_matches
from couleurs import COULEURS, VARIANTES, reperer_melanges
from dialogue import reconnaitre_suite
from conseils import proposer_conseils, BOIS
from creation_libre import analyser_creation
from commandes import catalogue_vise,preference_suggestions,demande_hasard,generer_hasard
from imaginaire import VOCAB, enrichir, contenu_interdit
from respect import reponse_respect


def simplifier(texte):
    return ''.join(c for c in unicodedata.normalize('NFD', texte.lower())
                   if unicodedata.category(c) != 'Mn')


MATERIAUX = {
    'bois': 'bois chene ebene acajou bouleau pin bambou noyer frene hetre',
    'metal': 'metal metallique acier fer argent or bronze cuivre laiton titane',
    'pierre': 'pierre roche granit granite marbre obsidienne',
}
# Le standard est entre le court et le long ; le long reprend l’ancien standard.
TAILLES_BATON = {'court': 0.95, 'standard': 1.15, 'long': 1.35}
GEMMES = {'saphir': 'bleu', 'rubis': 'rouge', 'emeraude': 'vert',
          'amethyste': 'violet', 'topaze': 'jaune', 'diamant': 'blanc',
          'aigue-marine': 'cyan', 'quartz': 'rose', 'onyx': 'noir',
          'opale':'blanc', 'jade':'vert', 'citrine':'jaune', 'grenat':'rouge', 'turquoise':'cyan'}
STYLES = {
    'elegant': ('elegant elegante raffine raffinee magnifique royal royale majestueux delicat orne',
                'simple sobre rustique minimaliste brut'),
    'sombre': ('sombre obscur obscure tenebreux tenebreuse malefique sinistre',
               'lumineux lumineuse clair claire radieux radieuse lumineux'),
    'puissant': ('puissant puissante imposant imposante dangereux redoutable massif robuste',
                 'faible fragile discret discrete leger legere'),
}
ELEMENTS = {
    'couleur_manche': 'manche manches tige tiges hampe poignee baton batons baguette baguettes',
    'couleur_ornements': 'ornement ornements anneau anneaux decoration decorations gravure gravures',
    'couleur': 'cristal cristaux gemme gemmes artefact artefacts artifact artifacts joyau joyaux saphir rubis emeraude amethyste topaze diamant quartz onyx',
    'couleur_gravure': 'gravure gravures rune runes symbole symboles prenom inscription inscriptions ecriture lettres lettrage',
}
ALIASES = {'jveux': 'je veux', 'jvoudrais': 'je voudrais', 'stp': 'sil te plait',
           'svp': 'sil vous plait', 'bcp': 'beaucoup', 'bleuue': 'bleu',
           'boi': 'bois', 'boit': 'bois', 'saphire': 'saphir', 'sap hir': 'saphir',
           'eleguant': 'elegant', 'batton': 'baton', 'baotn': 'baton', 'artfect': 'artefact', 'artefat': 'artefact',
           'artefacte':'artefact', 'artfact':'artefact', 'arctefact':'artefact', 'artéfact':'artefact',
           'runne': 'rune', 'runnes':'runes', 'symboll': 'symbole', 'prnom': 'prenom', 'prenomm':'prenom', 'sc eptre': 'sceptre'}
LEXIQUE = set('sceptre sceptres baton baguette bleu bois cristal ovale allonge sauvage amas facette'.split())
for groupes in (MATERIAUX.values(), ELEMENTS.values()):
    for groupe in groupes:
        LEXIQUE.update(groupe.split())
for variantes in VARIANTES.values():
    LEXIQUE.update(variantes)
for groupes in STYLES.values():
    for groupe in groupes:
        LEXIQUE.update(groupe.split())
LEXIQUE.update('court courte petit petite standard normal normale moyen moyenne long longue grand grande taille longueur'.split())
LEXIQUE.update(GEMMES)
from demandes_libres import MOTS_CONNUS
LEXIQUE.update(MOTS_CONNUS)
LEXIQUE.update(VOCAB)
MOTIFS = {'ecaille': 'ecailles', 'ecailles': 'ecailles', 'losange': 'losanges', 'losanges': 'losanges', 'anneau': 'anneaux', 'anneaux': 'anneaux', 'spirale': 'spirale', 'spirales': 'spirale', 'tresse': 'tresse', 'tressee': 'tresse'}
LEXIQUE.update(MOTIFS)
DECOS_DIAMANT = {'lunaire': 'lunaire', 'selene': 'lunaire', 'croissant': 'lunaire', 'astral': 'astrale', 'astrale': 'astrale', 'orrery': 'astrale', 'lotus': 'lotus', 'talismans': 'talismans', 'talisman': 'talismans', 'charmes': 'talismans', 'griffe': 'griffes', 'griffes': 'griffes', 'couronne': 'couronne',
                 'halo': 'berceau', 'berceau': 'berceau', 'volute': 'volutes', 'volutes': 'volutes',
                 'aile': 'ailes', 'ailes': 'ailes', 'petale': 'petales', 'petales': 'petales',
                 'cage': 'cage', 'epine': 'epines', 'epines': 'epines', 'ronce': 'epines', 'ronces': 'epines',
                 'filigrane': 'filigrane', 'dentelle': 'filigrane', 'vrille': 'vrilles', 'vrilles': 'vrilles',
                 'lame': 'lames', 'lames': 'lames', 'solaire': 'soleil', 'corne': 'couronne_cornes', 'cornes': 'couronne_cornes', 'cornue': 'couronne_cornes', 'herisse': 'anneau_epines', 'herissee': 'anneau_epines'}
FINITIONS = {'poli': 'poli', 'polie': 'poli', 'brillant': 'poli', 'brillante': 'poli',
             'brosse': 'brosse', 'brossee': 'brosse', 'martele': 'martele', 'martelee': 'martele',
             'mat': 'mat', 'mate': 'mat'}
LEXIQUE.update(DECOS_DIAMANT)
LEXIQUE.update(FINITIONS)
LEXIQUE.update('allongee irregulier facettee deco decoration decorations monture sertissage autour tete quatre texture couleur cuivre bronze'.split())
ALIASES.update({'4griffes': 'quatre griffes', 'grifes': 'griffes', 'griff': 'griffe', 'petal': 'petale'})
LEXIQUE.update('aucun aucune entourage entourages alliage motifs motif enlever retire retirez'.split())
LEXIQUE.update('rune runes symbole symboles magique magiques fantastique fantastiques'.split())
LEXIQUE.update('poire goutte coussin prisme hexagonal artefact artefacts artifact inscriptions ecriture lettrage'.split())
LEXIQUE.update('marquise navette trillion triangulaire octogonale octogone briolette dome cage epine epines ronce ronces filigrane dentelle vrille vrilles'.split())
# Nouvelles tailles de pierre : mot entendu -> identifiant de forme.
FORMES_NOUVELLES = {'trillion': 'trillion', 'triangulaire': 'trillion',
                    'octogonale': 'octogone', 'octogone': 'octogone', 'briolette': 'briolette', 'dome': 'dome'}
LEXIQUE.update('coeur etoile sphere flamme torsion facettes personnalisee personnalise personnalises hauteur largeur profondeur epaisseur branches brins tours pointes pendentifs charmes pierres'.split())
PROTEGES = set('fonce foncee fonces clair claire clairs intensite choisir choisis choisir nuance finale finalement assombrir eclaircir etre doit dois voudrais serait seront changer texture couleur autour entre sous sur je tu il elle nous vous veux voudrais avec sans pas plus moins tres peu un une des de du en et ou mais finalement plutot bonjour salut merci aide pourquoi comment reste change ajoute garde pour moi le la les ce cette non oui faire fait fois soir voir noir'.split())


def niveau_puissance(normalise):
    """0 : aucune puissance demandée, 1 : puissant, 2 : très puissant (animation renforcée)."""
    if re.search(r'\b(?:pas|sans|moins|peu)\s+(?:tres\s+|de\s+)?(?:puissan|surpuissan)',normalise):return 0
    if re.search(r'\b(?:tres|trop|super|ultra|hyper|extremement|vraiment|terriblement|incroyablement|ultimement|immensement)\s*-?\s*(?:tres\s+)?puissan|\bsur-?puissan|\bpuissance\s+(?:maximale|maximum|max|extreme|absolue|ultime|infinie)|\b(?:le|la)\s+plus\s+puissante?\b|\bpuissance\s+(?:a|au)\s+fond\b|\bpuissant(?:e|s|es)?\s+(?:au maximum|a fond)\b',normalise):return 2
    if re.search(r'\b(?:puissant(?:e|s|es)?|puissance)\b',normalise):return 1
    return 0


def normaliser(phrase):
    mots = re.findall(r"[a-z0-9]+(?:-[a-z]+)?", simplifier(phrase))
    resultat, corrections = [], []
    for mot in mots:
        correction = ALIASES.get(mot, mot)
        if correction == mot and mot not in LEXIQUE | PROTEGES and len(mot) >= 4:
            candidats = get_close_matches(mot, sorted(LEXIQUE), n=2, cutoff=0.82)
            if candidats and (len(candidats) == 1 or
                              candidats[0] == mot.rstrip('s')):
                correction = candidats[0]
        if correction != mot:
            corrections.append({'avant': mot, 'apres': correction})
        resultat.extend(correction.split())
    return resultat, corrections


def _analyser_demande_sans_limite(phrase, precedent=None):
    from commandes import demande_recommencer
    if demande_recommencer(phrase):
        suite=re.sub(r'^.*?(?:recommenc\w*|repren\w*\s+[àa]\s+z[ée]ro|repar\w*\s+[àa]\s+z[ée]ro|nouveau sceptre)\s*[,.:;!—-]*\s*','',phrase,flags=re.I).strip()
        suite=re.sub(r'^(?:et|avec)\s+','',suite,flags=re.I)
        if suite and suite!=phrase and re.search(r'pierre|baton|bâton|sceptre|manche|je veux|je voudrais',suite,re.I):
            return analyser_demande(suite,{})
        return {'recommencer':True,'attributs':{},'intentions':{},'message':'Repartons à zéro. Décris ton nouveau sceptre.','compris':False,'corrections':[],'gemme_explicite':False}
    respect=reponse_respect(phrase)
    if respect:
        return {'refus':True,'message':respect,'attributs':dict((precedent or {}).get('attributs',{})),
                'intentions':dict((precedent or {}).get('intentions',{})),'corrections':[],'compris':False,
                'gemme_explicite':bool((precedent or {}).get('gemme_explicite',False))}
    if contenu_interdit(phrase):
        return {'refus':True,'message':'Cette expression n’est pas disponible dans l’atelier. Choisis un autre mot pour ta création.',
                'attributs':dict((precedent or {}).get('attributs',{})),'intentions':dict((precedent or {}).get('intentions',{})),
                'corrections':[],'compris':False,'gemme_explicite':False}
    phrase=re.sub(r'(\d)(?=pierres?\b|gemmes?\b|cristaux\b)',r'\1 ',phrase,flags=re.I)
    r=_analyser_demande(phrase,precedent)
    from personnalisation_ciblee import analyser_personnalisation
    personnalisation=analyser_personnalisation(phrase,(precedent or {}).get('attributs',{}),precedent or {})
    if personnalisation and personnalisation.get('refus'):
        return personnalisation
    if personnalisation:
        from personnalisation_ciblee import appliquer_soin_et_monture
        appliquer_soin_et_monture(phrase,personnalisation)
        from personnalisation_ciblee import completer_gemmes_et_style
        completer_gemmes_et_style(phrase,personnalisation)
        return personnalisation
    if any(r.get(k) for k in ['navigation','preferences_modifiees','dialogue','conseils']):return r
    changements={};notes=[];retouche=False
    parties=re.split(r'\b(?:et|avec)\s+(?=(?:une?|le|la|des|les|mon|ma|deux|trois|quatre|cinq|six|\d+)\s+(?:baton|bâton|manche|pierres?|gemmes?|cristaux|cristals?|ornements?|runes?|symboles?)\b)',phrase,flags=re.I)
    for partie in parties:
        c,n,d=enrichir(partie,r['attributs'],precedent or {});changements.update(c);notes.extend(x for x in n if x not in notes);retouche=retouche or d
    if changements:
        r['attributs'].update(changements);r['compris']=True
        avertissement=r['message'].split('Certaines valeurs',1)[1] if 'Certaines valeurs' in r['message'] else ''
        r['message']=(' '.join(notes) or 'J’ai appliqué ton univers, tes matières et tes finitions à la création.')+(' Certaines valeurs'+avertissement if avertissement else '')
        if retouche:
            r['automatique']=True;r.pop('creation_cible',None)
    from personnalisation_ciblee import couleurs_par_partie
    nuances=couleurs_par_partie(phrase)
    if nuances:
        r['attributs'].update(nuances);r['compris']=True
    from personnalisation_ciblee import couleurs_individuelles
    pierres=couleurs_individuelles(phrase,r['attributs'])
    if pierres:
        r['attributs']['couleurs_pierres']=pierres
        r['attributs']['couleur']=pierres[0]
        r['message']='Les pierres ont chacune leur couleur : '+', '.join(p['nom'] for p in pierres)+'.'
        r['compris']=True
    elif (precedent or {}).get('attributs',{}).get('couleur')!=r['attributs'].get('couleur'):
        r['attributs'].pop('couleurs_pierres',None)
    from personnalisation_ciblee import appliquer_palette_speciale
    appliquer_palette_speciale(phrase,r,precedent or {})
    from personnalisation_ciblee import appliquer_soin_et_monture
    appliquer_soin_et_monture(phrase,r)
    from personnalisation_ciblee import completer_gemmes_et_style
    completer_gemmes_et_style(phrase,r)
    return r

def _analyser_demande(phrase, precedent=None):
    mots, corrections = normaliser(phrase)
    attributs = dict((precedent or {}).get('attributs', {}))
    intentions = dict((precedent or {}).get('intentions', {}))
    if not (precedent or {}).get('_ignorer_commandes'):
        preference=preference_suggestions(phrase)
        if preference is not None:
            return {'attributs':attributs,'intentions':intentions,'preferences_modifiees':True,'sans_suggestions':preference,
                    'message':'D’accord. Je masque les suggestions et les questions à choix. Décris directement ce que tu souhaites modifier.' if preference else 'Les suggestions sont réactivées. Tu peux à nouveau explorer les choix proposés.',
                    'corrections':corrections,'compris':True,'gemme_explicite':bool((precedent or {}).get('gemme_explicite',False))}
        navigation=catalogue_vise(phrase)
        if navigation:
            nom={'forme':'pierres et leurs formes','manche':'ornements du bâton','pierre':'montures autour de la pierre','gravure':'inscriptions','motifsGravure':'runes et symboles','couleurPrecise':'couleurs'}[navigation]
            return {'attributs':attributs,'intentions':intentions,'navigation':navigation,'message':f'Voici le choix des {nom}. Tu peux les essayer avant de valider.', 'corrections':corrections,'compris':True,'gemme_explicite':bool((precedent or {}).get('gemme_explicite',False))}
        portee=demande_hasard(phrase,precedent or {})
        if portee:
            contraintes=analyser_demande(phrase,{'_ignorer_commandes':True,'attributs':{},'intentions':{}})
            explicite=simplifier(phrase)
            if not any(re.search(rf'\b{re.escape(g)}\b',explicite) for g in GEMMES):contraintes['attributs'].pop('gemme',None)
            if not re.search(r'\b(?:diamant|ovale|allongee?|sauvage|brut|amas|poire|goutte|coussin|prisme|etoile|coeur|sphere|flamme|marquise|navette|trillion|triangulaire|octogonale?|briolette|dome)\b',explicite):contraintes['attributs'].pop('forme_cristal',None)
            choix=generer_hasard(portee,attributs)
            attributs.update(choix);attributs.update(contraintes['attributs'])
            return {'attributs':attributs,'intentions':intentions,'automatique':True,'portee_hasard':portee,
                    'message':'J’ai composé ton sceptre de A à Z : taille, matière, couleurs, pierre, ornements, monture et inscription. La création est prête.' if portee=='complet' else 'J’ai choisi une nouvelle variante au hasard et je l’ai appliquée à ton sceptre.',
                    'creation_cible':portee.split('_',1)[1] if portee.startswith('creation_') else None,
                    'corrections':corrections,'compris':True,'gemme_explicite':True,'derniere_cible':{'pierre':'couleur','ornement':'couleur_ornements','monture':'couleur_deco_diamant','gravure':'couleur_gravure'}.get(portee,(precedent or {}).get('derniere_cible','couleur'))}
    creation=None if (precedent or {}).get('_analyse_manche') else analyser_creation(phrase,attributs,(precedent or {}).get('cible_creation'))
    if creation:
        for partie in re.split(r'\b(?:avec|et|portant)\b|[,;]',phrase,flags=re.I):
            simple=simplifier(partie)
            if re.search(r'\b(?:baton|manche|sceptre)\b',simple) and not re.search(r'pierre|gemme|cristal|artefact|diamant|monture|ornement|entourage',simple):
                attributs.update(analyser_demande(partie,{**{k:v for k,v in (precedent or {}).items() if k!='cible_creation'},'_analyse_manche':True})['attributs'])
        attributs.update(creation['attributs'])
        cible=creation['cible']
        return {'attributs':attributs,'intentions':intentions,'creation_cible':cible,
                'message':{'pierre':'Ta pierre est générée à partir de ta description. Vérifie ses dimensions en centimètres et ajuste sa forme, sa couleur ou sa matière dans l’aperçu.', 'ornement':'Tes ornements sont générés sur mesure et suivent le manche. Tu peux ajuster les brins, les tours, l’épaisseur et la matière.', 'monture':'Ta monture est générée autour de la pierre, selon ses dimensions. Tu peux ajuster les branches, leur écartement et les charmes.'}[cible]+(' Certaines valeurs ont été adaptées aux limites de l’atelier : '+', '.join(creation['ajustements'])+'.' if creation['ajustements'] else ''),
                'corrections':corrections,'compris':True,'gemme_explicite':True,'derniere_cible':{'pierre':'couleur','ornement':'couleur_ornements','monture':'couleur_deco_diamant'}[cible]}
    conseil = proposer_conseils(phrase, attributs) if not (precedent or {}).get('sans_suggestions') and not (precedent or {}).get('_ignorer_commandes') else None
    if conseil:
        return {'attributs': attributs, 'intentions': intentions, 'message': conseil['message'],
                'conseils': conseil['propositions'], 'vue_conseillee':conseil.get('vue_conseillee'), 'corrections': corrections, 'compris': True,
                'gemme_explicite': bool((precedent or {}).get('gemme_explicite', False))}
    if attributs.get('type_deco_diamant') == 'halo':
        attributs['type_deco_diamant'] = 'berceau'
    dialogue = reconnaitre_suite(phrase) if attributs else None
    if dialogue:
        return {'attributs': attributs, 'intentions': intentions,
                'message': 'Très bien, ton sceptre est terminé ! Tu peux toujours revenir le modifier.' if dialogue == 'arreter' else 'Bien sûr ! Que souhaites-tu ajouter ou modifier ?',
                'corrections': [], 'compris': True, 'dialogue': dialogue,
                'gemme_explicite': bool((precedent or {}).get('gemme_explicite', False))}
    changements = {}
    taille_ambigue = bool(re.search(r'(?:grand|long|petit|court) (?:mais )?(?:pas trop|pas tres|assez|un peu)|(?:assez|un peu|pas trop) (?:grand|long|petit|court)', ' '.join(mots)))
    if taille_ambigue:
        attributs.pop('taille_baton', None)
    mesure = re.search(r'\b(\d+(?:[.,]\d+)?)\s*(cm|metres?|m)\b', simplifier(phrase))
    mesure_composee = re.search(r'\b(\d)\s*(?:m|metres?)\s*(\d{2})\b', simplifier(phrase))
    if (mesure or mesure_composee) and set(mots) & {'baton', 'sceptre', 'manche', 'taille', 'longueur'} and not taille_ambigue:
        longueur = int(mesure_composee[1])+int(mesure_composee[2])/100 if mesure_composee else float(mesure[1].replace(',', '.')) / (100 if mesure[2] == 'cm' else 1)
        if .5 <= longueur <= 2.5:
            # Tailles réelles indicatives : environ 1,50 m = standard, 1,75 m = long, moins = court.
            classe = 'court' if longueur < 1.4 else 'long' if longueur > 1.62 else 'standard'
            changements.update({'longueur': TAILLES_BATON[classe], 'taille_baton': classe})
    tailles = {'court': 'court', 'courte': 'court', 'petit': 'court', 'petite': 'court', 'mini': 'court', 'minuscule': 'court',
               'miniature': 'court', 'compact': 'court', 'compacte': 'court',
               'long': 'long', 'longue': 'long', 'grand': 'long', 'grande': 'long', 'immense': 'long', 'geant': 'long',
               'geante': 'long', 'gigantesque': 'long', 'enorme': 'long',
               'standard': 'standard', 'normal': 'standard', 'normale': 'standard', 'moyen': 'standard', 'moyenne': 'standard',
               'classique': 'standard', 'intermediaire': 'standard', 'medium': 'standard'}
    texte_taille = ' '.join(mots)
    concerne_baton = bool(set(mots) & {'baton', 'batons', 'sceptre', 'manche', 'tige', 'baguette', 'taille', 'longueur', 'proportion', 'proportions'}) \
        or (precedent or {}).get('cible_question') == 'taille_baton' or (precedent or {}).get('cible_description') in ('taille', 'baton')
    concerne_pierre = bool(set(mots) & {'pierre', 'gemme', 'cristal', 'diamant', 'artefact', 'monture', 'embout'})
    if not taille_ambigue and not concerne_pierre and (concerne_baton or (len(mots) <= 4 and attributs)):
        # Synonymes par expression : « pas grand » = court, « ni petit ni grand » = standard.
        if re.search(r'\b(?:ni (?:trop )?(?:petit|court)e? ni (?:trop )?(?:grand|long)e?|ni (?:trop )?(?:grand|long)e? ni (?:trop )?(?:petit|court)e?|entre les deux|au milieu|juste milieu|taille moyenne|pas (?:tres |trop |si )?(?:petit|court)e?)\b', texte_taille):
            changements.update({'taille_baton': 'standard', 'longueur': TAILLES_BATON['standard']})
        elif re.search(r'\b(?:pas|ni) (?:tres |si )?(?:grand|long)e?\b|\btout petite?\b|\btres (?:petit|court)e?\b', texte_taille):
            changements.update({'taille_baton': 'court', 'longueur': TAILLES_BATON['court']})
    for i, mot in enumerate(mots):
        if mot not in tailles:
            continue
        batons = {'baton', 'batons', 'sceptre', 'sceptres', 'manche', 'tige', 'baguette'}
        pierres = {'cristal', 'cristaux', 'gemme', 'diamant', 'pierre', 'artefact', 'artifact'}
        referent = None
        for direction in (-1, 1):
            for distance in range(1, 5):
                j = i + direction * distance
                if not 0 <= j < len(mots) or mots[j] in ('avec', 'et', 'mais', 'sur'):
                    break
                if mots[j] in batons | pierres:
                    referent = 'baton' if mots[j] in batons else 'pierre'
                    break
            if referent:
                break
        if not taille_ambigue and (referent == 'baton' or (referent is None and len(mots) <= 3 and attributs) or ((precedent or {}).get('cible_question') == 'taille_baton' and referent != 'pierre')):
            prefixe = mots[max(0, i - 3):i]
            if any(m in prefixe for m in ('pas', 'sans', 'ni')):
                continue
            choix = tailles[mot]
            changements.update({'taille_baton': choix, 'longueur': TAILLES_BATON[choix]})
    gemme_explicite = bool((precedent or {}).get('gemme_explicite', False))
    couleur_vers_nom = {v: nom for nom, variantes in VARIANTES.items() for v in variantes}
    melanges, couleurs_consommees = reperer_melanges(mots)
    cible = (precedent or {}).get('cible_question') or (precedent or {}).get('derniere_cible') or 'couleur'
    if cible not in ('couleur', 'couleur_manche', 'couleur_ornements', 'couleur_deco_diamant', 'couleur_gravure'):
        cible = (precedent or {}).get('derniere_cible') or 'couleur'
    derniere_cible = cible
    # Accepte aussi « en bleu les runes » et « du rouge pour mon prénom ».
    referents_gravure = set(ELEMENTS['couleur_gravure'].split())
    autres_referents = set(ELEMENTS['couleur'].split() + ELEMENTS['couleur_manche'].split()) | {'pierre'}
    if set(mots) & referents_gravure and not set(mots) & autres_referents:
        cible = 'couleur_gravure'
    negation = False
    pierre_mentionnee=False
    # Les mots « diamant » dans « décoration autour du diamant » désignent la
    # cible de la monture ; ils ne demandent pas de changer la pierre elle-même.
    marqueurs_deco, references_pierre = set(), set()
    for i, mot in enumerate(mots):
        if mot in DECOS_DIAMANT or mot in ('monture', 'sertissage') or (mot == 'deco' and attributs.get('type_deco_diamant', 'aucun') != 'aucun'):
            marqueurs_deco.add(i)
        if mot in DECOS_DIAMANT or mot in ('decoration', 'decorations', 'deco', 'ornement', 'ornements', 'entourage', 'monture', 'sertissage'):
            for j in range(i + 1, min(len(mots), i + 8)):
                if mots[j] in ('et', 'mais', 'avec'):
                    break
                if mots[j] == 'pierre' and mots[j - 1] == 'en':
                    continue
                if mots[j] in ('diamant', 'cristal', 'gemme', 'pierre', 'tete'):
                    marqueurs_deco.add(i)
                    references_pierre.add(j)
                    break
    # « entourage du bâton » reste la cible, même lorsque « bâton » suit.
    references_manche = set()
    for i, mot in enumerate(mots):
        if mot in ('entourage', 'entourages', 'ornement', 'ornements'):
            for j in range(i + 1, min(len(mots), i + 5)):
                if mots[j] in ('et', 'mais', 'avec', 'soit', 'est'):
                    break
                if mots[j] in ('baton', 'manche', 'tige'):
                    references_manche.add(j)
                    break
    for i, mot in enumerate(mots):
        if i in references_manche:
            continue
        if mot in ('mais', 'finalement', 'plutot', 'avec', 'et'):
            negation = False
        if mot in ('pas', 'sans', 'ni'):
            negation = True
            continue
        if i in couleurs_consommees:
            continue
        if i in references_pierre:
            continue
        for champ, elements in ELEMENTS.items():
            if mot in elements.split():
                cible = champ
        if mot in GEMMES:
            cible = 'couleur'
            pierre_mentionnee=True
        pierre_matiere = mot == 'pierre' and i > 0 and mots[i - 1] == 'en'
        if mot in ('pierre', 'pierres') and not pierre_matiere:
            cible = 'couleur'
            pierre_mentionnee=True
        if mot in ('cristal','cristaux','gemme','gemmes','artefact','artefacts','joyau','joyaux'):
            pierre_mentionnee=True
        if mot in ELEMENTS['couleur_manche'].split() or mot in ('sceptre','sceptres'):
            pierre_mentionnee=False
        if mot in MOTIFS or mot in ('entourage', 'entourages', 'alliage'):
            cible = 'couleur_ornements'
        if mot in ('sceptre', 'sceptres'):
            cible = 'couleur'
        if i in marqueurs_deco:
            cible = 'couleur_deco_diamant'
            prefixe = mots[max(0, i - 4):i]
            retrait = negation or any(m in prefixe for m in ('aucun', 'aucune', 'enlever', 'retire', 'retirez'))
            if retrait:
                changements['type_deco_diamant'] = 'aucun'
            elif mot in DECOS_DIAMANT:
                changements['type_deco_diamant'] = DECOS_DIAMANT[mot]
        if negation:
            continue
        if mot in ('rune', 'runes', 'symbole', 'symboles'):
            nouveau_type = 'runes' if mot.startswith('rune') else 'symboles'
            if attributs.get('type_gravure') != nouveau_type and not any(m in couleur_vers_nom for m in mots):
                changements['motifs_gravure'] = []
                changements['type_gravure'] = nouveau_type
                changements['prenom_gravure'] = ''
            elif not attributs.get('type_gravure'):
                changements['type_gravure'] = nouveau_type
        # La gemme n'est pas un matériau de manche (ex. pierre précieuse).
        for materiau, variantes in MATERIAUX.items():
            if mot in variantes.split() and (mot != 'pierre' or pierre_matiere):
                if cible == 'couleur_deco_diamant':
                    changements['materiau_deco_diamant'] = materiau
                elif cible == 'couleur_ornements':
                    changements['materiau_ornements'] = 'or' if mot == 'or' else materiau
                elif cible=='couleur' and pierre_mentionnee:
                    changements['materiau_pierre']=materiau
                elif cible != 'couleur_gravure':
                    changements['materiau'] = materiau
                    cible = 'couleur_manche'
                    if mot in BOIS:
                        nom, hex_bois = BOIS[mot]
                        changements['essence_bois'] = nom
                        changements['couleur_manche'] = {'nom': nom, 'hex': hex_bois}
        if cible == 'couleur_deco_diamant' and mot in FINITIONS:
            changements['finition_deco_diamant'] = FINITIONS[mot]
        if mot in ('verre','cristal') and i>0 and mots[i-1]=='en' and cible=='couleur' and pierre_mentionnee:
            changements['materiau_pierre']=mot
        if i in melanges:
            derniere_cible = cible
            changements[cible] = melanges[i]
            continue
        if mot in GEMMES:
            changements['gemme'] = mot
            gemme_explicite = True
            changements['couleur'] = {'nom': GEMMES[mot], 'hex': COULEURS[GEMMES[mot]]}
            # Seules ces gemmes ont une taille typique ; les autres gardent la forme actuelle ou tirée au hasard.
            forme_gemme = {'opale':'ovale','jade':'coussin','citrine':'prisme','turquoise':'ovale','diamant':'diamant'}.get(mot)
            if forme_gemme:
                changements['forme_cristal'] = forme_gemme
        if cible == 'couleur_ornements' and mot in ('or', 'dore', 'doree', 'metal', 'metallique', 'argent', 'cuivre'):
            changements['materiau_ornements'] = 'or' if mot in ('or', 'dore', 'doree') else 'metal'
        if mot in couleur_vers_nom:
            nom = couleur_vers_nom[mot]
            changements[cible] = {'nom': nom, 'hex': COULEURS[nom]}
            derniere_cible = cible
            if cible == 'couleur_ornements' and nom != 'dore':
                changements['materiau_ornements'] = 'metal'
            if cible == 'couleur' and mot not in GEMMES and not gemme_explicite:
                changements['gemme'] = next((g for g, c in GEMMES.items() if c == nom), 'cristal')
        if mot in ('fonce', 'foncee', 'fonces', 'clair', 'claire', 'clairs', 'eclaircir', 'assombrir'):
            actuelle = changements.get(cible) or attributs.get(cible)
            if actuelle and re.fullmatch(r'#[0-9a-fA-F]{6}', actuelle.get('hex', '')):
                hex_actuel = actuelle['hex']
                rgb = [int(hex_actuel[j:j+2], 16) / 255 for j in (1, 3, 5)]
                h, l, saturation = colorsys.rgb_to_hls(*rgb)
                clair = mot in ('clair', 'claire', 'clairs', 'eclaircir')
                # Ajustements relatifs bornés : on garde la teinte, même après plusieurs demandes.
                l = min(.76, l + .09) if clair else max(.24, l - .09)
                rgb = colorsys.hls_to_rgb(h, l, saturation)
                hex_nuance = '#' + ''.join(f'{round(c * 255):02x}' for c in rgb)
                changements[cible] = {'nom': actuelle['nom'].replace(' foncé', '').replace(' clair', '') + (' clair' if clair else ' foncé'), 'hex': hex_nuance}
                derniere_cible = cible
        if mot in ('ovale', 'allonge', 'allongee', 'sauvage', 'irregulier', 'brut', 'amas', 'facette', 'facettee', 'poire', 'goutte', 'coussin', 'prisme') and cible != 'couleur_deco_diamant':
            formes = {'goutte':'poire', 'facette': 'diamant', 'facettee': 'diamant', 'allongee': 'allonge', 'irregulier': 'sauvage', 'brut': 'sauvage'}
            if mot in ('facette','facettee') and changements.get('forme_cristal') in ('poire','coussin','prisme'):
                continue
            changements['forme_cristal'] = formes.get(mot, mot)
        if mot in FORMES_NOUVELLES and cible != 'couleur_deco_diamant':
            changements['forme_cristal'] = FORMES_NOUVELLES[mot]
    # Un entourage n'est ajouté que sur demande explicite.
    for i, mot in enumerate(mots):
        if i in marqueurs_deco:
            continue
        prefixe = mots[max(0, i - 3):i]
        for separateur in ('mais', 'avec', 'et'):
            if separateur in prefixe:
                prefixe = prefixe[len(prefixe) - prefixe[::-1].index(separateur):]
        retrait = any(m in prefixe for m in ('sans', 'pas', 'aucun', 'aucune', 'enlever', 'retire', 'retirez'))
        if mot in MOTIFS:
            changements['type_ornement'] = 'aucun' if retrait else MOTIFS[mot]
        elif mot in ('ornement', 'ornements', 'entourage', 'entourages', 'alliage', 'motif', 'motifs') and retrait:
            changements['type_ornement'] = 'aucun'
    for i, mot in enumerate(mots):
        for style, (positifs, negatifs) in STYLES.items():
            if mot in (positifs + ' ' + negatifs).split():
                valeur = 0.85 if mot in positifs.split() else 0.15
                prefixe = mots[max(0, i-3):i]
                for separateur in ('et', 'mais', 'avec'):
                    if separateur in prefixe:
                        prefixe = prefixe[len(prefixe) - prefixe[::-1].index(separateur):]
                if 'pas' in prefixe or 'sans' in prefixe:
                    valeur = 1 - valeur
                elif 'peu' in prefixe:
                    valeur = 0.6 if 'un' in prefixe else 0.25
                intentions[style] = round(valeur, 2)
    attributs.update(changements)
    compris = bool(changements) or intentions != (precedent or {}).get('intentions', {})
    if compris:
        mat = attributs.get('materiau', 'bois')
        mat = {'metal': 'métal'}.get(mat, mat)
        gemme = attributs.get('gemme', 'cristal')
        couleur = attributs.get('couleur', {}).get('nom', 'violet')
        manche = attributs.get('couleur_manche', {}).get('nom')
        description_manche = (f" et un manche dans une teinte {manche}" if manche.startswith('entre ') else f" et un manche de couleur {manche}") if manche else ""
        message = f"Voici ton sceptre en {mat}, avec un {gemme} de couleur {couleur}{description_manche}. Tu peux encore modifier sa couleur, sa matière ou son style."
        if 'couleur_gravure' in changements:
            message += f" La gravure est maintenant de couleur {changements['couleur_gravure']['nom']}."
        if 'type_deco_diamant' in attributs:
            noms_deco = {'aucun': 'aucune décoration', 'griffes': 'quatre griffes', 'couronne': 'une couronne', 'berceau': 'un berceau ajouré', 'volutes': 'des volutes', 'ailes': 'des ailes sculptées', 'petales': 'des pétales', 'lunaire': 'le croissant de Sélène', 'astrale': 'un orrery astral', 'lotus': 'un lotus impérial', 'talismans': 'une couronne aux talismans suspendus', 'cage': 'une cage d’orfèvre', 'epines': 'une couronne d’épines', 'filigrane': 'un filigrane', 'vrilles': 'des vrilles'}
            message += f" Autour de la pierre : {noms_deco.get(attributs['type_deco_diamant'], 'aucune décoration')}."
    elif set(mots) & {'bonjour', 'salut'}:
        message = 'Bonjour ! Décris ton sceptre : sa matière, sa couleur ou sa pierre, par exemple « un sceptre bleu en bois ».'
    else:
        message = "Je n’ai pas compris de nouvelle caractéristique. Précise une matière, une couleur, une gemme ou un style, par exemple « un manche en chêne et un saphir bleu »."
    if not compris and (precedent or {}).get('sans_suggestions'):
        message='Je conserve tes réglages. Indique directement la modification à appliquer.'
    return {'attributs': attributs, 'intentions': intentions,
            'message': message, 'corrections': corrections, 'compris': compris,
            'gemme_explicite': gemme_explicite, 'derniere_cible': derniere_cible, 'taille_ambigue': taille_ambigue}



def _analyser_une_action(phrase, *args, **kwargs):
    import re
    from apprentissage_vocabulaire import reconnaitre_lecon
    lecon = reconnaitre_lecon(phrase)
    if lecon:
        precedent = args[0] if args else kwargs.get('precedent', {})
        return {'attributs': dict((precedent or {}).get('attributs', {})), 'intentions': dict((precedent or {}).get('intentions', {})), 'message': lecon.get('message') or lecon['erreur'], 'compris': True, 'corrections': [], 'gemme_explicite': bool((precedent or {}).get('gemme_explicite')), 'apprentissage_vocabulaire': True}
    avant=(args[0] if args else kwargs.get('precedent')) or {}
    anciens=avant.get('attributs',{})
    if re.search(r'pr[eé]nom',phrase,re.I):
        if anciens.get('type_gravure') in ('runes','symboles'):
            return {'refus':True,'attributs':dict(anciens),'intentions':avant.get('intentions',{}),'compris':False,'message':'Impossible d’ajouter un prénom : des runes ou symboles sont déjà gravés. Choisis Prénom dans Inscriptions pour les remplacer.'}
        nom=re.search(r"pr[eé]nom\s*(?::|=|qui est|sera|est)?\s*[«\"]?([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ ’'-]{0,19})[»\"]?\s*[.!]?\s*$",phrase,re.I)
        if nom and not contenu_interdit(phrase):
            prenom=nom[1].strip()
            if prenom.lower() not in ('dans la barre','sur le baton','sur le bâton'):
                return {'attributs':{**anciens,'type_gravure':'prenom','prenom_gravure':prenom,'motifs_gravure':[]},'intentions':avant.get('intentions',{}),'compris':True,'automatique':True,'message':'Le prénom '+prenom+' est gravé.','derniere_cible':'couleur_gravure'}
    phrase_originale = phrase
    phrase = re.sub(r'\bmagie\s+blanche\b', 'santé', phrase, flags=re.IGNORECASE)
    resultat = _analyser_demande_sans_limite(phrase, *args, **kwargs)
    from composition_creative import appliquer_composition
    appliquer_composition(phrase, resultat, args[0] if args else kwargs.get("precedent"))
    attributs = resultat.get('attributs', {})
    import unicodedata
    normalise=''.join(c for c in unicodedata.normalize('NFD',str(phrase).lower()) if unicodedata.category(c)!='Mn')
    import re
    baton_eau=re.search(r"\b(?:baton|sceptre|spectre|manche)\s+(?:d['’ ]\s*eau|de\s+l['’ ]eau|aquatique|oceanique)\b",normalise)
    if baton_eau and not re.search(r'(?:pas de|sans)\s+(?:baton|sceptre|manche)',normalise):
        attributs['theme_magique']='eau'
        attributs['effet_element']={'theme':'eau','cible':'manche'}
        if not re.search(r'\b(?:pierre|gemme|diamant|cristal)\b',normalise):
            attributs['couleur']={'nom':'bleu aquatique','hex':'#168ed6','hex2':'#84eafa','mode':'degrade'}
            attributs.pop('couleurs_pierres',None)
        resultat['compris']=True
        resultat['message']='Ton sceptre prend les tons de l’eau. Un tourbillon remonte du pied jusqu’à la pierre puis se dissipe.'
    # Le thème global choisit une pierre emblématique, sauf forme explicitement conservée.
    theme_pierre=re.search(r"\b(?:baton|sceptre|spectre|manche)\b[^,;.!]*?\b(feu|sante|nature|soins?)\b",normalise)
    if not theme_pierre:theme_pierre=re.fullmatch(r"\s*(feu|sante|nature|soins?)\s*[.!]?",normalise)
    conserver=re.search(r'garder.*(?:forme|pierre)|conserv.*(?:forme|pierre)|sans changer.*pierre',normalise)
    negation=re.search(r'\b(?:pas|sans)\b[^,;.!]*\b(?:feu|sante|nature|soins?)\b',normalise)
    forme_explicite=re.search(r'\b(?:pierre|gemme|cristal)\s+(?:en forme de\s+)?(?:ovale|brut|allonge|diamant|prisme|cerf|phenix)',normalise)
    if theme_pierre and not (conserver or negation or forme_explicite):
        feu=theme_pierre[1]=='feu'
        resultat['compris']=True
        if feu:
            # Le phénix n’apparaît que si on le demande : un sceptre de feu garde une pierre classique aux couleurs du feu.
            if anciens.get('forme_cristal') in ('cerf_lunaire','phenix','coeur_taille') and attributs.get('forme_cristal') in (None,anciens.get('forme_cristal')):
                attributs['forme_cristal']='diamant'
            if not re.search(r'\b(?:rouge|orange|jaune|rose|bleue?|verte?|violette?|noire?|blanche?|doree?)\b',normalise):
                attributs['couleur']={'nom':'feu','hex':'#e94c28','hex2':'#ffbd49','mode':'degrade'}
                attributs['couleurs_pierres']=[]
            attributs['effet_element']={'theme':'feu','cible':'pierre'}
            resultat['message']=resultat.get('message','')+' La pierre prend les couleurs du feu et s’entoure de fumée.'
        # Santé, nature, soin : la pierre garde sa forme (le cœur est réservé à l’amour).
    # Le cœur taillé n’est proposé que pour un thème d’amour : « sceptre de l’amour », « magie amoureuse »…
    amour=re.search(r"\b(?:amour|amoureu\w*|romanti\w*|saint valentin|valentin)\b",normalise)
    if amour and not conserver and not re.search(r'\b(?:pas|sans)\b[^,;.!]*\b(?:amour|amoureu\w*)',normalise) and not re.search(r'\b(?:pierre|gemme|cristal)\s+(?:en forme de\s+)?(?:ovale|brut|allonge|diamant|prisme|phenix)',normalise):
        attributs['forme_cristal']='coeur_taille'
        resultat['compris']=True
        resultat['message']=(resultat.get('message','')+' La pierre prend la forme d’un cœur taillé.').strip()
    pierre_feu=bool(re.search(r'\b(?:pierre|gemme|cristal)\s+(?:de|du|en)\s+feu\b',normalise)) and not re.search(r'(?:pas de|sans)\s+(?:pierre|gemme|cristal).*feu|garder.*(?:forme|pierre)',normalise)
    if pierre_feu or any(mot in normalise for mot in ('phenix','phoenix','fenix')):
        attributs['forme_cristal']='phenix'
        resultat['compris']=True
        resultat['message']='La pierre prend la forme d’un phénix. Ses ailes suivent la couleur de la pierre.'
    # Montures sculptées dont le nom est aussi une couleur ou un thème (soleil, croissant).
    if re.search(r'\bmonture\s+(?:en forme de\s+|style\s+|facon\s+)?(?:soleil|solaire)\b|\bsoleil royal\b',normalise):
        attributs['type_deco_diamant']='soleil';resultat['compris']=True
    if re.search(r'\bcroissant sylvestre\b',normalise):
        attributs['type_deco_diamant']='croissant';resultat['compris']=True
    # Le cerf lunaire n’est plus proposé : la demande d’un cœur taillé le remplace.
    if re.search(r'\b(?:pierre|gemme|cristal)?\s*(?:en forme de\s+)?coeurs?\s+taill\w*\b|\bcoeur taille\b',normalise):
        attributs['forme_cristal']='coeur_taille'
        resultat['compris']=True
        resultat['message']=(resultat.get('message','')+' La pierre devient un cœur taillé.').strip()
    from palettes_thematiques import appliquer_palettes_thematiques
    appliquer_palettes_thematiques(phrase_originale, resultat, args[0] if args else kwargs.get('precedent'))
    if re.search(r'torsad|entremel',normalise) and re.search(r'ornement|entourage du (?:baton|manche)',normalise) and attributs.get('ornement_personnalise'):
        attributs['ornement_personnalise'].update(style='tresse',brins=2)
    intensite_orage=niveau_puissance(normalise)
    if intensite_orage and not re.search(r'\bmagie\s+noire\b',normalise):
        # La puissance est indépendante de l’univers : un sceptre de feu très puissant reste un sceptre de feu.
        attributs['puissance']=intensite_orage
        univers=attributs.get('theme_magique')
        if univers in (None,'puissance') or (univers==anciens.get('theme_magique') and not re.search(r'\b(?:sceptre|baton|magie)\s+(?:de|d|du|des)\b',normalise)):
            attributs['theme_magique']='puissance'
            attributs['effet_element']={'theme':'puissance','cible':'manche','intensite':intensite_orage}
        resultat['compris']=True
        resultat['message']=resultat.get('message','')+(' Cinq éclairs jaillissent ensemble de la pierre et un faisceau de lumière blanche monte jusqu’au ciel : sa puissance est immense.' if intensite_orage==2 else ' Des éclairs jaillissent de la pierre vers le ciel et le tonnerre gronde pour révéler sa puissance.')
    if not resultat.get('refus'):
        if re.search(r"\b(?:aucune?\s+(?:monture|decoration)|sans\s+(?:monture|decoration)|(?:enleve|retire|supprime)\s+(?:la\s+)?monture)\b",normalise):
            attributs.update(type_deco_diamant='aucun',monture_personnalisee=None,reglages_monture=None)
            resultat.update(compris=True,automatique=True,message=((resultat.get('message','') if re.search(r'\b(?:sceptre|spectre|baton)\b',normalise) and 'monture' not in resultat.get('message','') else '')+' La monture est retirée. La pierre reste en place.').strip())
            resultat.pop('creation_cible',None)
        if re.search(r'\bautre\s+(?:pierre|gemme|cristal)\s+de\s+feu\b',normalise):
            import random
            choix=[f for f in ('diamant','ovale','allonge','sauvage','amas','prisme') if f!=anciens.get('forme_cristal')]
            attributs.update(forme_cristal=random.choice(choix),couleur={'nom':'rouge orangé','hex':'#f04b24','hex2':'#ff9b32','mode':'degrade'},couleurs_pierres=[],effet_element={'theme':'feu','cible':'pierre'})
            resultat.update(compris=True,automatique=True,message='Voici une autre pierre rouge orangé, accompagnée de fumée.')
            resultat.pop('creation_cible',None)
        if re.search(r'\bmagie\s+noire\b',normalise) and not re.search(r'\b(?:sans|pas de)\s+magie noire',normalise):
            intensite_noire=max(1,niveau_puissance(normalise))
            attributs.update(couleur={'nom':'violet foncé dégradé noir','hex':'#5b1a92','hex2':'#050208','mode':'degrade'},couleurs_pierres=[],
                couleur_manche={'nom':'violet-noir pailleté','hex':'#3c1166','hex2':'#09040f','mode':'degrade'},finition_manche='paillettes',
                theme_magique='sombre',puissance=intensite_noire,effet_element={'theme':'puissance','cible':'manche','intensite':intensite_noire,'teinte':'noire'})
            resultat.update(compris=True,message='Magie noire : la pierre passe du violet foncé au noir et le bâton violet-noir se couvre de paillettes. '+('Cinq éclairs jaillissent ensemble de la pierre et un faisceau de lumière blanche monte jusqu’au ciel.' if intensite_noire==2 else 'Des éclairs partent de la pierre vers le ciel et le tonnerre gronde.'))
    from changement_theme import appliquer_changement_theme
    appliquer_changement_theme(phrase_originale, resultat, avant)
    from actions_config import appliquer_univers, embellir_puissance, corriger_coherence, lister_actions
    appliquer_univers(phrase_originale, resultat, avant)
    embellir_puissance(phrase_originale, resultat, avant)
    from retraits import appliquer_retraits
    appliquer_retraits(phrase_originale, resultat, avant)
    from cible_contexte import recentrer_sur_cible
    recentrer_sur_cible(phrase_originale, resultat, avant)
    corriger_coherence(phrase_originale, resultat, avant)
    from nuances_parties import appliquer_nuances_parties
    appliquer_nuances_parties(phrase_originale, resultat, anciens)
    nombre = attributs.get('nombre_pierres')
    if nombre is not None:
        attributs['nombre_pierres'] = max(1, min(3, int(nombre)))
    if attributs.get('couleurs_pierres'):
        attributs['couleurs_pierres'] = attributs['couleurs_pierres'][:3]
    import re
    trop = re.search(r'\b(\d+|quatre|cinq|six|sept|huit|neuf|dix|onze|douze)\s*(?:pierres?|gemmes?|cristaux|saphirs?|rubis|diamants?|emeraudes?|amethystes?|opales?|quartz|topazes?)\b', str(phrase).lower())
    if trop and (not trop[1].isdigit() or int(trop[1]) > 3) and not resultat.get('recommencer'):
        attributs['nombre_pierres'] = 3
        if not re.search(r'maximum|limite|limité|jusqu', resultat.get('message', ''), re.I):
            resultat['message'] = resultat.get('message', '') + ' Le sceptre est limité à 3 pierres pour garder une composition lisible.'
    if not resultat.get('refus'):
        resultat['actions'] = lister_actions(anciens, attributs)
    return resultat


def analyser_demande(phrase, *args, **kwargs):
    """Point d’entrée : analyse complète, puis matières et ambiances de couleurs (demandes_libres.py)."""
    from demandes_libres import appliquer_demandes_libres
    from actions_config import traduire
    precedent = (args[0] if args else kwargs.get('precedent')) or {}
    return appliquer_demandes_libres(traduire(str(phrase)), _analyser_les_actions(phrase, *args, **kwargs), precedent)


def _analyser_les_actions(phrase, *args, **kwargs):
    """Traduit, découpe les demandes multiples en actions, puis les applique dans l’ordre."""
    from actions_config import traduire, decouper_actions, lister_actions
    # « multicolore » et ses variantes donnent le même résultat qu’« arc-en-ciel ».
    phrase = re.sub(r"\b(?:multi[- ]?colou?re?s?|multi[- ]?couleurs?|de toutes les couleurs|toutes les couleurs|iris[ée]e?s?|iridescente?s?|chatoyante?s?)\b", 'arc-en-ciel', str(phrase), flags=re.IGNORECASE)
    phrase = traduire(phrase)
    actions = decouper_actions(phrase)
    if len(actions) < 2:
        return _analyser_une_action(phrase, *args, **kwargs)
    precedent = (args[0] if args else kwargs.get('precedent')) or {}
    contexte = dict(precedent)
    messages, dernier = [], None
    for action in actions:
        r = _analyser_une_action(action, contexte)
        if r.get('refus') or r.get('recommencer') or 'attributs' not in r:
            messages.append(r.get('message', ''))
            continue
        dernier = r
        if r.get('message'):
            messages.append(r['message'])
        contexte = {**contexte, 'attributs': r['attributs'], 'intentions': r.get('intentions', contexte.get('intentions', {})),
                    'gemme_explicite': r.get('gemme_explicite', contexte.get('gemme_explicite', False))}
    if dernier is None:
        return _analyser_une_action(phrase, *args, **kwargs)
    resultat = dict(dernier)
    resultat.update(compris=True, automatique=True, message=' '.join(m for m in messages if m).strip(),
                    actions=lister_actions(precedent.get('attributs') or {}, resultat['attributs']))
    resultat.pop('creation_cible', None)
    return resultat
