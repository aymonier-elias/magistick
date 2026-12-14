"use client";

// Scène 3D en fond de la page À propos.
// Le canvas est fixe derrière le contenu. Chaque élément [data-etape] de la page
// correspond à une étape de ETAPES ci-dessous (dans l'ordre) : en défilant,
// le sceptre passe d'une étape à l'autre,
// la souris l'incline légèrement.

import * as THREE from "three";

// React
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

// Composants
// Ancien sceptre fait en code : import Sceptre from "./Sceptre";
import SceptreBlender from "./SceptreBlender";

// Une « pose » par élément [data-etape] de la page (t : 0 = premier, 1 = dernier).
// Chaque pose a son propre angle, sa propre caméra et sa propre animation au repos.
//   x, y        : position du sceptre        rotX/Y/Z : orientation (radians)
//   echelle     : taille                     cam      : position de la caméra
//   eclatement  : 0 = assemblé, 1 = vue éclatée (bois / métal / cristal séparés)
//   repos       : "toupie" = tourne lentement, "balancier" = oscille, "fixe" = presque immobile
const ETAPES = [
    // Le sceptre reste debout et se place à côté du texte, du côté opposé.
    // La caméra ne bouge pas : seul le sceptre glisse d'une section à l'autre.

    // 1. Bannière (Hero) : caché sous l'écran, il monte quand on arrive sur la section Histoire
    { t: 0, x: 2.3, y: -6, rotX: 0, rotY: 0, rotZ: -0.08, echelle: 0.9, cam: [0, 0, 7], eclatement: 0, repos: "toupie" },
    // 2. Histoire : texte à gauche → sceptre à droite
    { t: 0.25, x: 2.3, y: -0.1, rotX: 0, rotY: 0, rotZ: -0.08, echelle: 0.9, cam: [0, 0, 7], eclatement: 0, repos: "toupie" },
    // 3. Savoir-faire : texte à droite → sceptre à gauche (penché dans l'autre sens)
    { t: 0.5, x: -2.3, y: -0.1, rotX: 0, rotY: 0, rotZ: 0.08, echelle: 0.9, cam: [0, 0, 7], eclatement: 0, repos: "toupie" },
    // 4. Sur mesure : texte à gauche → sceptre à droite
    { t: 0.75, x: 2.3, y: -0.1, rotX: 0, rotY: 0, rotZ: -0.08, echelle: 0.9, cam: [0, 0, 7], eclatement: 0, repos: "toupie" },
    // 5. Appel à l'action : couché sous le titre, il le souligne (pierre à droite)
    {
        t: 1,
        x: 0,
        y: 0.6,
        rotX: 0.1,
        rotY: 0,
        rotZ: -Math.PI / 2,
        echelle: 1.25,
        cam: [0, 0, 6.4],
        eclatement: 0,
        repos: "fixe",
    },
];

const CLES = ["x", "y", "rotX", "rotY", "rotZ", "echelle", "eclatement"];
const LARGEUR_REFERENCE = 7.8; // largeur visible de la scène sur un écran 16/9

// Vitesse de rotation (rad/s) et amplitude d'oscillation pour chaque animation au repos
const REPOS = {
    toupie: { vitesse: 0.35, oscillation: 0 },
    "toupie-rapide": { vitesse: 1.6, oscillation: 0 },
    balancier: { vitesse: 0, oscillation: 0.25 },
    fixe: { vitesse: 0, oscillation: 0.05 },
};

// Interpole entre les deux poses qui encadrent t.
// Le mouvement ne se fait qu'au milieu du trajet (entre 25 % et 75 %) :
// le sceptre reste posé pendant qu'on lit une section, puis change de pose.
function echantillonner(t) {
    const p = THREE.MathUtils.clamp(t, 0, 1);
    let i = 0;
    while (i < ETAPES.length - 2 && p > ETAPES[i + 1].t) i++;
    const a = ETAPES[i];
    const b = ETAPES[i + 1];
    const local = (p - a.t) / (b.t - a.t);
    const k = THREE.MathUtils.smootherstep(local, 0.25, 0.75);

    const resultat = {};
    for (const cle of CLES) resultat[cle] = THREE.MathUtils.lerp(a[cle], b[cle], k);
    resultat.cam = a.cam.map((v, j) => THREE.MathUtils.lerp(v, b.cam[j], k));
    // Animation au repos : celle de la pose la plus proche, fondue entre les deux
    const ra = REPOS[a.repos];
    const rb = REPOS[b.repos];
    resultat.vitesse = THREE.MathUtils.lerp(ra.vitesse, rb.vitesse, k);
    resultat.oscillation = THREE.MathUtils.lerp(ra.oscillation, rb.oscillation, k);
    return resultat;
}

