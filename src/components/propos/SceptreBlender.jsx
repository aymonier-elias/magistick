"use client";

// Sceptre de la page À propos, chargé depuis le modèle Blender (.glb).
// Modèle : sceptre_amethyste.glb (ébène laquée, or poli, couronne de pétales, pointe d'améthyste).
// Le modèle est automatiquement centré et mis à la bonne taille.
//
// Effets :
//   - reflet de lumière qui parcourt le sceptre du pied à la pierre, à intervalle régulier
//   - contour lumineux violet sur les bords (selon l'angle de vue) : le sceptre se détache du fond
//   - pierre à facettes irisées avec une lueur intérieure qui pulse, et des paillettes autour
//   - vue éclatée (section « Savoir-faire ») : la pierre, la monture en or et le manche s'écartent
//   - la pierre s'illumine fortement en bas de page (section « Votre sceptre vous attend »)

import * as THREE from "three";

// React
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles, useGLTF } from "@react-three/drei";

// Chemin du modèle : public/object3D/sceptre_propos/sceptre_amethyste.glb
const CHEMIN = "/object3D/sceptre_propos/sceptre_amethyste.glb";

// Hauteur du sceptre dans la scène
const HAUTEUR = 4;

// ----- Réglages des effets (à ajuster librement) -----
const COULEUR_CRISTAL = "#b47cff"; // lueur de la pierre
const COULEUR_CONTOUR = "#9d6bff"; // liseré lumineux sur les bords
const COULEUR_REFLET = "#fff0cf"; // bande de lumière qui parcourt le sceptre
const REFLET = {
    periode: 5, // un passage toutes les 5 s
    duree: 1.8, // temps pour aller du pied à la pierre (s)
    largeur: 0.05, // largeur de la bande (fraction de la hauteur du sceptre)
    intensite: 3, // > 1 : le Bloom la fait briller
};

// Vue éclatée : chaque objet est rangé selon le début de son nom dans Blender.
const GROUPES = {
    pierre: ["pierre_amethyste"],
    metal: ["griffe", "petale", "col_tulipe", "cabochon", "perles_col"],
    bois: ["manche", "bague", "perles_milieu", "perles_embout", "embout"],
};

// Écart de chaque groupe en vue éclatée (vers le haut si positif)
const ECARTS = { pierre: 0.9, metal: 0.35, bois: -0.45 };

// Uniforms partagés par tous les matériaux du sceptre (mis à jour à chaque image)
function creerUniforms() {
    return {
        uContour: { value: new THREE.Color(COULEUR_CONTOUR) },
        uForceContour: { value: 1 },
        uCouleurReflet: { value: new THREE.Color(COULEUR_REFLET) },
        uReflet: { value: -1 }, // position de la bande le long du sceptre (0 = pied, 1 = pierre)
        uLargeur: { value: REFLET.largeur },
        uForceReflet: { value: REFLET.intensite },
        uOrigine: { value: new THREE.Vector3() }, // pied du sceptre (repère monde)
        uAxe: { value: new THREE.Vector3(0, 1, 0) }, // direction pied → pierre (repère monde)
        uLongueur: { value: 1 },
    };
}

// Ajoute le contour lumineux et le reflet au shader standard de Three.js,
// sans toucher à l'éclairage normal du matériau.
function ajouterEffets(materiau, uniforms, multContour) {
    materiau.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.uniforms.uMultContour = { value: multContour };

        shader.vertexShader = shader.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vPosMonde;")
            .replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\nvPosMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;",
            );

        shader.fragmentShader = shader.fragmentShader
            .replace(
                "#include <common>",
                `#include <common>
                varying vec3 vPosMonde;
                uniform vec3 uContour;
                uniform float uForceContour;
                uniform float uMultContour;
                uniform vec3 uCouleurReflet;
                uniform float uReflet;
                uniform float uLargeur;
                uniform float uForceReflet;
                uniform vec3 uOrigine;
                uniform vec3 uAxe;
                uniform float uLongueur;`,
            )
            .replace(
                "#include <emissivemap_fragment>",
                `#include <emissivemap_fragment>
                // Contour : plus la surface est vue de biais, plus elle brille
                float fresnel = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
                totalEmissiveRadiance += uContour * pow(fresnel, 3.0) * uForceContour * uMultContour;
                // Reflet : bande lumineuse qui glisse le long de l'axe du sceptre
                float tAxe = dot(vPosMonde - uOrigine, uAxe) / uLongueur;
                float bande = exp(-pow((tAxe - uReflet) / uLargeur, 2.0));
                totalEmissiveRadiance += uCouleurReflet * bande * uForceReflet * (0.6 + 0.4 * fresnel);`,
            );
    };
    materiau.customProgramCacheKey = () => `sceptre-effets-${multContour}`;
    return materiau;
}

