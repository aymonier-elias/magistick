import '@/css/chargement/chargement.css';

const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

// Affiché automatiquement par Next.js pendant qu'une page se prépare côté serveur
// (ex. : getUtilisateurConnecte). Version courte du grand écran de chargement :
// seul le cristal se dessine en boucle dans son anneau de runes.
export default function Loading() {
    return (
        <div className="chargement chargement--route" role="status" aria-label="Chargement de la page">
            <div className="chargement-scene">
                <div className="chargement-sceptre" aria-hidden="true">
                    <div className="chargement-halo" />

                    <svg className="chargement-runes" viewBox="0 0 300 300">
                        <defs>
                            <path
                                id="chargement-route-runes"
                                d="M150,150 m-125,0 a125,125 0 1,1 250,0 a125,125 0 1,1 -250,0"
                            />
                        </defs>
                        <circle className="chargement-runes-cercle" cx="150" cy="150" r="108" />
                        <text>
                            <textPath href="#chargement-route-runes">{RUNES + RUNES}</textPath>
                        </text>
                    </svg>

                    <svg className="chargement-dessin" viewBox="20 10 80 110">
                        <g className="chargement-pierre">
                            <path className="chargement-cristal" pathLength="1" d="M60 18 L80 58 L60 112 L40 58 Z" />
                            <path pathLength="1" d="M40 58 L80 58" />
                            <path pathLength="1" d="M60 18 L50 58 L60 112 M60 18 L70 58 L60 112" />
                        </g>
                    </svg>
                </div>
                <p className="chargement-message">Le cristal s&apos;éveille…</p>
            </div>
        </div>
    );
}