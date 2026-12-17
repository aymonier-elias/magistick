"""Petit serveur de l'IA, pour un VPS. Aucune bibliothèque à installer.

  python3 serveur.py            écoute sur http://127.0.0.1:3001
  HOTE=0.0.0.0 PORT=8080 python3 serveur.py

POST /api/sceptre  {"phrase": "un sceptre en or", "contexte": {}}
Côté site Magistick, mettre son adresse dans IA_URL (exemple : IA_URL=http://127.0.0.1:3001).
"""
import json
import os
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

os.environ.setdefault("IA_SANS_APPRENTISSAGE", "1")

from api_ia import repondre

TAILLE_MAX = 200_000


class Requete(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 30

    def envoyer(self, statut, donnees):
        corps = json.dumps(donnees, ensure_ascii=False).encode("utf-8")
        self.send_response(statut)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corps)))
        if statut != 200:
            self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(corps)

    def do_GET(self):
        self.envoyer(200, {"message": "IA des sceptres opérationnelle"})

    def do_POST(self):
        if self.path != "/api/sceptre":
            return self.envoyer(404, {"erreur": "Adresse inconnue"})
        try:
            taille = int(self.headers.get("Content-Length") or 0)
            if not 0 < taille <= TAILLE_MAX:
                return self.envoyer(413, {"erreur": "La demande est trop longue."})
            demande = json.loads(self.rfile.read(taille))
            phrase, contexte = demande["phrase"], demande.get("contexte") or {}
            if not isinstance(phrase, str) or not phrase.strip() or len(phrase) > 4000 or not isinstance(contexte, dict):
                raise ValueError
        except (ValueError, KeyError, TypeError, AttributeError):
            return self.envoyer(400, {"erreur": "Décris ton sceptre en quelques mots."})
        try:
            self.envoyer(200, repondre(phrase, contexte))
        except Exception:
            traceback.print_exc()
            self.envoyer(500, {"erreur": "L'IA n'a pas pu répondre."})

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    hote, port = os.environ.get("HOTE", "127.0.0.1"), int(os.environ.get("PORT", 3001))
    print(f"IA des sceptres : http://{hote}:{port}", flush=True)
    ThreadingHTTPServer((hote, port), Requete).serve_forever()
