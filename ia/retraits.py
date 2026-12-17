"""Négations et retraits : « je ne veux pas de piques sur le bâton », « enlève la monture »…

Appliqué après l’analyse : un élément refusé est retiré même si une autre règle
l’avait ajouté ou conservé. Les couleurs refusées (« pas rouge mais bleu ») restent
gérées par l’analyse des couleurs.
"""
import re
import unicodedata

NEGATION = (r"(?:\bsauf|\bexcepte|\bhormis|\bne\s+(?:\w+\s+){0,2}?(?:pas|plus)|\bn\s+(?:\w+\s+){0,2}?(?:pas|plus)|\bpas|\bsans|\baucune?s?|\bni|"
            r"\benlev\w*|\bretir\w*|\bsupprim\w*|\beffac\w*|\bote[rsz]?\b|\bvire[rsz]?\b|\belimin\w*|\bdegag\w*|\benlever)")
LIAISON = r"(?:\s+(?:de|d|des|les|la|le|l|du|mes|mon|ma|ces|ses|tous|toutes|tout|cet|cette|ce|ton|ta|tes|un|une|veux|voudrais|souhaite|mettre|avoir|aimerais|vraiment|moi|toi))*\s+"

# Styles d’ornements reconnus dans une négation.
STYLES = [
    (r'piques?|pics?|pointes?|epines?|barbeles?', ('piques', 'barbeles')),
    (r'spirales?|lianes?', ('spirale',)), (r'tresses?|torsades?', ('tresse',)), (r'anneaux?', ('anneaux',)),
    (r'ecailles?', ('ecailles',)), (r'etoiles?', ('etoiles',)), (r'losanges?', ('losanges',)), (r'triangles?', ('triangles',)),
    (r'cristaux', ('cristaux',)), (r'feuilles?', ('feuilles',)), (r'flammes?', ('flammes',)), (r'vagues?', ('vagues',)),
    (r'os|ossements?', ('ossements',)), (r'yeux|oeils?', ('oeils', 'sauron')), (r'poils?|cheveux', ('poils', 'cheveux')),
    (r'couronnes?', ('couronnes',)), (r'runes? sur les ornements', ('runes',)),
]


