import Link from 'next/link';
import StatueMage from '@/components/not-found/Mage';
import '@/css/global/erreur.css';

export const metadata = {
  title: 'Page introuvable | Magistick',
};

// Affiché pour une URL inconnue ou un notFound() (ex. produit inexistant)
export default function PageIntrouvable() {
  return (
    <section className="page-erreur">
      <div className="page-erreur-scene">
        <span className="page-erreur-code" aria-hidden="true">
          404
        </span>
        <StatueMage />
      </div>

      <h1>Page introuvable</h1>
      <p>
        Ce parchemin a été désintégré dans une faille dimensionnelle ou n&apos;existe plus dans nos archives.
        </p>

      <div className="page-erreur-actions">
        <Link href="/catalogue">Voir le catalogue</Link>
        <Link href="/">Retour à l&apos;accueil</Link>
      </div>
    </section>
  );
}