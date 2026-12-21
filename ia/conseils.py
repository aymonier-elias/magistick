"""Conseils locaux : propositions réalisables par le générateur, sans service externe."""
import re
import unicodedata

BOIS = {
    'chene': ('chêne', '#a87942'),
    'noyer': ('noyer', '#62412c'),
    'ebene': ('ébène', '#282126'),
    'bouleau': ('bouleau', '#d7b984'),
    'acajou': ('acajou', '#8b4034'),
}

def proposer_conseils(phrase, attributs):
    texte = ''.join(c for c in unicodedata.normalize('NFD', phrase.lower()) if unicodedata.category(c) != 'Mn')
    texte = re.sub(r'[^a-z ]', ' ', texte)
    texte = re.sub(r'\s+', ' ', texte).strip()
    if not re.search(r'propos|conseil|conseill|recommand|suggest|quelle? .*(?:choisir|choix)|qu est ce qui irait|autre couleur', texte):
        return None
    mots = set(texte.split())
    if mots & {'couleur','couleurs','teinte','teintes','nuance','nuances'}:
        if mots & {'rune','runes','symbole','symboles','prenom','gravure'}:
            element,vue='la gravure','gravure'
        elif mots & {'manche','baton'}:
            element,vue='le manche','manche'
        else:
            element,vue='la pierre','pierre'
        return {'message': f'Pour {element}, voici cinq teintes à essayer : bleu azur, violet, rose, vert émeraude ou jaune doré. Choisis celle qui te plaît ; tu pourras ensuite ajuster sa clarté.',
                'vue_conseillee':vue,
                'propositions':[{'titre':nom,'phrase':f"Je veux que {element} soit {({'bleu':'bleue','violet':'violette','vert':'verte'}.get(couleur,couleur) if vue != 'manche' else couleur)}"}
                    for nom,couleur in [('Bleu azur','bleu'),('Violet','violet'),('Rose','rose'),('Vert émeraude','vert'),('Jaune doré','jaune')]]}
    if 'bois' in mots or (not mots & {'metal', 'ornement', 'ornements', 'entourage', 'decoration', 'decorations', 'monture'} and attributs.get('materiau') == 'bois'):
        return {
            'message': 'Pour un manche en bois, je te propose cinq essences : le chêne blond pour un style naturel, le noyer brun pour un rendu chaleureux, l’ébène presque noir pour un sceptre mystérieux, le bouleau clair pour un aspect lumineux ou l’acajou rouge brun pour une touche royale. Choisis une proposition pour l’appliquer ; tu pourras ensuite changer sa couleur et ses ornements.',
            'propositions': [{'titre': nom.capitalize(), 'description': description, 'phrase': f'Je veux un manche en bois de {nom}'}
                for cle, description in [('chene', 'Blond · naturel'), ('noyer', 'Brun · chaleureux'), ('ebene', 'Très sombre · mystérieux'), ('bouleau', 'Clair · lumineux'), ('acajou', 'Rouge brun · royal')]
                for nom, _ in [BOIS[cle]]]
        }
    if mots & {'ornement', 'ornements', 'entourage', 'decoration', 'decorations', 'monture'}:
        return {'message': 'Pour décorer le manche, les anneaux ciselés donnent un style royal, la spirale évoque une liane et la tresse entrelacée rappelle un travail artisanal. Autour de la pierre, je te conseille les volutes pour un style élégant ou les pétales pour un thème naturel.',
                'propositions': [{'titre': titre, 'phrase': demande} for titre, demande in [
                    ('Anneaux ciselés', 'des anneaux autour du manche'), ('Spirale ouvragée', 'une spirale autour du manche'),
                    ('Tresse entrelacée', 'une tresse autour du manche'), ('Volutes', 'des volutes autour du diamant'), ('Pétales', 'des petales autour du diamant')]]}
    if 'metal' in mots:
        return {'message': 'Pour le métal, je te propose un manche argenté pour un style lumineux, cuivré pour un rendu chaleureux ou noir pour une allure sombre. Ces propositions changent uniquement le manche.',
                'propositions': [{'titre': titre, 'phrase': f'un manche en metal {couleur}'} for titre, couleur in [('Argent', 'argente'), ('Cuivre', 'cuivre'), ('Métal noir', 'noir')]]}
    return {'message': 'Je peux te conseiller sur les essences de bois, les teintes du métal et les ornements du sceptre. Quel aspect souhaites-tu explorer ?',
            'propositions': [{'titre': titre, 'phrase': phrase} for titre, phrase in [('Les bois', 'Que peux tu me proposer en bois ?'), ('Les métaux', 'Que me conseilles tu en metal ?'), ('Les ornements', 'Quels ornements me conseilles tu ?')]]}
