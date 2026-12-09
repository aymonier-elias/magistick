"use client";

// Version du sceptre qui charge le modèle fait sous Blender.
// À utiliser à la place de <Sceptre /> dans ScenePropos.jsx dès que le fichier existe.
//
// Ce que le fichier doit respecter (voir la réponse pour l'export depuis Blender) :
//   - fichier : public/modeles/sceptre.glb
//   - trois objets parents nommés exactement Bois, Metal et Cristal
//     (les autres objets doivent être leurs enfants), pour la vue éclatée
//   - le sceptre debout sur l'axe Z de Blender (devient Y dans three.js),
//     environ 4,6 unités de haut, centré à l'origine
//   - un objet vide nommé Coeur placé au centre du cristal (pour la lumière)

import * as THREE from "three";

// React
import { MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

// Composants
import { appliquerEclatement } from "./eclatement";


const URL_MODELE = "/modeles/sceptre.glb";

export default function SceptreBlender({ progression, etat }) {
    const { nodes } = useGLTF(URL_MODELE);
    const parties = { bois: useRef(), metal: useRef(), cristal: useRef() };
    const lumiere = useRef();

    useFrame((state) => {
        const t = state.clock.elapsedTime;
        const energie = 1 + 3 * THREE.MathUtils.smoothstep(progression.current, 0.7, 1);
        lumiere.current.intensity = 6 * energie * (1 + Math.sin(t * 2.2) * 0.12);
        appliquerEclatement(parties, etat.current?.eclatement, t);
    });

    const coeur = nodes.Coeur?.position ?? new THREE.Vector3(0, 1.4, 0);

    return (
        <group>
            {/* Bois et métal : on garde les matériaux faits dans Blender */}
            <group ref={parties.bois}>
                <primitive object={nodes.Bois} />
            </group>
            <group ref={parties.metal}>
                <primitive object={nodes.Metal} />
            </group>

            {/* Cristal : on remplace son matériau par du verre réfractif temps réel,
                bien plus réaliste que l'export glTF du verre Blender */}
            <group ref={parties.cristal}>
                <mesh
                    geometry={nodes.Cristal.geometry}
                    position={nodes.Cristal.position}
                    rotation={nodes.Cristal.rotation}
                    scale={nodes.Cristal.scale}
                >
                    <MeshTransmissionMaterial
                        backside
                        samples={6}
                        resolution={512}
                        thickness={0.6}
                        roughness={0.02}
                        ior={2.2}
                        chromaticAberration={0.08}
                        anisotropy={0.3}
                        distortion={0.15}
                        distortionScale={0.4}
                        temporalDistortion={0.08}
                        color="#d9c2ff"
                        attenuationColor="#8f5bff"
                        attenuationDistance={0.9}
                    />
                </mesh>
                <pointLight ref={lumiere} position={coeur} color="#a46bff" distance={4} decay={2} />
            </group>
        </group>
    );
}

// Télécharge le modèle dès le chargement de la page, avant que la scène en ait besoin
useGLTF.preload(URL_MODELE);
