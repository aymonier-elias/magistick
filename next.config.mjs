// Les images produits sont hébergées par WordPress (médiathèque) : next/image
// n'optimise que les domaines autorisés ici. WC_URL vient de .env.local.
function imagesWordPress() {
  if (!process.env.WC_URL) return [];
  const url = new URL(process.env.WC_URL);
  return [{
    protocol: url.protocol.replace(':', ''),
    hostname: url.hostname,
    port: url.port,
    pathname: '/wp-content/uploads/**',
  }];
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // En développement, Next.js bloque les scripts de la page quand le site est ouvert par une autre
  // adresse que localhost : la page reste alors sur le chargement et plus rien d'interactif ne marche
  // (accueil 3D, quiz, effets, lettre du contact). On autorise les adresses du réseau local
  // (ordinateur ouvert par son IP, téléphone ou tablette sur le même Wi-Fi). Sans effet en production.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '*.local'],
  images: {
    remotePatterns: imagesWordPress(),
  },
  async headers() {
    return [
      {
        // Modèles 3D sans version dans l'URL (ex. décor de l'accueil) :
        // 1 jour de cache, puis resservis depuis le cache pendant la revalidation.
        source: '/object3D/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
      {
        // Modèles 3D versionnés (?v=..., voir src/bdd/modeles3d.js) : la version
        // change avec le fichier, on peut donc les garder 1 an en cache.
        // Placé après la règle précédente pour la remplacer quand ?v est présent.
        source: '/object3D/:path*',
        has: [{ type: 'query', key: 'v' }],
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/reco/:path*',
        destination: 'http://87.106.123.73:8000/api/:path*',
      },
    ];
  },
};

export default nextConfig;
