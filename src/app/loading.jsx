import '@/css/chargement/chargement.css';

const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

// Affiché automatiquement par Next.js pendant qu'une page se prépare côté serveur
// (ex. : getUtilisateurConnecte). Version courte du grand écran de chargement :
// un sceau d'astrolabe gravé, une comète d'or en orbite, et le cristal qui se dessine,
// s'illumine puis s'efface en boucle.
export default function Loading() {
    return (
        <div className="cr" role="status" aria-label="Chargement de la page">
            <div className="cr-scene">
                <svg className="cr-sceau" viewBox="0 0 200 200" aria-hidden="true">
                    <defs>
                        <path
                            id="cr-chemin-runes"
                            d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"
                        />
                        <radialGradient id="cr-lumiere" cx="50%" cy="40%" r="62%">
                            <stop offset="0%" style={{ stopColor: '#fffaf0', stopOpacity: 0.95 }} />
                            <stop offset="40%" style={{ stopColor: 'var(--charg-cristal)', stopOpacity: 0.55 }} />
                            <stop offset="100%" style={{ stopColor: 'var(--charg-cristal)', stopOpacity: 0 }} />
                        </radialGradient>
                    </defs>

                    {/* Cadran gradué, tourne très lentement */}
                    <g className="cr-cadran">
                        <circle className="cr-trait" cx="100" cy="100" r="92" />
                        <circle className="cr-graduations" cx="100" cy="100" r="86" />
                        <circle className="cr-reperes" cx="100" cy="100" r="86" />
                        <path className="cr-losange" d="M100 4 L103 8 L100 12 L97 8 Z" />
                        <path className="cr-losange" d="M196 100 L192 103 L188 100 L192 97 Z" />
                        <path className="cr-losange" d="M100 196 L97 192 L100 188 L103 192 Z" />
                        <path className="cr-losange" d="M4 100 L8 97 L12 100 L8 103 Z" />
                    </g>

                    {/* Anneau de runes, tourne en sens inverse */}
                    <g className="cr-runes">
                        <text>
                            <textPath href="#cr-chemin-runes" textLength="460" lengthAdjust="spacing">
                                {RUNES + RUNES}
                            </textPath>
                        </text>
                    </g>

                    <circle className="cr-cercle-interieur" cx="100" cy="100" r="62" />

                    {/* Comète d'or : l'indicateur de chargement */}
                    <circle className="cr-orbite" cx="100" cy="100" r="92" />
                    <circle className="cr-comete" cx="100" cy="100" r="92" />

                    {/* Le cristal */}
                    <g className="cr-cristal">
                        <path className="cr-lueur" d="M100 58 L118 96 L100 142 L82 96 Z" />
                        <path className="cr-facette cr-facette--contour" pathLength="1" d="M100 58 L118 96 L100 142 L82 96 Z" />
                        <path className="cr-facette cr-facette--couronne" pathLength="1" d="M82 96 L118 96" />
                        <path className="cr-facette cr-facette--interne" pathLength="1" d="M100 58 L92 96 L100 142 M100 58 L108 96 L100 142" />
                    </g>

                    <path
                        className="cr-etincelle"
                        d="M100 46 L101.1 51.9 L107 53 L101.1 54.1 L100 60 L98.9 54.1 L93 53 L98.9 51.9 Z"
                    />
                </svg>

                <p className="cr-message">
                    {/* Ancien texte, gardé au cas où : Le cristal s&apos;éveille */}
                    Chargement en cours
                    <span className="cr-points" aria-hidden="true">
                        <span>.</span>
                        <span>.</span>
                        <span>.</span>
                    </span>
                </p>
                <span className="cr-ornement" aria-hidden="true" />
            </div>
        </div>
    );
}