'use server';

import { revalidatePath } from "next/cache";
import { getUtilisateurConnecte } from "./auth";
import { wc } from "./woocommerce";
import { getFavoris } from "./favoris";

export async function ajouterFavoris(idProduit) {
    const id = Number(idProduit);
    const user = await getUtilisateurConnecte();

    const favoris = await getFavoris();
    if (!favoris.includes(id)) favoris.push(id);

    await wc((api) => api.put(`customers/${user.id}`, { meta_data: [{ key: 'favoris', value: favoris }] }));
    revalidatePath('/', 'layout');
    return { favoris }
}

export async function retirerFavoris(idProduit) {
    const id = Number(idProduit);
    const user = await getUtilisateurConnecte();

    let favoris = await getFavoris();
    if (favoris.includes(id)) favoris = favoris.filter((f) => f !== id);

    await wc((api) => api.put(`customers/${user.id}`, { meta_data: [{ key: 'favoris', value: favoris }] }));
    revalidatePath('/', 'layout');
    return { favoris }
}