import { div } from "three/tsl";

export default function FooterLinks({ liens, titre }) {
    return (
        <div className="lien-liste-container">
            <p>{titre}</p>
            <div className="lien-liste">
                {liens.map((lien) => (
                    <a key={lien.libelle} href={lien.href}>{lien.libelle}</a>
                ))}
            </div>
        </div>
    );
}