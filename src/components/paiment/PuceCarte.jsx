// Puce dorée de la carte bancaire (décorative).
// Taille réglable avec className ou width ; la hauteur suit.
export default function PuceCarte({ width = 50, ...reste }) {
    return (
        <svg viewBox="0 0 50 38" width={width} fill="none" aria-hidden="true" {...reste}>
            <defs>
                <linearGradient id="puce-or" x1="0" y1="0" x2="50" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#F9E7A8" />
                    <stop offset="0.45" stopColor="#D9B14F" />
                    <stop offset="0.7" stopColor="#F3D98B" />
                    <stop offset="1" stopColor="#B08428" />
                </linearGradient>
            </defs>

            {/* Plaque */}
            <rect x="0.75" y="0.75" width="48.5" height="36.5" rx="6.5" fill="url(#puce-or)" stroke="#8A6520" strokeWidth="1" />

            {/* Contacts : centre, puis traits vers les bords */}
            <g stroke="#8A6520" strokeWidth="1.2" strokeLinecap="round">
                <rect x="18" y="11" width="14" height="16" rx="4" />
                <path d="M1 13h11l6 3M1 25h11l6-3M49 13H38l-6 3M49 25H38l-6-3" />
                <path d="M1 19h17M32 19h17M25 1v10M25 27v10" />
            </g>
        </svg>
    );
}
