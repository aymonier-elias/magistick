import { getFavorisDetailed } from "@/bdd/favoris/favoris";

export default async function favoris() {
    const favoris = await getFavorisDetailed();
    console.log(favoris);
} 