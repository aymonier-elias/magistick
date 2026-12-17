// Lien court vers le catalogue filtré sur une magie : /magie/feu, /magie/celeste, /magie/noire…
// Le filtre du catalogue attend l'identifiant WooCommerce du terme (ex. ?pa_type_magie=12) : on le
// retrouve ici d'après son nom. Si la magie n'existe pas (encore), on ouvre le catalogue complet.
import { redirect } from "next/navigation";

// bdd
import { getFiltresDisponibles } from "@/bdd/produits/produits";

// « Céleste » -> « celeste »
const simplifier = (texte) => texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export async function GET(requete, { params }) {
    const nom = simplifier((await params).nom);
    const { attributs } = await getFiltresDisponibles();

    let cible = "/catalogue";
    for (const attribut of attributs) {
        // Nom exact ou contenu dans le terme (« Noire » ou « Magie noire »)
        const terme = attribut.termes.find((t) => simplifier(t.nom).split(/[^a-z0-9]+/).includes(nom));
        if (terme) {
            cible = `/catalogue?${attribut.slug}=${terme.id}#produits`; // directement sur la liste
            break;
        }
    }
    redirect(cible);
}
