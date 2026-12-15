"use client";

// Canvas 3D d'un produit : modèle qui tourne sur lui-même, cadré par <Stage>.
//
// Partagé par la carte du catalogue (Apercu3D), l'animation de transition
// vers la page produit et la page produit elle-même. Tous utilisent les mêmes
// réglages (caméra, lumières, cadrage) : à taille égale, les rendus sont
// identiques, ce qui permet de passer de l'un à l'autre sans saut visible.

import { Suspense, useEffect, useRef } from "react";
import { Clone, Stage, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";

const VITESSE_ROTATION = 0.6; // radians par seconde

function Modele({ url }) {
    const { scene } = useGLTF(url);
    const groupe = useRef(null);

    // Rotation lente, calculée à partir de l'heure et non accumulée image par
    // image : tous les canvas affichent le même angle au même moment.
    useFrame(() => {
        if (groupe.current) {
            groupe.current.rotation.y = ((performance.now() / 1000) * VITESSE_ROTATION) % (Math.PI * 2);
        }
    });

    // Clone : la même scène ne peut pas être affichée dans deux canvas à la fois
    return (
        <group ref={groupe}>
            <Clone object={scene} />
        </group>
    );
}

// Prévient le parent quand le modèle est chargé et affiché.
// Monté dans le même <Suspense> que le modèle : l'effet ne s'exécute
// qu'une fois le modèle prêt. Deux images d'attente laissent à <Stage>
// le temps de centrer et cadrer le modèle.
function SignalPret({ onPret }) {
    const rappel = useRef(onPret);

    useEffect(() => {
        rappel.current = onPret;
    });

    useEffect(() => {
        let id = requestAnimationFrame(() => {
            id = requestAnimationFrame(() => rappel.current?.());
        });
        return () => cancelAnimationFrame(id);
    }, []);

    return null;
}

// actif : rendu en continu (false = en pause, ex. carte hors de l'écran)
// cadrageInstantane : la caméra se place directement, sans le zoom d'entrée
//   d'une seconde (indispensable pour que deux canvas aient le même cadrage)
// onPret : appelé une fois le modèle affiché
export default function Vue3D({ url, actif = true, cadrageInstantane = false, onPret }) {
    return (
        <Canvas
            frameloop={actif ? "always" : "never"}
            dpr={[1, 1.5]}
            camera={{ fov: 40, position: [0, 0, 4] }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
            <Suspense fallback={null}>
                <Stage
                    environment={null}
                    intensity={1}
                    adjustCamera={1.2}
                    shadows={false}
                    {...(cadrageInstantane ? { maxDuration: 0.001 } : {})}
                >
                    <Modele url={url} />
                </Stage>
                <ambientLight intensity={0.6} />
                <directionalLight position={[5, 5, 5]} intensity={1.5} />
                {onPret ? <SignalPret onPret={onPret} /> : null}
            </Suspense>
        </Canvas>
    );
}
