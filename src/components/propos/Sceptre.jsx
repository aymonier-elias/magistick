"use client";

// Sceptre 3D modélisé entièrement en code (aucun fichier .glb à charger) :
// manche tourné (LatheGeometry), bagues en or, griffes (TubeGeometry),
// cristal en verre réfractif et cœur lumineux qui alimente le bloom.

import * as THREE from "three";

// React
import { MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";

// Composants
import { appliquerEclatement } from "./eclatement";


// Profil du manche [rayon, hauteur], tourné autour de l'axe Y comme au tour à bois
const PROFIL_MANCHE = [
    [0, -2.62],
    [0.1, -2.62],
    [0.16, -2.55],
    [0.18, -2.45],
    [0.15, -2.36],
    [0.1, -2.3],
    [0.085, -2.1],
    [0.075, -1.4],
    [0.07, -0.6],
    [0.08, 0.1],
    [0.095, 0.5],
    [0.12, 0.68],
    [0.13, 0.78],
    [0, 0.8],
];

// Coupelle en or qui reçoit le cristal
const PROFIL_COUPELLE = [
    [0, 0.74],
    [0.13, 0.74],
    [0.17, 0.8],
    [0.2, 0.9],
    [0.25, 0.98],
    [0.27, 1.02],
    [0.22, 1.03],
    [0, 0.95],
];

// Points d'une griffe [rayon, hauteur] ; elle est copiée 4 fois autour du cristal
const PROFIL_GRIFFE = [
    [0.22, 0.98],
    [0.4, 1.2],
    [0.42, 1.45],
    [0.3, 1.7],
    [0.14, 1.84],
];

// Bagues dorées le long du manche [hauteur, rayon]
const BAGUES = [
    [-2.3, 0.105],
    [-1.2, 0.08],
    [-0.2, 0.078],
    [0.62, 0.125],
];

const CENTRE_CRISTAL = 1.42;

function versVecteurs2(profil) {
    return profil.map(([x, y]) => new THREE.Vector2(x, y));
}

export default function Sceptre({ progression, etat }) {
    // Trois parties séparables pour la vue éclatée de la section « Savoir-faire »
    const parties = { bois: useRef(), metal: useRef(), cristal: useRef() };
    const anneaux = useRef();
    const coeur = useRef();
    const lumiere = useRef();

    const geometries = useMemo(() => {
        const manche = new THREE.LatheGeometry(versVecteurs2(PROFIL_MANCHE), 96);
        const coupelle = new THREE.LatheGeometry(versVecteurs2(PROFIL_COUPELLE), 96);

        const griffes = [0, 1, 2, 3].map((i) => {
            const angle = (i / 4) * Math.PI * 2;
            const points = PROFIL_GRIFFE.map(
                ([r, y]) => new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
            );
            return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.022, 12, false);
        });

        return { manche, coupelle, griffes };
    }, []);

    useFrame((state, delta) => {
        const t = state.clock.elapsedTime;
        const p = progression.current;

        // Le cristal se charge en énergie à l'approche de la fin de page
        const energie = 1 + 3 * THREE.MathUtils.smoothstep(p, 0.7, 1);
        const pulsation = 1 + Math.sin(t * 2.2) * 0.12;

        anneaux.current.children.forEach((anneau, i) => {
            anneau.rotation.z += delta * (i % 2 ? -0.35 : 0.5);
            anneau.rotation.x += delta * 0.12 * (i + 1);
        });
        appliquerEclatement(parties, etat.current?.eclatement, t);

        coeur.current.scale.setScalar(pulsation * (0.9 + energie * 0.1));
        lumiere.current.intensity = 6 * energie * pulsation;
    });

    return (
        <group position={[0, 0.3, 0]}>
            {/* Manche : bois sombre verni */}
            <group ref={parties.bois}>
                <mesh geometry={geometries.manche}>
                    <meshPhysicalMaterial
                        color="#1c1220"
                        metalness={0.25}
                        roughness={0.42}
                        clearcoat={1}
                        clearcoatRoughness={0.15}
                        sheen={0.4}
                        sheenColor="#6b3fa0"
                    />
                </mesh>
            </group>

            {/* Or : coupelle, griffes, bagues et pommeau */}
            <group ref={parties.metal}>
                <mesh geometry={geometries.coupelle}>
                    <OrPoli />
                </mesh>
                {geometries.griffes.map((geometrie, i) => (
                    <mesh key={i} geometry={geometrie}>
                        <OrPoli />
                    </mesh>
                ))}
                {BAGUES.map(([y, r]) => (
                    <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
                        <torusGeometry args={[r, 0.022, 24, 96]} />
                        <OrPoli />
                    </mesh>
                ))}
                <mesh position={[0, -2.68, 0]}>
                    <sphereGeometry args={[0.09, 48, 48]} />
                    <OrPoli />
                </mesh>
            </group>

            {/* Cristal + cœur + anneaux : une seule partie pour la vue éclatée */}
            <group ref={parties.cristal}>
                {/* Cristal : verre très réfractif, légèrement violet */}
                <mesh position={[0, CENTRE_CRISTAL, 0]} rotation-y={Math.PI / 4} scale={[1, 1.4, 1]}>
                    <octahedronGeometry args={[0.38, 0]} />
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

                {/* Cœur lumineux : couleur au-delà de 1 pour déclencher le bloom */}
                <mesh ref={coeur} position={[0, CENTRE_CRISTAL, 0]}>
                    <icosahedronGeometry args={[0.09, 3]} />
                    <meshBasicMaterial color={[5, 2.6, 10]} toneMapped={false} />
                </mesh>
                <pointLight ref={lumiere} position={[0, CENTRE_CRISTAL, 0]} color="#a46bff" distance={4} decay={2} />

                {/* Anneaux de runes qui gravitent autour du cristal */}
                <group ref={anneaux} position={[0, CENTRE_CRISTAL, 0]}>
                    {[0.62, 0.78, 0.95].map((rayon, i) => (
                        <mesh key={rayon} rotation={[Math.PI / 2 + i * 0.5, i * 0.7, 0]}>
                            <torusGeometry args={[rayon, 0.0045, 8, 160]} />
                            <meshBasicMaterial color={[2.4, 1.4, 4.5]} toneMapped={false} transparent opacity={0.8} />
                        </mesh>
                    ))}
                </group>
            </group>
        </group>
    );
}

function OrPoli() {
    return <meshStandardMaterial color="#d8aa55" metalness={1} roughness={0.18} envMapIntensity={1.4} />;
}
