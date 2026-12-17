// React
import Link from "next/link";

// Liste horizontale de liens du pied de page, dans un <nav> nommé pour les lecteurs d'écran
export default function FooterLinks({ liens, titre, className = "" }) {
    return (
        <nav aria-label={titre} className={`pied-page-liens ${className}`.trim()}>
            <ul>
                {liens.map((lien) => (
                    <li key={lien.libelle}>
                        <Link href={lien.href}>{lien.libelle}</Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
