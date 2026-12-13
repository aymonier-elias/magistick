// Éléments partagés par les onglets du profil.

// Statuts WooCommerce -> libellés affichés
export const STATUTS = {
    pending: "En attente",
    processing: "En préparation",
    "on-hold": "En attente de paiement",
    completed: "Livrée",
    cancelled: "Annulée",
    refunded: "Remboursée",
    failed: "Échouée",
};

// Une commande est « en cours » tant qu'elle n'est ni livrée ni annulée
export const STATUTS_EN_COURS = ["pending", "on-hold", "processing"];

// Le client peut encore annuler tant que la préparation n'a pas commencé
export const STATUTS_ANNULABLES = ["pending", "on-hold"];

// Tris proposés dans « Mes commandes » : clé (dans l'URL) -> libellé et comparaison
export const TRIS_COMMANDES = {
    recentes: { libelle: "Plus récentes", comparer: (a, b) => b.date_created.localeCompare(a.date_created) },
    anciennes: { libelle: "Plus anciennes", comparer: (a, b) => a.date_created.localeCompare(b.date_created) },
    "total-desc": { libelle: "Montant décroissant", comparer: (a, b) => Number(b.total) - Number(a.total) },
    "total-asc": { libelle: "Montant croissant", comparer: (a, b) => Number(a.total) - Number(b.total) },
};

// "2026-11-23T..." -> "23 nov. 2026"
export const dateCourte = (date) =>
    new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

// Pastille de statut d'une commande
export function Statut({ statut }) {
    return <span className={`profil-statut ${statut}`}>{STATUTS[statut] ?? statut}</span>;
}

// En-tête commun des cartes : numéro + titre, et un lien optionnel à droite
export function EnteteCarte({ numero, titre, children }) {
    return (
        <header className="profil-entete">
            <div>
                {numero ? <span className="profil-numero">{numero}</span> : null}
                <h2>{titre}</h2>
            </div>
            {children}
        </header>
    );
}
