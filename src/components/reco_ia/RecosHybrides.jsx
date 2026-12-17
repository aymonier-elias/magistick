'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// Petite fonction utilitaire pour extraire id_csv d'un produit WooCommerce
function extraireIdCsv(item) {
    if (!item) return null;
    // Si c'est déjà un nombre ou une string directe (ex: tableau [12, 33])
    if (typeof item === 'number' || typeof item === 'string') return item;
    // Sinon on cherche dans meta_data (WooCommerce) ou à la racine
    return item.meta_data?.find((m) => m.key === 'id_csv')?.value || item.id_csv || null;
}

export default function RecosHybrides({
    clientId = 1,
    panier = [],
    favoris = [],
    nombre = 4,
}) {
    const [recos, setRecos] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    useEffect(() => {
        // 1. Extraire les id_csv du panier et des favoris
        const idsPanier = panier.map(extraireIdCsv).filter(Boolean);
        const idsFavoris = favoris.map(extraireIdCsv).filter(Boolean);

        // 2. Fusionner sans doublons
        const idsUniques = [...new Set([...idsPanier, ...idsFavoris])];

        if (idsUniques.length === 0) {
            setRecos([]);
            setChargement(false);
            return;
        }

        async function chargerRecos() {
            try {
                setChargement(true);
                setErreur(null);

                const paramDejaAchetes = idsUniques.join(',');
                const url = `/api/reco/clients/${clientId}/recommandations?deja_achetes=${paramDejaAchetes}&n=${nombre}`;
                const res = await fetch(url);

                if (!res.ok) {
                    throw new Error(`HTTP ${res.status} sur ${url}`);
                }

                const data = await res.json();
                setRecos(data.recommandations || []);
            } catch (err) {
                console.error('Erreur IA reco hybride:', err);
                setErreur(err.message);
            } finally {
                setChargement(false);
            }
        }

        chargerRecos();
    }, [clientId, panier, favoris, nombre]);

    if (chargement) return <p>Chargement des suggestions...</p>;
    if (erreur) return <p>Erreur reco hybride : {erreur}</p>;
    if (recos.length === 0) return null;

    return (
        <section className="recos-hybrides">
            <h2>Ce qui pourrait vous plaire</h2>
            <div className="grille-recos">
                {recos.map((produit) => (
                    <Link
                        key={produit.produit_id}
                        href={`/produits/${produit.produit_id}`}
                        className="carte-reco"
                    >
                        <h3>{produit.nom.replaceAll('_', ' ')}</h3>
                        <p>Magie : {produit.type_magie || 'Inconnue'}</p>
                        <p>Puissance : {produit.puissance}</p>
                        <p className="prix">{produit.prix.toFixed(2)} €</p>
                    </Link>
                ))}
            </div>
        </section>
    );
}