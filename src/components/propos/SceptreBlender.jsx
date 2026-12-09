"use client";

// Sceptre de la page À propos, chargé depuis le modèle Blender (.glb).
// Modèle : sceptre_amethyste.glb (ébène laquée, or poli, couronne de pétales, pointe d'améthyste).
// Le modèle est automatiquement centré et mis à la bonne taille.
// Effets conservés :
//   - vue éclatée (section « Savoir-faire ») : la pierre, la monture en or et le manche s'écartent
//   - le cristal s'illumine en bas de page (section « Votre sceptre vous attend »)

import * as THREE from "three";

// React
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

// Chemin du modèle : public/object3D/sceptre_propos/sceptre_amethyste.glb
const CHEMIN = "/object3D/sceptre_propos/sceptre_amethyste.glb";

// Hauteur du sceptre dans la scène
const HAUTEUR = 4;

// Couleur de la lueur du cristal (violet améthyste)
const COULEUR_CRISTAL = "#b47cff";

// Vue éclatée : chaque objet est rangé selon le début de son nom dans Blender.
//   pierre : la pointe d'améthyste
//   metal  : toute la monture en or de la tête (griffes, pétales, tulipe, petites pierres serties)
//   bois   : le manche et tout ce qui est fixé dessus (bagues, perles, embout)
const GROUPES = {
    pierre: ["pierre_amethyste"],
    metal: ["griffe", "petale", "col_tulipe", "cabochon", "perles_col"],
    bois: ["manche", "bague", "perles_milieu", "perles_embout", "embout"],
};

// Écart de chaque groupe en vue éclatée (vers le haut si positif)
const ECARTS = { pierre: 0.9, metal: 0.35, bois: -0.45 };

// Les matériaux procéduraux de Blender (veinage, usure de l'or, absorption de la pierre)
// ne passent pas dans le .glb : on les recrée ici, réglés pour Three.js.
function creerMateriaux() {
    return {
        ebene: new THREE.MeshPhysicalMaterial({
            name: "ebene",
            color: "#0d0907",
            roughness: 0.38,
            clearcoat: 0.8, // vernis laqué
            clearcoatRoughness: 0.06,
        }),
        or: new THREE.MeshStandardMaterial({
            name: "or",
            color: "#e3b45e",
            metalness: 1,
            roughness: 0.16,
            envMapIntensity: 1.2,
        }),
        amethyste: new THREE.MeshPhysicalMaterial({
            name: "amethyste",
            color: "#c9a2ff",
            transmission: 1, // verre / cristal
            thickness: 0.05,
            ior: 1.544,
            roughness: 0.02,
            attenuationColor: new THREE.Color("#6b1fd6"),
            attenuationDistance: 0.25,
            emissive: new THREE.Color(COULEUR_CRISTAL),
            emissiveIntensity: 0, // s'allume seulement en bas de page
            toneMapped: false, // permet au Bloom de faire briller le cristal
        }),
        // Les petites pierres serties : pas de transmission (trop petites, coûteux pour rien)
        cabochon: new THREE.MeshPhysicalMaterial({
            name: "cabochon",
            color: "#7a3ff0",
            roughness: 0.05,
            clearcoat: 1,
            clearcoatRoughness: 0.02,
        }),
    };
}

