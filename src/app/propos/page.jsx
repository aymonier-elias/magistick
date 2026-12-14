import Link from 'next/link';

// Composants
import ScenePropos from '@/components/propos/ScenePropos';
import Apparition from '@/components/propos/Apparition';

// Style
import '@/css/propos/propos.css';


export const metadata = {
    title: 'À propos | Magistick',
    description: "Magistick façonne des sceptres magiques à la main : une pierre, une monture d'or, un manche d'ébène.",
};

// Les trois pièces d'un sceptre (section « Savoir-faire »)
const FABRICATION = [
    {
        numero: 'I',
        titre: "L'ébène",
        texte: "Un manche tourné puis cannelé, laqué jusqu'à ce que la lumière glisse dessus.",
    },
    {
        numero: 'II',
        titre: "L'or",
        texte: "Des pétales coulés et polis un par un, refermés sur la pierre pour qu'elle ne bouge plus.",
    },
    {
        numero: 'III',
        titre: "L'améthyste",
        texte: "Taillée en pointe, elle garde la lumière au lieu de la renvoyer. C'est elle qu'on remarque en premier.",
    },
];

// Page /propos : la scène 3D reste fixe en fond, les sections défilent par-dessus.
// Il faut garder 5 sections d'une hauteur d'écran : chacune correspond à une pose du sceptre (ETAPES dans ScenePropos).
export default function Propos() {
    return (
        <div className="propos">
            <ScenePropos />

            {/* 1. Accroche : le sceptre 3D (au centre de l'écran) fait le « I » de MAGISTICK */}
            <section className="propos-section propos-hero">
                <h1 className="propos-logo" aria-label="L'histoire de Magistick">
                    <span className="propos-logo-gauche" aria-hidden="true">
                        <span className="propos-logo-surtitre">L&apos;histoire de</span>
                        MAG
                    </span>
                    <span className="propos-logo-trou" aria-hidden="true" />
                    <span className="propos-logo-droite" aria-hidden="true">STICK</span>
                </h1>
                <div className="propos-hero-bas">
                    <p>Une pierre, une monture, un manche. Et l&apos;idée de vous laisser composer le vôtre.</p>
                    <span className="propos-defiler" aria-hidden="true" />
                </div>
            </section>

            {/* 2. Histoire : texte à gauche, sceptre à droite */}
            <section className="propos-section propos-gauche">
                <div className="propos-bloc">
                    <Apparition>
                        <p className="propos-etiquette">Histoire</p>
                        <h2>Au début, il y avait un morceau d&apos;ébène et une pierre un peu trop brillante.</h2>
                    </Apparition>
                    <Apparition delai={150}>
                        <p className="propos-texte">
                            Le premier sceptre a mis des semaines à prendre forme. Depuis, chaque pièce de la
                            collection est pensée comme celle-là&nbsp;: lentement, à la main, pour quelqu&apos;un.
                        </p>
                    </Apparition>
                </div>
            </section>

            {/* 3. Savoir-faire : texte à droite, sceptre à gauche */}
            <section className="propos-section propos-droite">
                <div className="propos-bloc">
                    <Apparition>
                        <p className="propos-etiquette">Savoir-faire</p>
                        <h2>Trois pièces, assemblées à la main.</h2>
                    </Apparition>
                    <ol className="propos-etapes">
                        {FABRICATION.map((etape, i) => (
                            <li key={etape.numero}>
                                <Apparition delai={i * 120} className="propos-etape">
                                    <span className="propos-numero">{etape.numero}</span>
                                    <h3>{etape.titre}</h3>
                                    <p>{etape.texte}</p>
                                </Apparition>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 4. Sur mesure : une seule phrase, très grande */}
            <section className="propos-section propos-gauche">
                <div className="propos-bloc">
                    <Apparition>
                        <p className="propos-etiquette">Sur mesure</p>
                        <p className="propos-citation">
                            Aucun sceptre ne sort <em>deux&nbsp;fois</em> de l&apos;atelier.
                        </p>
                    </Apparition>
                    <Apparition delai={150}>
                        <p className="propos-texte">
                            Pierre, monture, manche&nbsp;: vous choisissez chaque pièce, dans l&apos;ordre que vous
                            voulez. Et si l&apos;option qu&apos;il vous faut n&apos;existe pas, demandez-la.
                        </p>
                    </Apparition>
                </div>
            </section>

            {/* 5. Appel à l'action : le sceptre se couche sous le titre et le souligne */}
            <section className="propos-section propos-cta">
                <Apparition>
                    <h2 className="propos-cta-titre">Composez le vôtre.</h2>
                </Apparition>
                {/* Espace vide : c'est là que le sceptre vient se placer, à l'horizontale */}
                <span className="propos-cta-trou" aria-hidden="true" />
                <Apparition className="propos-cta-bas" delai={300}>
                    <p className="propos-texte">
                        Pierre, monture, manche&nbsp;: choisissez chaque pièce, ou décrivez votre idée à notre assistant.
                    </p>
                    <div className="propos-cta-actions">
                        <Link href="/personnalisation" className="propos-bouton">
                            Composer mon sceptre
                        </Link>
                        <Link href="/catalogue" className="propos-lien">
                            Voir la collection
                        </Link>
                    </div>
                </Apparition>
            </section>
        </div>
    );
}