// Les matériaux procéduraux de Blender ne passent pas dans le .glb : on les recrée ici.
function creerMateriaux(uniforms) {
    return {
        ebene: ajouterEffets(
            new THREE.MeshPhysicalMaterial({
                name: "ebene",
                color: "#1c1411",
                roughness: 0.3,
                clearcoat: 1, // vernis laqué
                clearcoatRoughness: 0.04,
                envMapIntensity: 1.8,
            }),
            uniforms,
            0.7,
        ),
        or: ajouterEffets(
            new THREE.MeshStandardMaterial({
                name: "or",
                color: "#e8bb66",
                metalness: 1,
                roughness: 0.14,
                envMapIntensity: 1.8,
            }),
            uniforms,
            0.5,
        ),
        // Pierre opaque (pas de transmission : sur fond noir, du verre devient invisible).
        // Facettes nettes + reflets irisés + lueur intérieure.
        cristal: ajouterEffets(
            new THREE.MeshPhysicalMaterial({
                name: "cristal",
                color: "#9a5cff",
                roughness: 0.04,
                metalness: 0,
                clearcoat: 1,
                clearcoatRoughness: 0,
                iridescence: 0.8,
                iridescenceIOR: 1.3,
                envMapIntensity: 2.5,
                flatShading: true,
                emissive: new THREE.Color(COULEUR_CRISTAL),
                emissiveIntensity: 0.8,
                toneMapped: false, // permet au Bloom de faire briller la pierre
            }),
            uniforms,
            1.2,
        ),
        cabochon: ajouterEffets(
            new THREE.MeshPhysicalMaterial({
                name: "cabochon",
                color: "#7a3ff0",
                roughness: 0.05,
                clearcoat: 1,
                clearcoatRoughness: 0.02,
                emissive: new THREE.Color(COULEUR_CRISTAL),
                emissiveIntensity: 0.4,
            }),
            uniforms,
            0.8,
        ),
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
    if (nomObjet.startsWith("pierre")) return materiaux.cristal;
    if (nomObjet.startsWith("cabochon")) return materiaux.cabochon;
    if (nomMateriau.includes("ebene") || nomObjet.startsWith("manche")) return materiaux.ebene;
    return materiaux.or; // tout le reste du modèle est en or
}

export default function SceptreBlender({ progression, etat, hauteur = HAUTEUR, rotation = [0, 0, 0] }) {
    const { scene } = useGLTF(CHEMIN);
    const lumiere = useRef();
    const groupeModele = useRef();

    // Vecteurs réutilisés à chaque image (évite de créer des objets en boucle)
    const temp = useMemo(() => ({ pied: new THREE.Vector3(), tete: new THREE.Vector3() }), []);

    const { modele, parties, materiaux, uniforms, echelle, boite, centre, centrePierre } = useMemo(() => {
        const copie = scene.clone(true);
        copie.updateMatrixWorld(true);

        const uniforms = creerUniforms();
        const materiaux = creerMateriaux(uniforms);
        const trouvees = [];
        const nonClasses = [];
        const boitePierre = new THREE.Box3();

        copie.traverse((objet) => {
            if (!objet.isMesh) return;

            const nomObjet = normaliser(objet.name);
            const nomMateriau = normaliser(objet.material?.name ?? "");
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
            materiaux,
            uniforms,
            echelle: hauteur / plusGrand,
            boite,
            centre: boite.getCenter(new THREE.Vector3()),
            centrePierre: boitePierre.isEmpty() ? null : boitePierre.getCenter(new THREE.Vector3()),
        };
    }, [scene, hauteur]);

    useFrame((state, delta) => {
        const temps = state.clock.elapsedTime;

        // Vue éclatée : 0 = assemblé, 1 = éclaté (valeur calculée par le Rig)
        const eclatement = etat.current?.eclatement ?? 0;
        for (const partie of parties) {
            const ecart = (ECARTS[partie.type] * eclatement) / echelle;
            partie.objet.position.copy(partie.base).addScaledVector(partie.direction, ecart);
        }

        // Axe du sceptre dans le repère monde (il bouge avec le Rig et le Float)
        if (groupeModele.current) {
            temp.pied.set(centre.x, boite.min.y, centre.z);
            temp.tete.set(centre.x, boite.max.y, centre.z);
            groupeModele.current.localToWorld(temp.pied);
            groupeModele.current.localToWorld(temp.tete);
            uniforms.uOrigine.value.copy(temp.pied);
            uniforms.uAxe.value.copy(temp.tete).sub(temp.pied);
            uniforms.uLongueur.value = uniforms.uAxe.value.length() || 1;
            uniforms.uAxe.value.normalize();
        }

        // Reflet : la bande part sous le pied et finit au-dessus de la pierre, puis pause
        const cycle = temps % REFLET.periode;
        uniforms.uReflet.value =
            cycle < REFLET.duree ? THREE.MathUtils.lerp(-0.15, 1.15, cycle / REFLET.duree) : -1;

        // Lueur de la pierre : pulsation douce, puis forte illumination en bas de page
        const fin = THREE.MathUtils.smoothstep(progression.current, 0.8, 1);
        const pulsation = Math.sin(temps * 2.2) * 0.25;
        const cible = 0.8 + pulsation + fin * 2.5;
        materiaux.cristal.emissiveIntensity = THREE.MathUtils.damp(materiaux.cristal.emissiveIntensity, cible, 4, delta);
        uniforms.uForceContour.value = 1 + fin * 0.8;

        if (lumiere.current) lumiere.current.intensity = 2 + pulsation * 2 + fin * 20;
    });

    return (
        <group rotation={rotation} scale={echelle}>
            <group ref={groupeModele} position={[-centre.x, -centre.y, -centre.z]}>
                <primitive object={modele} />
                {centrePierre && (
                    <>
                        {/* Lumière dans la pierre : elle éclaire les griffes et les pétales en violet */}
                        <pointLight
                            ref={lumiere}
                            position={centrePierre}
                            color={COULEUR_CRISTAL}
                            intensity={2}
                            distance={4}
                            decay={2}
                        />
                        {/* Paillettes autour de la pierre */}
                        <Sparkles
                            position={centrePierre}
                            count={26}
                            scale={[0.14, 0.2, 0.14]}
                            size={2.6}
                            speed={0.45}
                            color="#dcc6ff"
                        />
                        <Sparkles
                            position={centrePierre}
                            count={10}
                            scale={[0.2, 0.26, 0.2]}
                            size={3.5}
                            speed={0.3}
                            color="#ffd9a0"
                        />
                    </>
                )}
            </group>
        </group>
    );
}

// Commence le téléchargement du modèle dès l'arrivée sur le site
useGLTF.preload(CHEMIN);