def _simple(texte):
    t = ''.join(c for c in unicodedata.normalize('NFD', str(texte).lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r"[’'\-]", ' ', t)


def _refuse(t, motif):
    return re.search(NEGATION + LIAISON + r'(?:' + motif + r')\b', t) or re.search(r'\b(?:' + motif + r')\b\s+(?:en\s+)?(?:moins|retires?|enleves?|supprimes?)\b', t)


def appliquer_retraits(phrase, resultat, precedent=None):
    if resultat.get('refus') or resultat.get('recommencer'):
        return resultat
    t = _simple(phrase)
    if not re.search(NEGATION, t):
        return resultat
    a = resultat.setdefault('attributs', {})
    notes = []
    # Seule la partie avant « mais / plutôt » exprime un refus.
    complet = t
    t = re.split(r'\b(?:mais|plutot|a la place)\b', t)[0]
    if not re.search(NEGATION, t):
        return resultat
    style = (a.get('ornement_personnalise') or {}).get('style') if a.get('type_ornement') == 'personnalise' else a.get('type_ornement')

    if _refuse(t, r'ornements?|entourages?(?: du (?:baton|manche))?|decorations? du (?:baton|manche)|motifs? du manche'):
        a.update(type_ornement='aucun', ornement_personnalise=None)
        notes.append('Les ornements du manche sont retirés.')
    else:
        for motif, styles in STYLES:
            if _refuse(t, motif):
                if style in styles:
                    a.update(type_ornement='aucun', ornement_personnalise=None)
                    notes.append('Les ' + motif.split('|')[0].replace('?', '').replace('s?', '') + ' sont retirés du manche.')
                elif not (motif.startswith('etoiles') and a.get('forme_cristal') == 'etoile'):
                    notes.append('Il n’y a pas de ' + re.sub(r'\?|\(.*', '', motif.split('|')[0]) + ' sur le manche : je ne change rien.')
                break
    # « pas de piques mais des spirales » : le style proposé remplace celui retiré.
    suite = re.search(r'\b(?:mais|plutot|a la place|remplace\w* par|par)\b(.*)$', complet)
    if suite and any('retirés du manche' in n or 'ornements du manche' in n for n in notes):
        for motif, styles in STYLES:
            if re.search(r'\b(?:' + motif + r')\b', suite[1]):
                ancien = ((precedent or {}).get('attributs') or {}).get('ornement_personnalise') or {}
                a.update(type_ornement='personnalise', ornement_personnalise={'tours': 4, 'brins': 2, 'epaisseur': 2.5, 'densite': 10, 'pendentifs': 0, **ancien, 'style': styles[0]})
                notes.append('Ils sont remplacés par des ' + re.sub(r'\?.*', '', motif.split('|')[0]) + 's.' if not motif.split('|')[0].endswith('s?') else 'Ils sont remplacés par des ' + motif.split('|')[0][:-2] + 's.')
                break
    if _refuse(t, r'charmes?|pendentifs?|breloques?|talismans?|pampilles?'):
        for cle in ('ornement_personnalise', 'monture_personnalisee'):
            if a.get(cle):
                a[cle] = {**a[cle], 'pendentifs': 0}
        if style == 'charmes':
            a.update(type_ornement='aucun', ornement_personnalise=None)
        ancienne = ((precedent or {}).get('attributs') or {}).get('type_deco_diamant')
        if a.get('type_deco_diamant') in ('talismans', 'lunaire'):
            a['type_deco_diamant'] = ancienne if ancienne not in (None, 'talismans', 'lunaire') else ('couronne' if a['type_deco_diamant'] == 'talismans' else 'aucun')
        notes.append('Les charmes suspendus sont retirés.')
    if _refuse(t, r'montures?|decorations?(?: autour)?(?: de la pierre| du diamant)?|deco|griffes?|serti\w*|ecrin'):
        ancienne_monture = ((precedent or {}).get('attributs') or {}).get('type_deco_diamant')
        remplacee = complet != t and a.get('type_deco_diamant') not in (None, 'aucun', ancienne_monture)
        if remplacee:
            pass  # « pas de griffes mais des pétales » : la nouvelle monture est gardée.
        elif not any('ornements' in n for n in notes) or re.search(r'monture|pierre|diamant|griffe', t):
            a.update(type_deco_diamant='aucun', monture_personnalisee=None, reglages_monture=None)
            notes.append('La monture est retirée, la pierre reste en place.')
    if _refuse(t, r'gravures?|inscriptions?|runes?|symboles?|prenom|ecritures?|lettres'):
        a.update(type_gravure='aucune', motifs_gravure=[], prenom_gravure='')
        notes.append('La gravure est retirée.')
    if _refuse(t, r'paillettes?|brillants?|scintill\w*'):
        for cle in ('finition_manche', 'finition_pierre', 'finition_ornements', 'finition_deco_diamant', 'finition_gravure'):
            if a.get(cle) == 'paillettes':
                a[cle] = 'brillant'
        notes.append('Les paillettes sont retirées.')
    if _refuse(t, r'ronds?|pois|points?|petits points|taches?|rayures?|traits?|bandes?|motifs?(?: du manche| sur le manche)?'):
        if a.get('motif_manche'):
            a['motif_manche'] = None
            notes.append('Le motif du manche est retiré.')
        elif not notes:
            notes.append('Il n’y a pas de motif à points ou à rayures sur le manche : je ne change rien.')
    if _refuse(t, r'eclairs?|orages?|tonnerre|fumee|aura|effets?|animations?|brume'):
        a.update(effet_element=None, theme_magique=None)
        a.pop('puissance', None)
        notes.append('L’effet magique est retiré.')
    if notes:
        # Une demande de nouveau sceptre garde aussi l’explication du thème (couleurs, effet).
        garde = ''
        if re.search(r'\b(?:sceptre|spectre|baton)\s+(?:de|d|en)\b', t):
            phrases = re.split(r'(?<=[.!])\s+', resultat.get('message', '') or '')
            garde = ' '.join(p for p in phrases if re.search(r'couleurs? d|fum|eclair|tonnerre|forme d', _simple(p)) and not re.search(r'retir', _simple(p)))
        resultat.update(compris=True, automatique=True, message=(garde + ' ' + ' '.join(notes)).strip())
        resultat.pop('creation_cible', None)
    return resultat
