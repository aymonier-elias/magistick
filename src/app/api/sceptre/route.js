// L'IA des sceptres (projet IA-sceptre), utilisée par la page /personnalisation.
//
// En local : rien à lancer en plus du site, l'IA est démarrée ici à chaque demande.
//   Son dossier est DOSSIER_IA ; s'il est ailleurs, le préciser dans .env.local.
// En ligne : mettre l'adresse du serveur de l'IA dans la variable IA_URL.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const { IA_URL } = process.env;
const DOSSIER_IA = process.env.DOSSIER_IA
    || "D:/Documents/Cours/Troisieme année/Création IA/IA-sceptre";
const DELAI = 90000;

// Lance IA/api_ia.py avec la phrase et le contexte, et renvoie sa réponse
function demanderEnLocal({ phrase, contexte }) {
    const dossier = `${DOSSIER_IA}/IA`;
    const python = `${dossier}/.venv/Scripts/python.exe`;
    if (!existsSync(/* turbopackIgnore: true */ python)) {
        throw new Error(`IA introuvable dans ${DOSSIER_IA}`);
    }

    return new Promise((resolve, reject) => {
        const ia = spawn(
            /* turbopackIgnore: true */ python,
            [`${dossier}/api_ia.py`, phrase, JSON.stringify(contexte ?? {})],
            {
                cwd: dossier,
                env: { ...process.env, PYTHONIOENCODING: "utf-8" },
                timeout: DELAI,
                windowsHide: true,
            }
        );
        let reponse = "";
        let erreur = "";
        ia.stdout.setEncoding("utf8").on("data", (texte) => { reponse += texte; });
        ia.stderr.setEncoding("utf8").on("data", (texte) => { erreur += texte; });
        ia.on("error", reject);
        ia.on("close", (code) => {
            if (code !== 0) return reject(new Error(`Python (code ${code}) : ${erreur.slice(-1500)}`));
            try {
                resolve(JSON.parse(reponse));
            } catch {
                reject(new Error(`Réponse illisible : ${reponse.slice(0, 300)}`));
            }
        });
    });
}

async function demanderEnLigne(demande) {
    const reponse = await fetch(`${IA_URL}/api/sceptre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demande),
        signal: AbortSignal.timeout(DELAI),
    });
    if (!reponse.ok) throw new Error(`Serveur de l'IA : ${reponse.status}`);
    return reponse.json();
}

export async function POST(request) {
    const texte = await request.text();
    let demande = null;
    try {
        if (texte.length <= 200000) demande = JSON.parse(texte);
    } catch {}

    const phrase = demande?.phrase;
    if (typeof phrase !== "string" || !phrase.trim() || phrase.length > 4000) {
        return Response.json({ erreur: "Décris ton sceptre en quelques mots." }, { status: 400 });
    }

    try {
        const { contexte } = demande;
        return Response.json(await (IA_URL ? demanderEnLigne : demanderEnLocal)({ phrase, contexte }));
    } catch (erreur) {
        console.error("IA des sceptres :", erreur.message);
        return Response.json(
            { erreur: "L'IA n'a pas pu répondre. Réessaie dans un instant." },
            { status: 503 }
        );
    }
}