function Rig({ progression, pointeur, etat, children }) {
    const groupe = useRef();
    const toupie = useRef(0); // angle accumulé par la rotation automatique

    useFrame((state, delta) => {
        const g = groupe.current;
        const e = echantillonner(progression.current);
        etat.current = e; // partagé avec le sceptre (vue éclatée)

        // Sur mobile la scène est plus étroite : on rapproche le sceptre du centre
        const ratio = Math.min(1, state.viewport.width / LARGEUR_REFERENCE);
        const amorti = (actuel, cible, vitesse = 3) => THREE.MathUtils.damp(actuel, cible, vitesse, delta);

        // Rotation automatique : quand elle s'arrête, on ramène l'angle au tour complet
        // le plus proche pour que la pose suivante soit toujours vue sous le bon angle
        if (e.vitesse > 0.02) {
            toupie.current += e.vitesse * delta;
        } else {
            const tourComplet = Math.round(toupie.current / (Math.PI * 2)) * Math.PI * 2;
            toupie.current = amorti(toupie.current, tourComplet, 2);
        }
        const balancier = Math.sin(state.clock.elapsedTime * 0.9) * e.oscillation;

        g.position.x = amorti(g.position.x, e.x * ratio);
        g.position.y = amorti(g.position.y, e.y);
        g.rotation.x = amorti(g.rotation.x, e.rotX - pointeur.current.y * 0.12);
        g.rotation.y = amorti(g.rotation.y, e.rotY + toupie.current + balancier + pointeur.current.x * 0.3);
        g.rotation.z = amorti(g.rotation.z, e.rotZ + balancier * 0.3);
        g.scale.setScalar(amorti(g.scale.x, e.echelle * 0.75 * (ratio < 1 ? 0.85 : 1)));

        // La caméra bouge elle aussi, plus lentement que le sceptre (effet travelling)
        const cam = state.camera;
        cam.position.x = amorti(cam.position.x, e.cam[0] * ratio, 2);
        cam.position.y = amorti(cam.position.y, e.cam[1], 2);
        cam.position.z = amorti(cam.position.z, e.cam[2], 2);
        cam.lookAt(g.position.x * 0.35, g.position.y * 0.5, 0);
    });

    return <group ref={groupe}>{children}</group>;
}

// Éclairage « studio photo » : des panneaux lumineux virtuels se reflètent
// dans l'or et le cristal. Tout est généré sur place, rien n'est téléchargé.
// Pour détacher le sceptre du fond noir :
//   - lumière principale chaude de face
//   - deux lumières de contour (rim lights) placées DERRIÈRE le sceptre, violet et rose,
//     qui dessinent un liseré lumineux sur ses bords
//   - de grandes bandes verticales dans l'environnement, qui font courir
//     de longs reflets le long du manche laqué et de l'or
function Eclairage() {
    return (
        <>
            <ambientLight intensity={0.2} />
            {/* Principale */}
            <directionalLight position={[3, 4, 5]} intensity={1.6} color="#fff1dc" />
            {/* Contours (derrière le sceptre, z négatif) */}
            <directionalLight position={[-4, 2, -4]} intensity={2.4} color="#9b6bff" />
            <directionalLight position={[4, 1, -4]} intensity={1.8} color="#ff7ac8" />
            <spotLight position={[-4, 2, -3]} intensity={40} angle={0.5} penumbra={1} color="#8f5bff" />
            <Environment resolution={256}>
                <group rotation={[-Math.PI / 3, 0, 1]}>
                    <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
                    <Lightformer
                        form="rect"
                        intensity={2}
                        rotation-y={Math.PI / 2}
                        position={[-5, 1, -1]}
                        scale={[10, 2, 1]}
                    />
                    <Lightformer
                        form="rect"
                        intensity={2}
                        rotation-y={-Math.PI / 2}
                        position={[5, 1, 0]}
                        scale={[10, 2, 1]}
                        color="#c9a8ff"
                    />
                    <Lightformer form="ring" intensity={3} position={[0, -2, 6]} scale={3} color="#ffd9a0" />
                </group>
                {/* Bandes verticales façon softbox de photo produit : reflets le long du manche */}
                <Lightformer form="rect" intensity={6} position={[-3, 0, 2]} rotation-y={Math.PI / 4} scale={[0.6, 12, 1]} />
                <Lightformer
                    form="rect"
                    intensity={5}
                    position={[3, 0, 2]}
                    rotation-y={-Math.PI / 4}
                    scale={[0.6, 12, 1]}
                    color="#e2d0ff"
                />
                <Lightformer
                    form="rect"
                    intensity={4}
                    position={[0, 0, -4]}
                    rotation-y={Math.PI}
                    scale={[1.2, 12, 1]}
                    color="#b98cff"
                />
            </Environment>
        </>
    );
}