function normaliser(texte) {
    return texte.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function trouverGroupe(nom) {
    for (const type of ["pierre", "metal", "bois"]) {
        if (GROUPES[type].some((debut) => nom.startsWith(debut))) return type;
    }
    return null;
}

function choisirMateriau(nomObjet, nomMateriau, materiaux) {
    if (nomObjet.startsWith("pierre")) return materiaux.amethyste;
    if (nomObjet.startsWith("cabochon")) return materiaux.cabochon;
    if (nomMateriau.includes("ebene") || nomObjet.startsWith("manche")) return materiaux.ebene;
    return materiaux.or; // tout le reste du modèle est en or
}

export default function SceptreBlender({ progression, etat, hauteur = HAUTEUR, rotation = [0, 0, 0] }) {
    const { scene } = useGLTF(CHEMIN);
    const lumiere = useRef();

    const { modele, parties, materiauxPierre, echelle, centre, centrePierre } = useMemo(() => {
        const copie = scene.clone(true);
        copie.updateMatrixWorld(true);

        const materiaux = creerMateriaux();
        const trouvees = [];
        const nonClasses = [];
        const boitePierre = new THREE.Box3();

        copie.traverse((objet) => {
            if (!objet.isMesh) return;

            const nomObjet = normaliser(objet.name);
            const nomMateriau = normaliser(objet.material?.name ?? "");

            // Matériau adapté à Three.js (le matériau d'origine du cache n'est pas modifié)
            objet.material = choisirMateriau(nomObjet, nomMateriau, materiaux);

            const type = trouverGroupe(nomObjet);
            if (!type) {
                nonClasses.push(objet.name);
                return;
            }

            // Direction « vers le haut du sceptre » exprimée dans le repère du parent
            const inverse = new THREE.Matrix4().copy(objet.parent.matrixWorld).invert();
            const origine = new THREE.Vector3(0, 0, 0).applyMatrix4(inverse);
            const direction = new THREE.Vector3(0, 1, 0).applyMatrix4(inverse).sub(origine);

            trouvees.push({ objet, type, base: objet.position.clone(), direction });

            if (type === "pierre") boitePierre.expandByObject(objet);
        });

        // Centre et taille du modèle entier
        const boite = new THREE.Box3().setFromObject(copie);
        const taille = boite.getSize(new THREE.Vector3());
        const plusGrand = Math.max(taille.x, taille.y, taille.z) || 1;

        if (process.env.NODE_ENV !== "production") {
            const compte = (t) => trouvees.filter((p) => p.type === t).length;
            console.log(
                `[SceptreBlender] pierre : ${compte("pierre")}, métal : ${compte("metal")}, bois : ${compte("bois")}`,
            );
            if (nonClasses.length) console.warn("[SceptreBlender] objets non classés (ne bougent pas) :", nonClasses);
        }

        return {
            modele: copie,
            parties: trouvees,
            materiauxPierre: [materiaux.amethyste],
            echelle: hauteur / plusGrand,
            centre: boite.getCenter(new THREE.Vector3()),
            centrePierre: boitePierre.isEmpty() ? null : boitePierre.getCenter(new THREE.Vector3()),
        };
    }, [scene, hauteur]);

    useFrame((_, delta) => {
        // Vue éclatée : 0 = assemblé, 1 = éclaté (valeur calculée par le Rig)
        const eclatement = etat.current?.eclatement ?? 0;
        for (const partie of parties) {
            const ecart = (ECARTS[partie.type] * eclatement) / echelle;
            partie.objet.position.copy(partie.base).addScaledVector(partie.direction, ecart);
        }

        // Le cristal s'illumine dans les 20 derniers % de la page (éteint le reste du temps)
        const fin = THREE.MathUtils.smoothstep(progression.current, 0.8, 1);
        const cible = fin * 2.5;
        for (const materiau of materiauxPierre) {
            materiau.emissiveIntensity = THREE.MathUtils.damp(materiau.emissiveIntensity, cible, 4, delta);
        }
        if (lumiere.current) lumiere.current.intensity = 1 + fin * 20;
    });

    return (
        <group rotation={rotation} scale={echelle}>
            <group position={[-centre.x, -centre.y, -centre.z]}>
                <primitive object={modele} />
                {centrePierre && (
                    <pointLight
                        ref={lumiere}
                        position={centrePierre}
                        color={COULEUR_CRISTAL}
                        intensity={1}
                        distance={4}
                        decay={2}
                    />
                )}
            </group>
        </group>
    );
}

// Commence le téléchargement du modèle dès l'arrivée sur le site
useGLTF.preload(CHEMIN);