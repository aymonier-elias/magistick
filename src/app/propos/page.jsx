import Link from 'next/link';

// bdd
import { getUtilisateurConnecte } from '@/bdd/auth/session';

// Composants
import ScenePropos from '@/components/propos/ScenePropos';
import Apparition from '@/components/propos/Apparition';

// Style
import '@/css/propos/propos.css';


export const metadata = {
    title: 'À propos | Magistick',
    description: "Magistick façonne des sceptres magiques à la main : notre histoire, notre savoir-faire et nos valeurs.",
};

// Les trois étapes de fabrication (section « Savoir-faire »)
const FABRICATION = [
    {
        numero: '01',
        titre: 'Le bois',
        texte: "Des essences anciennes, séchées sept ans puis tournées à la main pour révéler leur veinage.",
    },
    {
        numero: '02',
        titre: 'Le métal',
        texte: "Bagues et griffes coulées en laiton doré, polies jusqu'à refléter la moindre lueur.",
    },
    {
        numero: '03',
        titre: 'La pierre',
        texte: "Chaque cristal est taillé puis éveillé : c'est lui qui donne au sceptre sa puissance.",
    },
];

// Chiffres d'exemple : à remplacer par les vôtres
const CHIFFRES = [
    { valeur: '1 200+', libelle: 'sceptres façonnés' },
    { valeur: '40 h', libelle: 'de travail par pièce' },
    { valeur: '3', libelle: 'artisans passionnés' },
];

// Page /a-propos : la scène 3D reste fixe en fond, les sections défilent par-dessus.
// Chaque section fait une hauteur d'écran pour que le sceptre ait le temps de se déplacer.
export default async function Propos() {
    const utilisateur = await getUtilisateurConnecte();

    return (
        <div className="propos">
            <ScenePropos />

            {/* 1. Accroche : sceptre au centre */}
            <section className="propos-section propos-hero">
                <Apparition>
                    <p className="propos-surtitre">Maison Magistick</p>
                    <h1>L&apos;art de canaliser la magie</h1>
                </Apparition>
                <span className="propos-defiler">Faites défiler</span>
            </section>

            {/* 2. Histoire : texte à gauche, sceptre à droite */}
            <section className="propos-section propos-gauche">
                <Apparition className="propos-panneau">
                    <p className="propos-surtitre">Notre histoire</p>
                    <h2>Né dans un atelier, pensé pour les mages</h2>
                    <p>
                        Tout a commencé entre copeaux de bois ancien et pierres enchantées.
                        Aujourd&apos;hui, Magistick réunit une collection de sceptres conçus pour
                        les apprentis comme pour les archimages.
                    </p>
                </Apparition>
            </section>

            {/* 3. Savoir-faire : texte à droite, sceptre à gauche */}
            <section className="propos-section propos-droite">
                <div className="propos-panneau">
                    <Apparition>
                        <p className="propos-surtitre">Savoir-faire</p>
                        <h2>Trois matières, une seule âme</h2>
                    </Apparition>
                    <ol className="propos-etapes">
                        {FABRICATION.map((etape, i) => (
                            <li key={etape.numero}>
                                <Apparition delai={i * 120}>
                                    <span className="propos-numero">{etape.numero}</span>
                                    <h3>{etape.titre}</h3>
                                    <p>{etape.texte}</p>
                                </Apparition>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 4. Chiffres : texte à gauche, sceptre à droite */}
            <section className="propos-section propos-gauche">
                <div className="propos-panneau">
                    <Apparition>
                        <p className="propos-surtitre">En quelques chiffres</p>
                    </Apparition>
                    <dl className="propos-chiffres">
                        {CHIFFRES.map((chiffre, i) => (
                            <Apparition key={chiffre.libelle} delai={i * 120}>
                                <dt>{chiffre.valeur}</dt>
                                <dd>{chiffre.libelle}</dd>
                            </Apparition>
                        ))}
                    </dl>
                </div>
            </section>

            {/* 5. Appel à l'action : le cristal s'illumine */}
            <section className="propos-section propos-cta">
                <Apparition>
                    <h2>Votre sceptre vous attend</h2>
                    <div className="propos-cta-actions">
                        <Link href="/catalogue" className="propos-bouton propos-bouton-plein">
                            Voir la collection
                        </Link>
                        {utilisateur ? (
                            <Link href="/favoris" className="propos-bouton">Mes favoris</Link>
                        ) : (
                            <Link href="/connexion?mode=register" className="propos-bouton">Rejoindre le cercle</Link>
                        )}
                    </div>
                </Apparition>
            </section>
        </div>
    );
}