export default function ScenePropos() {
    const progression = useRef(0);
    const etat = useRef(null); // pose actuelle, calculée par le Rig à chaque image
    const pointeur = useRef({ x: 0, y: 0 });
    const [prete, setPrete] = useState(false);

    // Le canvas ne reçoit pas les clics (pointer-events: none) :
    // on suit donc le défilement et la souris sur la fenêtre.
    useEffect(() => {
        // Avancement de 0 à 1 calculé à partir des repères [data-etape] de la page.
        // On compare le MILIEU de l'écran au milieu de chaque section : le sceptre est posé
        // quand une section est centrée, et change de côté quand la suivante arrive au milieu.
        const majDefilement = () => {
            const reperes = Array.from(document.querySelectorAll("[data-etape]"));
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (reperes.length < 2) {
                progression.current = max > 0 ? window.scrollY / max : 0;
                return;
            }
            const centres = reperes.map((el) => {
                const r = el.getBoundingClientRect();
                return r.top + window.scrollY + r.height / 2;
            });
            const y = window.scrollY + window.innerHeight / 2;
            let c = 0;
            for (let i = 0; i < centres.length; i++) {
                if (y < centres[i]) break;
                const suivant = centres[i + 1];
                c = suivant === undefined ? i : i + (y - centres[i]) / Math.max(suivant - centres[i], 1);
            }
            // En bas de page, la dernière section ne peut pas toujours arriver au milieu : on force la fin
            if (window.scrollY >= max - 2) c = centres.length - 1;
            progression.current = c / (centres.length - 1);
        };
        const majPointeur = (e) => {
            pointeur.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointeur.current.y = (e.clientY / window.innerHeight) * 2 - 1;
        };

        majDefilement();
        window.addEventListener("scroll", majDefilement, { passive: true });
        window.addEventListener("resize", majDefilement);
        window.addEventListener("pointermove", majPointeur);
        return () => {
            window.removeEventListener("scroll", majDefilement);
            window.removeEventListener("resize", majDefilement);
            window.removeEventListener("pointermove", majPointeur);
        };
    }, []);

    return (
        <div className={`propos-scene ${prete ? "propos-scene-prete" : ""}`} aria-hidden="true">
            <Canvas
                camera={{ position: [0, 0, 7], fov: 35 }}
                dpr={[1, 2]}
                gl={{ antialias: false, powerPreference: "high-performance" }}
                onCreated={() => setPrete(true)}
            >
                <color attach="background" args={["#07051a"]} />
                {/* Brouillard repoussé : il ne doit toucher que les paillettes du fond, pas le sceptre */}
                <fog attach="fog" args={["#07051a", 10, 20]} />

                <Suspense fallback={null}>
                    <Eclairage />

                    <Rig progression={progression} pointeur={pointeur} etat={etat}>
                        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
                            {/* Modèle Blender : public/modeles/sceptre.glb */}
                            <SceptreBlender progression={progression} etat={etat} />
                        </Float>
                    </Rig>

                    {/* Post-traitement : halo lumineux et vignettage.
                        Pour un sceptre net : pas d'aberration chromatique ni de grain (ils floutaient les contours),
                        Bloom réservé aux zones vraiment lumineuses (reflet, pierre) et plus serré,
                        anticrénelage renforcé pour le manche fin. */}
                    <EffectComposer multisampling={8}>
                        <Bloom mipmapBlur luminanceThreshold={1.1} intensity={0.9} radius={0.5} />
                        {/* Vignettage adouci : à 0.85 il assombrissait le sceptre quand il passe sur les côtés */}
                        <Vignette offset={0.3} darkness={0.6} />
                    </EffectComposer>
                </Suspense>
            </Canvas>
        </div>
    );
}