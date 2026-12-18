'use client';

// React
import { useEffect, useState } from 'react';

// Composants
import ProduitCard from '@/components/catalogue/ProduitCard';

// css
import '@/css/catalogue/catalogue.css';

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
    produits = [],
    nombre = 4,
    connecte = false,
}) {
    const [recos, setRecos] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    // On transforme les tableaux en une simple chaîne stable ("12,33" ou "")
    const idsPanier = panier.map(extraireIdCsv).filter(Boolean);
    const idsFavoris = favoris.map(extraireIdCsv).filter(Boolean);
    const paramDejaAchetes = [...new Set([...idsPanier, ...idsFavoris])].join(',');

    useEffect(() => {
        if (!paramDejaAchetes) {
            setRecos([]);
            setChargement(false);
            return;
        }

        async function chargerRecos() {
            try {
                setChargement(true);
                setErreur(null);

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
    }, [clientId, paramDejaAchetes, nombre]);

    if (chargement) return <p>Chargement des suggestions...</p>;
    if (erreur) return <p>Erreur reco hybride : {erreur}</p>;
    if (recos.length === 0) return null;

    return (
        <section className="recos-hybrides">
            <h2>Ce qui pourrait vous plaire</h2>
            <div className="catalogue-grille">
                {recos.map((reco) => {
                    // On retrouve le vrai produit WooCommerce grâce à id_csv
                    const produitWC = produits.find(
                        (p) => String(extraireIdCsv(p)) === String(reco.produit_id)
                    );

                    if (!produitWC) return null;

                    const estFavoris = favoris.some(
                        (fav) => Number(fav.id || fav.product_id || fav) === Number(produitWC.id)
                    );

                    return (
                        <ProduitCard
                            key={produitWC.id}
                            produit={produitWC}
                            connecte={connecte}
                            isFavoris={estFavoris}
                        />
                    );
                })}
            </div>
        </section>
    );
}