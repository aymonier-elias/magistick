"use client";

// Tri et filtre des commandes. Les choix vont dans l'URL
// (/profile?onglet=commandes&tri=...&statut=...) : le serveur trie la liste.
// <Form> de Next change l'URL sans recharger la page ; la liste se met à jour
// dès qu'on change un menu.

// Next / React
import Form from "next/form";
import { ChevronDown } from "lucide-react";


// tris : [{ cle, libelle }], statuts : [{ cle, libelle }] (uniquement ceux présents)
export default function TriCommandes({ tris, tri, statuts, statut }) {
    // Envoie le formulaire dès qu'un menu change
    const envoyer = (e) => e.currentTarget.form.requestSubmit();

    return (
        <Form action="/profile" scroll={false} replace className="profil-tri">
            <input type="hidden" name="onglet" value="commandes" />

            <label>
                Trier par
                <div className="profil-select-conteneur">
                    <select name="tri" defaultValue={tri} onChange={envoyer}>
                        {tris.map((t) => (
                            <option key={t.cle} value={t.cle}>{t.libelle}</option>
                        ))}
                    </select>
                    <ChevronDown className="profil-select-fleche" aria-hidden="true" />
                </div>
            </label>

            <label>
                Statut
                <div className="profil-select-conteneur">
                    <select name="statut" defaultValue={statut} onChange={envoyer}>
                        <option value="">Tous</option>
                        {statuts.map((s) => (
                            <option key={s.cle} value={s.cle}>{s.libelle}</option>
                        ))}
                    </select>
                    <ChevronDown className="profil-select-fleche" aria-hidden="true" />
                </div>
            </label>
        </Form>
    );
}
