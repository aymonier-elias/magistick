// L'IA des sceptres (dossier ia/ à la racine), utilisée par la page /personnalisation.
//
// Par défaut : Python est lancé ici à chaque demande (environ 0,1 s). Il faut seulement
//   Python 3.9 ou plus, aucune bibliothèque. S'il n'est pas trouvé, mettre son chemin
//   dans la variable PYTHON de .env.local.
// Sur un autre serveur (VPS) : lancer ia/serveur.py là-bas et mettre son adresse dans IA_URL.
import { spawn } from "node:child_process";
import path from "node:path";

const { IA_URL } = process.env;
const DELAI = 30000;

// Selon l'ordinateur, Python ne s'appelle pas pareil : on garde le premier qui répond
const PYTHONS = process.env.PYTHON ? [process.env.PYTHON]
    : process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"];
let pythonTrouve = null;

function lancerPython(python, { phrase, contexte }) {
    return new Promise((resolve, reject) => {
        const ia = spawn(
            /* turbopackIgnore: true */ python,
            ["api_ia.py", phrase, JSON.stringify(contexte ?? {})],
            {
                cwd: path.join(/* turbopackIgnore: true */ process.cwd(), "ia"),
                env: { ...process.env, PYTHONIOENCODING: "utf-8", IA_SANS_APPRENTISSAGE: "1" },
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
            if (code !== 0) return reject(new Error(`${python} (code ${code}) : ${erreur.slice(-1500)}`));
            try {
                resolve(JSON.parse(reponse));
            } catch {
                reject(new Error(`Réponse illisible : ${reponse.slice(0, 300)}`));
            }
        });
    });
}

async function demanderEnLocal(demande) {
    if (pythonTrouve) return lancerPython(pythonTrouve, demande);

    const erreurs = [];
    for (const python of PYTHONS) {
        try {
            const reponse = await lancerPython(python, demande);
            pythonTrouve = python;
            return reponse;
        } catch (erreur) {
            erreurs.push(erreur.message);
        }
    }
    throw new Error(`Python ne répond pas. ${erreurs.join(" | ")}`);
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
