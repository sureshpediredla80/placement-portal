import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const COLORS = {
    obsidian: "#0B0E14",
    slate: "#1A2231",
    navy: "#1E3A5F",
    gold: "#D4A017",
    paper: "#E5E7EB",
};

const createPlaqueTexture = (title, subtitle, accent = COLORS.gold, background = "#141923") => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(255,255,255,0.14)";
    context.lineWidth = 4;
    context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    context.fillStyle = accent;
    context.fillRect(36, 42, 72, 6);
    context.fillStyle = "#F3F4F6";
    context.font = '700 40px "Plus Jakarta Sans", Arial, sans-serif';
    context.fillText(title, 36, 128, 440);
    context.fillStyle = "#9CA3AF";
    context.font = '500 24px "JetBrains Mono", monospace';
    context.fillText(subtitle, 36, 184, 440);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
};

const createBrandTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    context.fillStyle = "#141923";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(255,255,255,0.14)";
    context.lineWidth = 6;
    context.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    context.fillStyle = "#F3F4F6";
    context.font = '700 38px "Plus Jakarta Sans", Arial, sans-serif';
    context.textAlign = "center";
    context.fillText("CAMPUS CONNECT", 256, 435);
    context.font = '500 17px "JetBrains Mono", monospace';
    context.fillStyle = "#9CA3AF";
    context.fillText("PLACEMENT MANAGEMENT", 256, 468);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    const logo = new Image();
    logo.onload = () => {
        context.drawImage(logo, 96, 48, 320, 320);
        texture.needsUpdate = true;
    };
    logo.src = "/brand/campus-connect-logo.png";
    return texture;
};

