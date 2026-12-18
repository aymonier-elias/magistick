// Illustration de l'atelier (page Contact) : dessin au trait, façon gravure, aux couleurs du site.
// Fenêtre en ogive ouverte sur la nuit, établi avec un sceptre en cours de façonnage,
// bougie, outils accrochés au mur et étagère de fioles. Aucun fichier image à charger.

const ROSE = "#e35c98";
const OR = "#d9b56b";
const LIGNE = "rgba(255, 214, 236, 0.55)";

export default function IllustrationAtelier() {
    return (
        <svg className="atelier-dessin" viewBox="0 0 400 230" role="img" aria-label="Dessin de l'atelier MagiStick : un sceptre sur l'établi, devant une fenêtre ouverte sur la nuit">
            <defs>
                <radialGradient id="atelier-halo">
                    <stop offset="0" stopColor={ROSE} stopOpacity="0.55" />
                    <stop offset="1" stopColor={ROSE} stopOpacity="0" />
                </radialGradient>
                <radialGradient id="atelier-flamme">
                    <stop offset="0" stopColor="#ffe3a8" stopOpacity="0.5" />
                    <stop offset="1" stopColor={OR} stopOpacity="0" />
                </radialGradient>
            </defs>

            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {/* Fenêtre en ogive, ciel étoilé */}
                <g stroke={LIGNE} strokeWidth="1.4">
                    <path d="M150 150V72Q150 34 200 18Q250 34 250 72V150Z" />
                    <path d="M158 150V74Q158 42 200 27Q242 42 242 74V150" opacity="0.6" />
                    <path d="M200 27V150M158 100H242" opacity="0.6" />
                </g>
                <path d="M224 52a9 9 0 1 0 6 14a7 7 0 1 1 -6 -14Z" stroke={OR} strokeWidth="1.3" />
                <g stroke={OR} strokeWidth="1.1">
                    <path d="M176 60v6M173 63h6" />
                    <path d="M185 118v4M183 120h4" />
                    <path d="M222 124v5M219.5 126.5h5" />
                    <path d="M172 88v4M170 90h4" />
                </g>

                {/* Outils accrochés au mur, à gauche */}
                <g stroke={LIGNE} strokeWidth="1.3">
                    <path d="M40 44H120" />
                    <circle cx="56" cy="44" r="2" /><circle cx="84" cy="44" r="2" /><circle cx="108" cy="44" r="2" />
                    {/* marteau */}
                    <path d="M56 46V92M48 92H64V100H48Z" />
                    {/* compas */}
                    <path d="M84 46L76 96M84 46L92 96M79 76H89" />
                    {/* lime */}
                    <path d="M108 46V60M105 60H111L110 102H106Z" />
                    <path d="M106.5 68H109.5M106.5 76H109.5M106.5 84H109.5M106.5 92H109.5" opacity="0.6" />
                </g>

                {/* Étagère de fioles, à droite */}
                <g stroke={LIGNE} strokeWidth="1.3">
                    <path d="M282 76H368M290 76V82M360 76V82" />
                    <path d="M294 76V62Q294 56 299 56H303Q308 56 308 62V76M298 56V50H304V56" />
                    <path d="M318 76Q312 70 316 63L320 58V50H326V58L330 63Q334 70 328 76Z" />
                    <path d="M342 76V54H354V76M340 54H356" />
                    <path d="M282 112H368M290 112V118M360 112V118" />
                    <path d="M296 112V96H316V112M300 96V91H312V96" />
                    <path d="M330 112L334 92H350L354 112" />
                </g>
                <g fill={ROSE} stroke="none" opacity="0.35">
                    <path d="M295 76V66H307V76Z" />
                    <path d="M318.5 75Q314 70 317 66H329Q332 70 327.5 75Z" />
                </g>

                {/* Établi */}
                <g stroke={LIGNE} strokeWidth="1.5">
                    <path d="M20 174H380M24 182H376" />
                    <path d="M44 182V230M356 182V230M40 214H360" opacity="0.7" />
                    <path d="M120 178H150M230 178H262" opacity="0.4" />
                </g>

                {/* Bougie */}
                <circle cx="96" cy="130" r="24" fill="url(#atelier-flamme)" stroke="none" />
                <g stroke={OR} strokeWidth="1.4">
                    <path d="M89 174V144H103V174" />
                    <path d="M89 150Q92 153 95 149" opacity="0.7" />
                    <path d="M84 174H108" />
                    <path d="M96 144V140" />
                    <path d="M96 140Q90 133 96 122Q102 133 96 140Z" fill="rgba(255, 227, 168, 0.35)" />
                </g>

                {/* Sceptre debout dans son support, gemme qui luit */}
                <circle cx="200" cy="78" r="30" fill="url(#atelier-halo)" stroke="none" />
                <g stroke={OR} strokeWidth="1.5">
                    <path d="M186 174H214L208 162H192Z" />
                    <path d="M197 162V100M203 162V100" />
                    <path d="M195 140H205M195 120H205" opacity="0.7" />
                    <path d="M190 100Q190 90 200 92Q210 90 210 100Z" />
                    <path d="M190 100Q184 92 188 84M210 100Q216 92 212 84" />
                </g>
                <path d="M200 64L210 78L200 92L190 78Z" stroke={ROSE} strokeWidth="1.6" fill="rgba(227, 92, 152, 0.28)" />
                <path d="M190 78H210M200 64L196 78L200 92L204 78Z" stroke={ROSE} strokeWidth="0.9" opacity="0.7" />
                <g stroke={ROSE} strokeWidth="1.1" opacity="0.8">
                    <path d="M200 50v6M178 78h-6M228 78h-6" />
                    <path d="M184 62l-4 -4M216 62l4 -4" />
                </g>

                {/* Copeaux, burin et gemme taillée posés sur l'établi */}
                <g stroke={LIGNE} strokeWidth="1.2">
                    <path d="M252 172L300 160M296 158L306 160L300 166" />
                    <path d="M126 172q6 -6 12 0M138 172q5 -5 10 0" opacity="0.6" />
                </g>
                <path d="M322 172L330 162H342L350 172L336 168Z" stroke={ROSE} strokeWidth="1.3" fill="rgba(227, 92, 152, 0.18)" />
            </g>
        </svg>
    );
}
