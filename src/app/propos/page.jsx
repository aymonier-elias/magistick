import Link from 'next/link';

// Composants
import ScenePropos from '@/components/propos/ScenePropos';
import Apparition from '@/components/propos/Apparition';
import Hero from '@/components/global/Hero';

// Style
import '@/css/propos/propos.css';


export const metadata = {
    title: 'À propos | Magistick',
    description: "Magistick façonne des sceptres magiques à la main : une pierre, une monture d'or, un manche d'ébène.",
};

// Les trois pièces d'un sceptre (section « Savoir-faire »)
const PIECES = [
    {
        nom: 'La pierre',
        texte: "Une améthyste taillée en pointe, qui garde la lumière au lieu de la renvoyer.",
    },
    {
        nom: 'La monture',
        texte: "Des pétales d'or poli refermés sur la pierre, pour qu'elle ne bouge jamais.",
    },
    {
        nom: 'Le manche',
        texte: "De l'ébène laquée, tournée puis cannelée pour tenir dans la main sans glisser.",
    },
];

// Page /propos : la scène 3D reste fixe en fond, les sections défilent par-dessus.
// Chaque élément data-etape correspond à une pose du sceptre (ETAPES dans ScenePropos), dans l'ordre :
// si tu ajoutes ou enlèves une section, ajoute ou enlève aussi une pose.
export default function Propos() {
    return (
        <div className="propos">
            <ScenePropos />

            {/* 1. Bannière commune du site. data-etape : repère pour la pose n°1 du sceptre */}
            <div data-etape>
                <Hero
                    surtitre="À propos"
                    titrePlein="Notre"
                    titreContour="Histoire"
                    description="Des sceptres façonnés à la main, pièce par pièce, pour celles et ceux qui savent ce qu'ils cherchent."
                />
            </div>

            {/* 2. Histoire : texte à gauche, sceptre à droite */}
            <section data-etape className="propos-section propos-gauche">
                <Apparition className="propos-bloc">
                    <p className="propos-surtitre">L&apos;atelier</p>
                    <h2>Au début, un morceau d&apos;ébène et une pierre un peu trop brillante.</h2>
                    <p className="propos-texte">
                        Le premier sceptre a mis des semaines à prendre forme. Depuis, chaque pièce de la
                        collection est pensée comme celle-là&nbsp;: lentement, à la main, pour quelqu&apos;un.
                    </p>
                </Apparition>
            </section>

            {/* 3. Savoir-faire : cartes à droite, sceptre couché à gauche */}
            <section data-etape className="propos-section propos-droite">
                <div className="propos-bloc">
                    <Apparition>
                        <p className="propos-surtitre">Savoir-faire</p>
                        <h2>Trois pièces, assemblées à la main.</h2>
                    </Apparition>
                    <ul className="propos-pieces">
                        {PIECES.map((piece, i) => (
                            <li key={piece.nom}>
                                <Apparition className="propos-carte aura-bordure" delai={i * 120}>
                                    <h3>{piece.nom}</h3>
                                    <p>{piece.texte}</p>
                                </Apparition>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* 4. Sur mesure : texte à gauche, sceptre à droite */}
            <section data-etape className="propos-section propos-gauche">
                <Apparition className="propos-bloc">
                    <p className="propos-surtitre">Sur mesure</p>
                    <h2>
                        Aucun sceptre ne sort <span className="propos-contour">deux fois</span> de l&apos;atelier.
                    </h2>
                    <p className="propos-texte">
                        Pierre, monture, manche&nbsp;: vous choisissez chaque pièce, dans l&apos;ordre que vous voulez.
                        Et si l&apos;option qu&apos;il vous faut n&apos;existe pas, demandez-la à notre assistant.
                    </p>
                </Apparition>
            </section>

            {/* 5. Appel à l'action : le sceptre se couche sous le titre et le souligne */}
            <section data-etape className="propos-section propos-cta">
                <Apparition>
                    <h2 className="propos-titre propos-cta-titre">
                        <span className="propos-titre-plein">Composez</span>{' '}
                        <span className="propos-titre-contour">le vôtre</span>
                    </h2>
                </Apparition>
                {/* Espace vide : c'est là que le sceptre vient se placer, à l'horizontale */}
                <span className="propos-cta-trou" aria-hidden="true" />
                <Apparition className="propos-cta-actions" delai={300}>
                    <Link href="/personnalisation" className="propos-bouton propos-bouton-rose">
                        Composer mon sceptre
                    </Link>
                    <Link href="/catalogue" className="propos-bouton propos-bouton-sombre">
                        Voir la collection
                    </Link>
                </Apparition>
            </section>
        </div>
    );
}