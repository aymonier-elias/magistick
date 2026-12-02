import 'server-only';
import { getUtilisateurConnecte } from './auth';
import { wc } from './woocommerce';
import { urlModele3d } from './modeles3d';

export async function getFavoris() {
    const user = await getUtilisateurConnecte();
    if (!user) return []

    const data = await wc((api) => api.get(`customers/${user.id}`, { _fields: 'meta_data' }))

    const favoris = data.meta_data.find((e) => e.key === 'favoris')?.value;
    if (Array.isArray(favoris)) return favoris.map(Number);
    return favoris ? [Number(favoris)] : [];
}

export async function getFavorisDetailed() {
    const ids = await getFavoris();
    if (!ids.length) return [];

    const produits = await wc((api) =>
        api.get('products', { include: ids.join(','), per_page: ids.length, status: 'publish' })
    );

    return produits.map((p) => ({
        ...p, modele3d: urlModele3d(p)
    }));
}