// Cartes de la section « Les incontournables » : les vrais produits de la boutique,
// avec la même carte que le catalogue (components/catalogue/ProduitCard.jsx).

// bdd
import { getIncontournables } from '@/bdd/produits/incontournables';
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getFavoris } from '@/bdd/favoris/favoris';

// Composants
import ProduitCard from '@/components/catalogue/ProduitCard';

const NOMBRE = 4;

export default async function Incontournables() {
  const [produits, utilisateur, favoris] = await Promise.all([
    getIncontournables(NOMBRE), getUtilisateurConnecte(), getFavoris(),
  ]);

  if (!produits.length) return <p className="acc-texte">Nos sceptres arrivent bientôt. Passe voir le catalogue !</p>;

  return (
    <div className="acc-grille-produits">
      {produits.map(produit => (
        <ProduitCard key={produit.id} produit={produit} connecte={Boolean(utilisateur)} isFavoris={favoris.includes(produit.id)} />
      ))}
    </div>
  );
}

// Affiché pendant que la boutique répond : quatre cartes vides, pour que la page ne saute pas
export function IncontournablesAttente() {
  return (
    <div className="acc-grille-produits" role="status" aria-label="Chargement des produits">
      {Array.from({ length: NOMBRE }, (_, i) => <div key={i} className="acc-produit-attente" />)}
    </div>
  );
}