const createSceneContent = (scene) => {
    const materials = {
        obsidian: new THREE.MeshStandardMaterial({ color: "#111621", roughness: 0.55, metalness: 0.35 }),
        slate: new THREE.MeshStandardMaterial({ color: COLORS.slate, roughness: 0.45, metalness: 0.4 }),
        navy: new THREE.MeshStandardMaterial({ color: COLORS.navy, roughness: 0.35, metalness: 0.55 }),
        gold: new THREE.MeshStandardMaterial({
            color: COLORS.gold,
            roughness: 0.25,
            metalness: 0.8,
            emissive: "#594005",
            emissiveIntensity: 0.35,
        }),
        paper: new THREE.MeshStandardMaterial({ color: COLORS.paper, roughness: 0.85, metalness: 0.05 }),
    };

    const grid = new THREE.GridHelper(160, 80, "#232B3B", "#141923");
    grid.position.y = -2.2;
    scene.add(grid);

    const firstScene = new THREE.Group();
    scene.add(firstScene);
    const desk = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.22, 3.6),
        new THREE.MeshStandardMaterial({ color: "#241E1B", roughness: 0.75, metalness: 0.1 }),
    );
    desk.position.set(1.2, 0, 0);
    desk.receiveShadow = true;
    desk.castShadow = true;
    firstScene.add(desk);

    const legGeometry = new THREE.BoxGeometry(0.18, 2.2, 0.18);
    [[-2.1, -1.1, -1.4], [4.5, -1.1, -1.4], [-2.1, -1.1, 1.4], [4.5, -1.1, 1.4]].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(legGeometry, materials.obsidian);
        leg.position.set(x, y, z);
        firstScene.add(leg);
    });

    const laptop = new THREE.Group();
    laptop.position.set(1.3, 0.14, -0.2);
    laptop.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 1.15), materials.slate));
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.08, 0.05), materials.obsidian);
    screen.position.set(0, 0.54, -0.56);
    screen.rotation.x = -0.18;
    laptop.add(screen);
    const screenContent = new THREE.Mesh(
        new THREE.PlaneGeometry(1.56, 0.94),
        new THREE.MeshBasicMaterial({
            map: createPlaqueTexture("14 Open Tabs", "Scattered drive notices", "#60A5FA", "#0F172A"),
        }),
    );
    screenContent.position.set(0, 0.54, -0.53);
    screenContent.rotation.x = -0.18;
    laptop.add(screenContent);
    firstScene.add(laptop);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 24), materials.obsidian);
    lampBase.position.set(3.4, 0.15, -0.7);
    firstScene.add(lampBase);
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 12), materials.slate);
    lampArm.position.set(3.25, 0.82, -0.65);
    lampArm.rotation.z = 0.22;
    firstScene.add(lampArm);
    const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.35, 24),
        new THREE.MeshStandardMaterial({ color: "#1F2937", metalness: 0.5, roughness: 0.4 }),
    );
    lampShade.position.set(2.98, 1.48, -0.6);
    lampShade.rotation.z = 0.55;
    firstScene.add(lampShade);
    const deskLampLight = new THREE.PointLight("#F59E0B", 2.4, 9);
    deskLampLight.position.set(2.7, 1.35, -0.45);
    firstScene.add(deskLampLight);

    ["#1E3A5F", "#374151", "#7C2D12", "#1F2937"].forEach((color, index) => {
        const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.85, 0.14, 1.15),
            new THREE.MeshStandardMaterial({ color, roughness: 0.7 }),
        );
        book.position.set(-0.85, 0.18 + index * 0.145, -0.55);
        book.rotation.y = (index - 1.5) * 0.14;
        firstScene.add(book);
    });

    const floatingPapers = [];
    const paperGeometry = new THREE.BoxGeometry(0.62, 0.015, 0.84);
    for (let index = 0; index < 12; index += 1) {
        const paper = new THREE.Mesh(paperGeometry, index % 4 === 0 ? materials.gold : materials.paper);
        const scattered = {
            x: -1.4 + Math.random() * 5.2,
            y: 0.13 + (index % 3) * 0.02,
            z: 0.25 + (Math.random() - 0.5) * 2,
            rotation: (Math.random() - 0.5) * 1.4,
        };
        paper.position.set(scattered.x, scattered.y, scattered.z);
        paper.rotation.y = scattered.rotation;
        paper.userData.scattered = scattered;
        firstScene.add(paper);
        floatingPapers.push(paper);
    }

    const secondScene = new THREE.Group();
    secondScene.position.set(-1.5, 1, -20);
    scene.add(secondScene);
    const hubRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 16, 64), materials.gold);
    secondScene.add(hubRing);
    const hub = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 1.85, 0.28),
        new THREE.MeshStandardMaterial({ map: createBrandTexture(), roughness: 0.3, metalness: 0.4 }),
    );
    secondScene.add(hub);
    for (let row = -1; row <= 1; row += 1) {
        for (let column = -2; column <= 2; column += 1) {
            if (Math.abs(column) <= 1 && row === 0) continue;
            const tile = new THREE.Mesh(
                new THREE.BoxGeometry(0.78, 0.52, 0.08),
                (row + column) % 2 === 0 ? materials.slate : materials.navy,
            );
            tile.position.set(column * 1.35, row * 1.25, -0.4);
            secondScene.add(tile);
        }
    }
    const platformLight = new THREE.PointLight("#60A5FA", 1.2, 16);
    platformLight.position.set(-1.5, 2.5, -17);
    scene.add(platformLight);

    const thirdScene = new THREE.Group();
    thirdScene.position.z = -42;
    scene.add(thirdScene);
    [
        { x: -5.5, height: 12, width: 2.2 },
        { x: -3, height: 9, width: 1.8 },
        { x: 3.4, height: 10.5, width: 2 },
        { x: 5.8, height: 13.5, width: 2.3 },
    ].forEach(({ x, height, width }) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, width), materials.slate);
        tower.position.set(x, height / 2 - 2.2, -3.5);
        thirdScene.add(tower);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.08, width + 0.04), materials.gold);
        edge.position.set(x, height - 2.4, -3.5);
        thirdScene.add(edge);
    });
    [
        { title: "Software Eng.", subtitle: "Role criteria · eligibility", x: 1.9, y: 1.8, z: 1.5 },
        { title: "Data Analyst", subtitle: "Drive details · timeline", x: 0, y: 0.8, z: -0.5 },
        { title: "Cloud Intern", subtitle: "Opportunity · requirements", x: 2.8, y: -0.1, z: -2.2 },
    ].forEach(({ title, subtitle, x, y, z }) => {
        const plaque = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 1.3, 0.14),
            new THREE.MeshStandardMaterial({
                map: createPlaqueTexture(title, subtitle),
                roughness: 0.35,
                metalness: 0.25,
            }),
        );
        plaque.position.set(x, y, z);
        thirdScene.add(plaque);
    });

    const fourthScene = new THREE.Group();
    fourthScene.position.set(-1.6, 1.2, -64);
    scene.add(fourthScene);
    const profile = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.8, 0.22),
        new THREE.MeshStandardMaterial({
            map: createPlaqueTexture("Student Profile", "Academic · skills · goals", "#10B981"),
            roughness: 0.3,
        }),
    );
    fourthScene.add(profile);
    const matchingNodes = [
        { position: [-3.2, 1.6, -1.2], title: "Drive Criteria", subtitle: "REQUIREMENTS" },
        { position: [3.2, 1.4, -1.2], title: "Academic Record", subtitle: "PROFILE DETAILS" },
        { position: [-2.8, -1.6, -1], title: "Skills & Goals", subtitle: "STUDENT PROFILE" },
    ];
    const lineMaterial = new THREE.LineBasicMaterial({ color: COLORS.gold, transparent: true, opacity: 0.8 });
    matchingNodes.forEach(({ position, title, subtitle }) => {
        const node = new THREE.Mesh(
            new THREE.BoxGeometry(1.75, 0.88, 0.12),
            new THREE.MeshStandardMaterial({ map: createPlaqueTexture(title, subtitle, "#10B981", "#0F172A") }),
        );
        node.position.set(...position);
        fourthScene.add(node);
        const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(...position)]),
            lineMaterial,
        );
        fourthScene.add(line);
    });

    const fifthScene = new THREE.Group();
    fifthScene.position.set(1.2, 0.4, -88);
    scene.add(fifthScene);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 16), materials.navy);
    rail.position.set(0, -1.2, 0);
    fifthScene.add(rail);
    ["Applied", "Shortlisted", "Interview", "Selected"].forEach((stage, index) => {
        const gate = new THREE.Group();
        gate.position.z = 5.5 - index * 3.7;
        const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3, 0.22), materials.slate);
        leftPillar.position.set(-1.9, 0.3, 0);
        const rightPillar = leftPillar.clone();
        rightPillar.position.x = 1.9;
        const header = new THREE.Mesh(
            new THREE.BoxGeometry(4, 0.65, 0.22),
            new THREE.MeshStandardMaterial({
                map: createPlaqueTexture(
                    `0${index + 1} · ${stage}`,
                    index === 3 ? "FINAL MILESTONE" : "APPLICATION STAGE",
                    index === 3 ? "#10B981" : COLORS.gold,
                ),
            }),
        );
        header.position.set(0, 1.95, 0);
        gate.add(leftPillar, rightPillar, header);
        fifthScene.add(gate);
    });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), materials.gold);
    beacon.position.set(0, -0.75, 5.5);
    fifthScene.add(beacon);

    const sixthScene = new THREE.Group();
    sixthScene.position.set(0, 0.5, -114);
    scene.add(sixthScene);
    const leftArch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.5, 1.1), materials.slate);
    leftArch.position.set(-3.8, 1.5, 0);
    const rightArch = leftArch.clone();
    rightArch.position.x = 3.8;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.1, 1.1), materials.gold);
    archTop.position.set(0, 5.75, 0);
    sixthScene.add(leftArch, rightArch, archTop);
    const horizon = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 14),
        new THREE.MeshBasicMaterial({ color: COLORS.navy }),
    );
    horizon.position.set(0, 2.5, -10);
    sixthScene.add(horizon);
    const sunrise = new THREE.PointLight("#EAB942", 2.2, 28);
    sunrise.position.set(0, 3.8, -119);
    scene.add(sunrise);

    return { beacon, floatingPapers, hubRing, dispose: () => disposeScene(scene) };
};

