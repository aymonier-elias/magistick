'use client';

import { useEffect, useState } from 'react';

export default function ProduitsSimilaires({ idCsv, nombre = 4 }) {
    const [recos, setRecos] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    useEffect(() => {
        if (!idCsv) {
            setErreur('Aucun idCsv fourni');
            setChargement(false);
            return;
        }

        async function chargerRecos() {
            try {
                setChargement(true);
                setErreur(null);

                const url = `/api/reco/produits/${idCsv}/similaires?n=${nombre}`;
                const res = await fetch(url);

                if (!res.ok) {
                    throw new Error(`HTTP ${res.status} sur ${url}`);
                }

                const data = await res.json();
                setRecos(data.recommandations || []);
            } catch (err) {
                console.error('Erreur IA reco:', err);
                setErreur(err.message);
            } finally {
                setChargement(false);
            }
        }

        chargerRecos();
    }, [idCsv, nombre]);

    if (chargement) return <p>Chargement des produits similaires (idCsv: {idCsv})...</p>;
    if (erreur) return <p>Erreur reco IA : {erreur}</p>;
    if (recos.length === 0) return <p>Aucun produit similaire trouvé pour idCsv: {idCsv}</p>;

    return (
        <div>
            <h2>Vous aimerez aussi (test brut)</h2>
            <ul>
                {recos.map((produit) => (
                    <li key={produit.produit_id}>
                        <strong>{produit.nom}</strong> — {produit.type_magie} — {produit.puissance} — {produit.prix} €
                    </li>
                ))}
            </ul>
        </div>
    );
}