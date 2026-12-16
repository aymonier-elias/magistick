"use client";

// Formulaire d'adresse pour passer commande (livraison en France uniquement).
// Pas besoin d'envoyer le panier : le serveur le retrouve grâce au cookie
// panier_token, et WooCommerce recalcule lui-même les prix.
//
// Adresse : suggestions de la Base Adresse Nationale pendant la saisie.
// Dès que code postal + ville sont connus, l'adresse est envoyée au panier
// (enregistrerAdresse) : WooCommerce calcule les options de livraison.

// React
import { useActionState, useEffect, useRef, useState, useTransition } from "react";

// bdd
import { enregistrerAdresse, passerCommande } from "@/bdd/panier/actions";

// Composants
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BoutonPrincipal, Champ, ChampTelephone } from "@/components/form/Champ";

// Utils
import { MESSAGE_NUMERO_RUE, PATTERN_NUMERO_RUE } from "@/utils/adresse";

// API Adresse (IGN / Géoplateforme) : gratuite, sans clé, France uniquement
const API_ADRESSE = "https://data.geopf.fr/geocodage/search";


// client : adresse de facturation du client connecté (billing WooCommerce), pour pré-remplir.
// aLivraison : le panier a déjà des options de livraison (adresse déjà envoyée).
export default function FormulaireCommande({ client = {}, aLivraison = false, children }) {
    // passerCommande est une Server Action ('use server') : le navigateur
    // ne reçoit qu'une référence pour l'appeler, jamais son code ni les clés.
    const [etat, action, enCours] = useActionState(passerCommande, null);

    // Champs d'adresse contrôlés : les suggestions doivent pouvoir les remplir
    const [adresse, setAdresse] = useState(client.address_1 ?? "");
    const [codePostal, setCodePostal] = useState(client.postcode ?? "");
    const [ville, setVille] = useState(client.city ?? "");

    const [suggestions, setSuggestions] = useState([]);
    const [erreurAdresse, setErreurAdresse] = useState(null);
    const [, demarrer] = useTransition();
    const requete = useRef(null);
    // Adresse venant d'une suggestion (ou du profil) : pas besoin de la rechercher
    const [adresseConnue, setAdresseConnue] = useState(client.address_1 ?? "");

    // Envoie l'adresse au panier pour calculer la livraison
    const envoyerAdresse = (champs) => {
        if (!/^\d{5}$/.test(champs.codePostal) || !champs.ville) return;
        demarrer(async () => {
            const resultat = await enregistrerAdresse(champs);
            setErreurAdresse(resultat?.erreur ?? null);
        });
    };

    // Adresse pré-remplie (client connecté) : on l'envoie une fois au chargement
    useEffect(() => {
        if (!aLivraison) envoyerAdresse({ adresse, codePostal, ville });
        // Une seule fois, au montage
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Suggestions : 300 ms après la dernière frappe, à partir de 3 caractères
    const rechercher = adresse.trim().length >= 3 && adresse !== adresseConnue;
    useEffect(() => {
        if (!rechercher) return;
        const minuteur = setTimeout(async () => {
            requete.current?.abort(); // annule la recherche précédente
            requete.current = new AbortController();
            try {
                const url = `${API_ADRESSE}?index=address&limit=5&q=${encodeURIComponent(adresse)}`;
                const reponse = await fetch(url, { signal: requete.current.signal });
                const donnees = await reponse.json();
                // Seulement les adresses complètes (avec numéro de rue) :
                // les rues et villes seules ne sont pas livrables
                setSuggestions(
                    donnees.features
                        ?.map((f) => f.properties)
                        .filter((s) => s.type === "housenumber") ?? []
                );
            } catch (e) {
                // Recherche annulée ou API indisponible : la saisie manuelle reste possible
                if (e.name !== "AbortError") setSuggestions([]);
            }
        }, 300);
        return () => clearTimeout(minuteur);
    }, [adresse, rechercher]);

    // Clic sur une suggestion : remplit les champs et calcule la livraison
    const choisir = (s) => {
        const champs = { adresse: s.name, codePostal: s.postcode, ville: s.city };
        setAdresseConnue(champs.adresse);
        setAdresse(champs.adresse);
        setCodePostal(champs.codePostal);
        setVille(champs.ville);
        setSuggestions([]);
        envoyerAdresse(champs);
    };

    // Saisie manuelle : envoi quand on quitte le code postal ou la ville
    const finSaisie = () => envoyerAdresse({ adresse, codePostal, ville });

    return (
        <form id="form-commande" action={action}>
            {etat?.erreur ? <p className="commande-alerte" role="alert">{etat.erreur}</p> : null}

            {/* Carte 01 : Coordonnées */}
            <fieldset className="commande-carte aura-bordure">
                <legend className="commande-carte-titre">
                    <span className="commande-numero">01</span>
                    Coordonnées
                </legend>

                <div className="commande-grille-2">
                    <Champ label="Prénom" name="prenom" autoComplete="given-name" defaultValue={client.first_name ?? ""} required maxLength="50" />
                    <Champ label="Nom" name="nom" autoComplete="family-name" defaultValue={client.last_name ?? ""} required maxLength="100" />
                </div>

                <div className="commande-grille-2">
                    <Champ label="E-Mail" name="email" type="email" autoComplete="email" defaultValue={client.email ?? ""} required maxLength="254" />
                    <ChampTelephone name="telephone" defaultValue={client.phone ?? ""} required />
                </div>
            </fieldset>

            {/* Carte 02 : Adresse de livraison */}
            <fieldset className="commande-carte aura-bordure">
                <legend className="commande-carte-titre">
                    <span className="commande-numero">02</span>
                    Adresse de livraison
                </legend>

                <div className="commande-adresse-wrapper">
                    <Champ
                        label="Adresse"
                        name="adresse"
                        autoComplete="address-line1"
                        value={adresse}
                        onChange={(e) => setAdresse(e.target.value)}
                        // Doit commencer par un numéro (règle partagée avec le serveur)
                        pattern={PATTERN_NUMERO_RUE}
                        title={MESSAGE_NUMERO_RUE}
                        required
                        maxLength="200"
                    />
                    {rechercher && suggestions.length > 0 && (
                        <ul className="commande-suggestions" aria-label="Suggestions d'adresse">
                            {suggestions.map((s) => (
                                <li key={s.id}>
                                    <button type="button" onClick={() => choisir(s)}>{s.label}</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <Champ label="Complément" name="complement" autoComplete="address-line2" defaultValue={client.address_2 ?? ""} />

                <div className="commande-grille-2">
                    <Champ
                        label="Code Postal"
                        name="codePostal"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        value={codePostal}
                        onChange={(e) => setCodePostal(e.target.value)}
                        onBlur={finSaisie}
                        required
                        maxLength="12"
                    />
                    <Champ
                        label="Ville"
                        name="ville"
                        autoComplete="address-level2"
                        value={ville}
                        onChange={(e) => setVille(e.target.value)}
                        onBlur={finSaisie}
                        required
                        maxLength="85"
                    />
                </div>
                {erreurAdresse ? <p className="commande-alerte" role="alert">{erreurAdresse}</p> : null}
            </fieldset>

            {/* Carte 03 : ShippingZoneRadio s'affichera ici */}
            {children}

            {/* Boutons du bas : Retour à gauche + le BoutonPrincipal de ton ami à droite */}
            <div className="commande-actions-bas">
                <Link href="/panier" className="commande-bouton-retour">
                    <ArrowLeft size={16} aria-hidden="true" />
                    Retour au panier
                </Link>
            </div>
        </form>
    );
}