const disposeScene = (scene) => {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    scene.traverse((object) => {
        if (!object.isMesh && !object.isLine && !object.isGridHelper) return;
        if (object.geometry) geometries.add(object.geometry);
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        objectMaterials.filter(Boolean).forEach((material) => {
            materials.add(material);
            Object.values(material).forEach((value) => {
                if (value?.isTexture) textures.add(value);
            });
        });
    });
    textures.forEach((texture) => texture.dispose());
    materials.forEach((material) => material.dispose());
    geometries.forEach((geometry) => geometry.dispose());
};

const CinematicPlacementScene = ({
    storyRef,
    reducedMotion,
    progressRef,
    chapterCodeRef,
    chapterTitleRef,
    sceneDotRefs,
    isFallback,
    onReady,
    onFallback,
}) => {
    const canvasRef = useRef(null);
    const reducedMotionRef = useRef(reducedMotion);

    useEffect(() => {
        reducedMotionRef.current = reducedMotion;
    }, [reducedMotion]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const story = storyRef.current;
        if (!canvas || !story) return undefined;

        let renderer;
        let animationFrame;
        let timeline;
        let sceneContent;
        let animationRunning = false;
        let isDisposed = false;
        let hasRendered = false;
        const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
        const cameraState = { px: 0, py: 2.35, pz: 9.2, lx: 0.8, ly: 0.5, lz: 0 };

        try {
            timeline = gsap.timeline({
                scrollTrigger: {
                    trigger: story,
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 1.1,
                    onUpdate: (trigger) => {
                        const progress = trigger.progress;
                        if (progressRef.current) progressRef.current.style.width = `${(progress * 100).toFixed(2)}%`;
                        const index = Math.min(5, Math.floor(progress * 6));
                        const activeSection = story.querySelectorAll("[data-scene-label]")[index];
                        if (activeSection && chapterCodeRef.current && chapterTitleRef.current) {
                            chapterCodeRef.current.textContent = `0${index + 1} / 06`;
                            chapterTitleRef.current.textContent = activeSection.dataset.sceneLabel;
                        }
                        sceneDotRefs.current.forEach((dot, dotIndex) => {
                            if (!dot) return;
                            dot.classList.toggle("active", dotIndex === index);
                            dot.setAttribute("aria-current", dotIndex === index ? "step" : "false");
                        });
                        if (sceneContent?.beacon) {
                            const sceneProgress = THREE.MathUtils.clamp((progress - 0.62) / 0.2, 0, 1);
                            sceneContent.beacon.position.z = THREE.MathUtils.lerp(5.5, -5.6, sceneProgress);
                        }
                    },
                },
            });
            timeline
                .to(cameraState, { px: -1.4, py: 1.8, pz: -12.5, lx: -1.5, ly: 1, lz: -20, duration: 1 })
                .to(cameraState, { px: 0.6, py: 1.6, pz: -33.5, lx: 0.8, ly: 0.9, lz: -42, duration: 1 })
                .to(cameraState, { px: -1.2, py: 1.8, pz: -55.5, lx: -1.6, ly: 1.2, lz: -64, duration: 1 })
                .to(cameraState, { px: 2.2, py: 2.2, pz: -78.5, lx: 1.2, ly: 0.4, lz: -88, duration: 1 })
                .to(cameraState, { px: 0, py: 2.8, pz: -102.5, lx: 0, ly: 2.4, lz: -114, duration: 1 });

            const contextAttributes = {
                antialias: window.innerWidth > 760,
                powerPreference: "high-performance",
            };
            const webglContext =
                canvas.getContext("webgl2", contextAttributes) ||
                canvas.getContext("webgl", contextAttributes);
            if (
                !webglContext ||
                !webglContext.getShaderPrecisionFormat(webglContext.VERTEX_SHADER, webglContext.HIGH_FLOAT) ||
                !webglContext.getShaderPrecisionFormat(webglContext.FRAGMENT_SHADER, webglContext.HIGH_FLOAT)
            ) {
                onFallback?.();
                return () => {
                    isDisposed = true;
                    timeline?.scrollTrigger?.kill();
                    timeline?.kill();
                };
            }

            renderer = new THREE.WebGLRenderer({
                canvas,
                context: webglContext,
                ...contextAttributes,
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFShadowMap;
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.08;

            const scene = new THREE.Scene();
            scene.background = new THREE.Color(COLORS.obsidian);
            scene.fog = new THREE.FogExp2(COLORS.obsidian, 0.028);
            const camera = new THREE.PerspectiveCamera(
                window.innerWidth < 760 ? 56 : 45,
                window.innerWidth / window.innerHeight,
                0.1,
                180,
            );
            camera.position.set(0, 2.4, 9.5);
            scene.add(new THREE.AmbientLight("#8DA2C0", 0.45));
            scene.add(new THREE.HemisphereLight("#D0DCF0", COLORS.obsidian, 0.5));
            const keyLight = new THREE.DirectionalLight("#F3F4F6", 1.15);
            keyLight.position.set(8, 14, 10);
            keyLight.castShadow = true;
            keyLight.shadow.mapSize.set(512, 512);
            scene.add(keyLight);
            const rimLight = new THREE.DirectionalLight(COLORS.navy, 0.9);
            rimLight.position.set(-10, 6, -12);
            scene.add(rimLight);
            sceneContent = createSceneContent(scene);

            const handlePointerMove = (event) => {
                if (event.pointerType && event.pointerType !== "mouse") return;
                mouse.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
                mouse.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
            };
            const handleResize = () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.fov = window.innerWidth < 760 ? 56 : 45;
                camera.updateProjectionMatrix();
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
                renderer.setSize(window.innerWidth, window.innerHeight);
            };
            const handleVisibilityChange = () => {
                if (document.hidden) {
                    animationRunning = false;
                    cancelAnimationFrame(animationFrame);
                } else {
                    startAnimation();
                }
            };
            const handleContextLost = (event) => {
                event.preventDefault();
                animationRunning = false;
                cancelAnimationFrame(animationFrame);
                onFallback?.();
            };
            const startTime = performance.now();
            const animate = () => {
                if (isDisposed || document.hidden) {
                    animationRunning = false;
                    return;
                }
                animationFrame = requestAnimationFrame(animate);
                const time = (performance.now() - startTime) / 1000;
                mouse.x += (mouse.targetX - mouse.x) * 0.05;
                mouse.y += (mouse.targetY - mouse.y) * 0.05;
                const parallax = reducedMotionRef.current ? 0.08 : 0.45;
                camera.position.set(
                    cameraState.px + mouse.x * parallax,
                    cameraState.py - mouse.y * parallax * 0.6,
                    cameraState.pz,
                );
                camera.lookAt(cameraState.lx, cameraState.ly, cameraState.lz);
                if (!reducedMotionRef.current) {
                    sceneContent.hubRing.rotation.z = time * 0.16;
                    sceneContent.beacon.rotation.y = time * 1.4;
                    sceneContent.floatingPapers.forEach((paper, index) => {
                        paper.position.y = paper.userData.scattered.y + Math.sin(time * 0.9 + index) * 0.015;
                    });
                }
                renderer.render(scene, camera);
                if (!hasRendered) {
                    hasRendered = true;
                    onReady?.();
                }
            };
            function startAnimation() {
                if (animationRunning || isDisposed || document.hidden) return;
                animationRunning = true;
                animationFrame = requestAnimationFrame(animate);
            }

            window.addEventListener("pointermove", handlePointerMove, { passive: true });
            window.addEventListener("resize", handleResize);
            document.addEventListener("visibilitychange", handleVisibilityChange);
            canvas.addEventListener("webglcontextlost", handleContextLost);
            startAnimation();

            return () => {
                isDisposed = true;
                animationRunning = false;
                cancelAnimationFrame(animationFrame);
                window.removeEventListener("pointermove", handlePointerMove);
                window.removeEventListener("resize", handleResize);
                document.removeEventListener("visibilitychange", handleVisibilityChange);
                canvas.removeEventListener("webglcontextlost", handleContextLost);
                timeline?.scrollTrigger?.kill();
                timeline?.kill();
                sceneContent?.dispose();
                renderer?.dispose();
            };
        } catch (error) {
            console.error("Campus Connect 3D scene could not be initialized.", error);
            onFallback?.();
            return () => {
                isDisposed = true;
                timeline?.scrollTrigger?.kill();
                timeline?.kill();
                sceneContent?.dispose();
                renderer?.dispose();
            };
        }
    }, [storyRef, progressRef, chapterCodeRef, chapterTitleRef, sceneDotRefs, onReady, onFallback]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 0,
                display: isFallback ? "none" : "block",
                width: "100%",
                height: "100%",
                pointerEvents: "none",
            }}
        />
    );
};

export default CinematicPlacementScene;
