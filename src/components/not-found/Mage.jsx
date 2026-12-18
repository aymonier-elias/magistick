"use client";

import { useEffect, useRef } from "react";

// three.js n'est PAS importé ici en haut du fichier : Next.js prépare la page 404 sur toutes les pages,
// donc un import direct faisait télécharger three.js (plusieurs Mo) partout, même sur la page contact.
// Il est chargé seulement quand la statue s'affiche vraiment (voir useEffect).

// Génère une texture de rond lumineux (pour remplacer les carrés par défaut de PointsMaterial)
function creerTextureRond(THREE) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
}

export default function StatueMage() {
    const conteneurRef = useRef(null);

    useEffect(() => {
        const conteneur = conteneurRef.current;
        if (!conteneur) return;
        let nettoyer = null, annule = false;

        Promise.all([
            import("three"),
            import("three/examples/jsm/loaders/GLTFLoader.js"),
            import("three/examples/jsm/controls/OrbitControls.js"),
        ]).then(([THREE, { GLTFLoader }, { OrbitControls }]) => {
            if (!annule) nettoyer = demarrer(THREE, GLTFLoader, OrbitControls);
        });

        return () => { annule = true; nettoyer?.(); };

        function demarrer(THREE, GLTFLoader, OrbitControls) {

        // 1. Scène, caméra et renderer plein écran
        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            40,
            conteneur.clientWidth / conteneur.clientHeight,
            0.1,
            100
        );
        camera.position.set(0, 0.15, 4.35);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(conteneur.clientWidth, conteneur.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;
        conteneur.appendChild(renderer.domElement);

        // 2. Contrôles souris avec blocage vertical
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.1;

        controls.minPolarAngle = Math.PI * 0.30;
        controls.maxPolarAngle = Math.PI * 0.51;

        // 3. Éclairage MagiStick
        const ambientLight = new THREE.AmbientLight(0xdbe4ff, 0.85);
        scene.add(ambientLight);

        const lumiereRose = new THREE.PointLight(0xe35c98, 9, 14);
        lumiereRose.position.set(2.4, 1.6, 2.4);
        scene.add(lumiereRose);

        const lumiereBleue = new THREE.PointLight(0x4f7cff, 7.5, 14);
        lumiereBleue.position.set(-2.5, 0.2, 2.0);
        scene.add(lumiereBleue);

        const rimLight = new THREE.DirectionalLight(0xffb5d6, 2.1);
        rimLight.position.set(0, 3.2, -3.2);
        scene.add(rimLight);

        // 4. Ronds lumineux répartis sur TOUTE la largeur et hauteur de l'écran
        const nbParticules = 240;
        const positions = new Float32Array(nbParticules * 3);
        const couleurs = new Float32Array(nbParticules * 3);

        const couleurRose = new THREE.Color(0xff7eb9);
        const couleurBleue = new THREE.Color(0x6b9eff);

        for (let i = 0; i < nbParticules; i++) {
            // Répartition large sur tout l'écran (X de -7 à +7, Y de -4.5 à +4.5)
            positions[i * 3] = (Math.random() - 0.5) * 14;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 5;

            const c = Math.random() > 0.35 ? couleurRose : couleurBleue;
            couleurs[i * 3] = c.r;
            couleurs[i * 3 + 1] = c.g;
            couleurs[i * 3 + 2] = c.b;
        }

        const textureRond = creerTextureRond(THREE);
        const particulesGeo = new THREE.BufferGeometry();
        particulesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        particulesGeo.setAttribute("color", new THREE.BufferAttribute(couleurs, 3));

        const particulesMat = new THREE.PointsMaterial({
            size: 0.085,
            map: textureRond,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });
        const particules = new THREE.Points(particulesGeo, particulesMat);
        scene.add(particules);

        // 5. Chargement du modèle GLB
        let statue = null;
        let baseY = 0;
        const loader = new GLTFLoader();
        loader.load("/object3D/Mage/mage.glb", (gltf) => {
            statue = gltf.scene;

            const box = new THREE.Box3().setFromObject(statue);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 2.55 / maxDim;
            statue.scale.setScalar(scale);

            statue.position.sub(center.multiplyScalar(scale));
            baseY = statue.position.y;
            scene.add(statue);
        });

        // 6. Animation
        const clock = new THREE.Clock();
        let frameId;

        const animer = () => {
            frameId = requestAnimationFrame(animer);
            const elapsed = clock.getElapsedTime();

            if (statue) {
                statue.position.y = baseY + Math.sin(elapsed * 1.7) * 0.045;
            }

            particules.rotation.y = elapsed * 0.06;
            particules.position.y = Math.sin(elapsed * 0.6) * 0.08;

            controls.update();
            renderer.render(scene, camera);
        };
        animer();

        // 7. Responsive
        const handleResize = () => {
            if (!conteneur) return;
            camera.aspect = conteneur.clientWidth / conteneur.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(conteneur.clientWidth, conteneur.clientHeight);
        };
        window.addEventListener("resize", handleResize);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener("resize", handleResize);
            controls.dispose();
            textureRond.dispose();
            particulesGeo.dispose();
            particulesMat.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === conteneur) {
                conteneur.removeChild(renderer.domElement);
            }
        };
        }
    }, []);

    return (
        <div className="modele-mage-conteneur">
            <div
                ref={conteneurRef}
                className="modele-mage-canvas"
                aria-label="Statue 3D interactive d'un mage"
            />
        </div>
    );
}