"""Reconnaissance prudente des réponses de fin de conversation."""
import re
import unicodedata


def reconnaitre_suite(texte):
    texte = ''.join(c for c in unicodedata.normalize('NFD', texte.lower()) if unicodedata.category(c) != 'Mn')
    texte = ' '.join(re.findall(r'[a-z]+', texte))
    arrets = {
        'non', 'nan', 'nn', 'non merci', 'rien', 'rien merci', 'rien de plus', 'rien du tout',
        'pas du tout', 'non rien', 'non rien de plus', 'non pas du tout', 'aucun', 'aucune',
        'c est tout', 'c est tout merci', 'c est bon', 'non c est bon', 'ca me va',
        'non ca me va', 'termine', 'terminer', 'stop', 'arrete', 'on arrete',
        'je ne veux rien ajouter', 'non je ne veux rien ajouter', 'non pas pour le moment', 'non c est termine', 'c est termine',
        'non c est tout', 'rien a ajouter', 'non rien a ajouter', 'pas besoin', 'non pas besoin', 'tout est bon', 'rien d autre', 'non rien d autre',
        'non c est parfait', 'c est parfait', 'non tout est bon', 'ca suffit', 'non ca suffit',
        'merci c est bon', 'merci c est tout', 'non merci c est tout', 'non merci c est bon'
    }
    suites = {'oui', 'ouais', 'oui merci', 'oui je veux', 'oui je voudrais', 'oui je veux ajouter',
              'oui je voudrais ajouter quelque chose', 'oui je veux ajouter quelque chose',
              'je veux ajouter quelque chose', 'encore', 'continuer', 'on continue'}
    if texte in arrets:
        return 'arreter'
    if texte in suites:
        return 'continuer'
    return None
