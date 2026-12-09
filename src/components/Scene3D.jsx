import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createLaptopScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');

  // Deep obsidian store UI
  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#071422');
  bg.addColorStop(1, '#040912');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Top browser nav bar
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 0, 512, 34);
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(20 + i * 18, 17, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('AMIR // LIVE STOREFRONT', 90, 21);

  // Hero store card left
  ctx.fillStyle = 'rgba(0,240,255,0.12)';
  ctx.strokeStyle = 'rgba(0,240,255,0.55)';
  ctx.lineWidth = 2;
  ctx.fillRect(26, 56, 235, 170);
  ctx.strokeRect(26, 56, 235, 170);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('NOIR OUD', 44, 102);
  ctx.fillStyle = '#e8cfa0';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('2,850 EGP • 100ML', 44, 134);

  // CTA pill inside laptop screen
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(44, 162, 165, 38);
  ctx.fillStyle = '#030812';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ORDER WHATSAPP ->', 56, 186);

  // Right product visual card
  const prodGrad = ctx.createRadialGradient(380, 145, 12, 380, 145, 95);
  prodGrad.addColorStop(0, '#e8cfa0');
  prodGrad.addColorStop(0.5, '#6b4d23');
  prodGrad.addColorStop(1, '#121826');
  ctx.fillStyle = prodGrad;
  ctx.fillRect(282, 56, 204, 170);
  ctx.strokeStyle = 'rgba(232,207,160,0.65)';
  ctx.strokeRect(282, 56, 204, 170);

  // Bottom KPI strip
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(26, 244, 460, 52);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('+340% CONVERSION   |   24/7 LIVE CHECKOUT', 42, 276);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createReelScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 270;
  c.height = 480;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 270, 480);
  bg.addColorStop(0, '#141a29');
  bg.addColorStop(0.5, '#090d16');
  bg.addColorStop(1, '#1d150c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 270, 480);

  // Glowing golden/cyan center flare
  const rad = ctx.createRadialGradient(135, 220, 15, 135, 220, 150);
  rad.addColorStop(0, 'rgba(0, 240, 255, 0.48)');
  rad.addColorStop(0.55, 'rgba(232, 207, 160, 0.22)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 270, 480);

  // Top badge
  ctx.fillStyle = 'rgba(0,240,255,0.2)';
  ctx.fillRect(24, 28, 128, 28);
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('REELS • 9:16', 38, 47);

  // Bottom bar UI
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('BRAND AD', 24, 396);
  ctx.fillStyle = '#e8cfa0';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('SCROLL-STOPPING', 24, 424);

  // Progress bar at bottom
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(24, 448, 222, 5);
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(24, 448, 154, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBokehTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// 4 completely distinct atmospheric backdrop gradients matching each chapter
const SCENE_BACKDROPS = [
  // 0: Hero — Deep Midnight Velvet Blue-Obsidian
  { top: '#081226', bottom: '#03050a', accent: '#00f0ff' },
  // 1: Sales Engine — Rich Deep Royal Teal-Navy (inspired by high-contrast diorama)
  { top: '#071f33', bottom: '#020810', accent: '#00f0ff' },
  // 2: 4 Studio Doors — Architectural Warm Dark Slate & Obsidian
  { top: '#181e2c', bottom: '#090b10', accent: '#e8cfa0' },
  // 3: iPhone Finale — Warm Executive Charcoal & Champagne Amber
  { top: '#1c1512', bottom: '#080707', accent: '#22c55e' },
];

export default function Scene3D({ activeScene = 0, lang = 'ar' }) {
  const canvasRef = useRef(null);
  const activeSceneRef = useRef(activeScene);
  const langRef = useRef(lang);

  useEffect(() => {
    activeSceneRef.current = activeScene;
  }, [activeScene]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.2, 10);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const disposables = [];
    const track = (x) => {
      disposables.push(x);
      return x;
    };

    // Rich 3-Point Studio Lighting Rig (shifts color temperature smoothly per chapter)
    const hemiLight = new THREE.HemisphereLight(0xaad4ff, 0x101828, 0.95);
    const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.85);
    keyLight.position.set(6, 11, 9);
    const rimLight = new THREE.DirectionalLight(0x00f0ff, 1.45);
    rimLight.position.set(-8, 4, -6);
    const accentSpot = new THREE.PointLight(0x00f0ff, 3.2, 28);
    accentSpot.position.set(0, 4.5, 4);
    scene.add(hemiLight, keyLight, rimLight, accentSpot);

    // High-Craft PBR Materials (Solid glossy/metallic studio look, NOT wireframe junk!)
    const matTitanium = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e2636,
        metalness: 0.85,
        roughness: 0.24,
      })
    );
    const matDarkMarble = track(
      new THREE.MeshStandardMaterial({
        color: 0x101521,
        metalness: 0.35,
        roughness: 0.32,
      })
    );
    const matChampagneGold = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6c88a,
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    const matPolishedCyan = track(
      new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x00b8d4,
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.16,
      })
    );
    const matSapphireGlass = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x1ea8ff,
        emissive: 0x053860,
        emissiveIntensity: 0.45,
        metalness: 0.15,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      })
    );
    const matEmeraldCore = track(
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.72,
        metalness: 0.3,
        roughness: 0.18,
      })
    );
    const matPedestalTop = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d1a2a,
        metalness: 0.62,
        roughness: 0.28,
      })
    );

    const laptopScreenTex = track(createLaptopScreenTexture());
    const reelScreenTex = track(createReelScreenTexture());
    const matLaptopScreen = track(
      new THREE.MeshBasicMaterial({ map: laptopScreenTex })
    );
    const matReelScreen = track(
      new THREE.MeshBasicMaterial({ map: reelScreenTex })
    );

    const ringSegs = isMobile ? 64 : 112;

    // =========================================================================
    // WORLD 0: HERO AMBIENT CHAMBER — CLEAN FLOATING STUDIO ARCS BEHIND LANYARD
    // =========================================================================
    const world0 = new THREE.Group();
    scene.add(world0);

    const heroHalo1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.4, 0.024, 14, ringSegs)),
      matPolishedCyan
    );
    heroHalo1.rotation.set(Math.PI * 0.35, Math.PI * 0.2, 0);
    const heroHalo2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.3, 0.018, 14, ringSegs)),
      matChampagneGold
    );
    heroHalo2.rotation.set(-Math.PI * 0.24, Math.PI * 0.45, 0);
    const heroHalo3 = new THREE.Mesh(
      track(new THREE.TorusGeometry(5.1, 0.014, 12, ringSegs, Math.PI * 1.15)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.28,
        })
      )
    );
    heroHalo3.rotation.set(Math.PI * 0.14, -Math.PI * 0.3, 0);
    world0.add(heroHalo1, heroHalo2, heroHalo3);

    // =========================================================================
    // WORLD 1: 3D SALES ENGINE DIORAMA — 4 SOLID SCULPTED OBJECTS ON PEDESTAL
    // =========================================================================
    const world1 = new THREE.Group();
    world1.visible = false;
    scene.add(world1);

    // Sleek Architectural Isometric Pedestal (solid brushed navy/titanium)
    const basePlinthGeo = track(new THREE.CylinderGeometry(4.65, 4.95, 0.42, 6));
    const basePlinth = new THREE.Mesh(basePlinthGeo, matPedestalTop);
    basePlinth.position.y = -1.35;
    world1.add(basePlinth);

    const baseRimRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.78, 0.036, 12, ringSegs)),
      matPolishedCyan
    );
    baseRimRing.rotation.x = Math.PI * 0.5;
    baseRimRing.position.y = -1.16;
    const baseGoldRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(5.28, 0.02, 10, ringSegs)),
      matChampagneGold
    );
    baseGoldRing.rotation.x = Math.PI * 0.5;
    baseGoldRing.position.y = -1.32;
    world1.add(baseRimRing, baseGoldRing);

    // Central Studio Hub Core in middle of pedestal
    const hubDisk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.95, 1.15, 0.28, 32)),
      matTitanium
    );
    hubDisk.position.y = -1.04;
    const hubRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.06, 0.025, 10, 48)),
      matChampagneGold
    );
    hubRing.rotation.x = Math.PI * 0.5;
    hubRing.position.y = -0.9;
    world1.add(hubDisk, hubRing);

    // 4 Sculpted Stations arranged cleanly in an isometric diamond/arc so ALL 4 are 100% readable
    const stationCoords = [
      new THREE.Vector3(-2.85, -0.92, 0.95),  // 01: Brand Diamond Crystal
      new THREE.Vector3(-0.98, -0.92, -1.35), // 02: Open 3D Studio Laptop
      new THREE.Vector3(1.45, -0.92, -1.15),  // 03: Vertical Reels + 3D Play
      new THREE.Vector3(2.85, -0.92, 1.15),   // 04: 24/7 AI Core + WhatsApp Ring
    ];

    const salesNodes = [];
    const padCylinderGeo = track(new THREE.CylinderGeometry(0.84, 0.94, 0.18, 28));
    const padHaloGeo = track(new THREE.TorusGeometry(0.9, 0.028, 10, 48));

    // --- SHAPE 1: Polished Faceted Sapphire/Gold Brand Diamond ---
    const obj0 = new THREE.Group();
    obj0.position.y = 1.05;
    const diamondBody = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.74, 0)),
      matSapphireGlass
    );
    diamondBody.scale.set(0.9, 1.28, 0.9);
    const diamondCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.98, 0.026, 12, 48)),
      matChampagneGold
    );
    diamondCollar.rotation.set(Math.PI * 0.36, 0.25, 0);
    obj0.add(diamondBody, diamondCollar);

    // --- SHAPE 2: Realistic Solid 3D Open Studio Laptop with Live Painted Storefront ---
    const obj1 = new THREE.Group();
    obj1.position.y = 0.72;
    const lapBase = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.56, 0.08, 1.02)),
      matTitanium
    );
    const lapKeyboard = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.3, 0.02, 0.56)),
      matDarkMarble
    );
    lapKeyboard.position.set(0, 0.048, -0.02);
    const lapTrackpad = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.015, 0.26)),
      matPolishedCyan
    );
    lapTrackpad.position.set(0, 0.045, 0.34);

    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.04, -0.49);
    lidGroup.rotation.x = -0.22;
    const lidBack = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.56, 0.98, 0.055)),
      matTitanium
    );
    lidBack.position.set(0, 0.49, 0);
    const lidScreen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.44, 0.88)),
      matLaptopScreen
    );
    lidScreen.position.set(0, 0.49, 0.032);
    lidGroup.add(lidBack, lidScreen);
    obj1.add(lapBase, lapKeyboard, lapTrackpad, lidGroup);

    // --- SHAPE 3: Solid Vertical 9:16 Reels Screen + Extruded 3D Play Prism + Studio Lights ---
    const obj2 = new THREE.Group();
    obj2.position.y = 1.02;
    const reelBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.88, 1.5, 0.1)),
      matTitanium
    );
    const reelFace = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.78, 1.38)),
      matReelScreen
    );
    reelFace.position.z = 0.055;

    const playShape = new THREE.Shape();
    playShape.moveTo(-0.2, -0.24);
    playShape.lineTo(0.28, 0);
    playShape.lineTo(-0.2, 0.24);
    playShape.closePath();
    const playGeo = track(
      new THREE.ExtrudeGeometry(playShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    );
    playGeo.center();
    const playPrism = new THREE.Mesh(playGeo, matPolishedCyan);
    playPrism.position.set(0.02, 0.02, 0.26);

    const lightBarGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 1.24, 12));
    const barL = new THREE.Mesh(lightBarGeo, matPolishedCyan);
    barL.position.set(-0.62, 0, -0.05);
    const barR = new THREE.Mesh(lightBarGeo, matChampagneGold);
    barR.position.set(0.62, 0, -0.05);
    obj2.add(reelBody, reelFace, playPrism, barL, barR);

    // --- SHAPE 4: Polished AI Core Sphere + Gyroscopic Chrome/Emerald Signal Rings ---
    const obj3 = new THREE.Group();
    obj3.position.y = 1.02;
    const aiCoreSphere = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.48, 2)),
      matSapphireGlass
    );
    const aiRingA = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.76, 0.035, 14, 48)),
      matPolishedCyan
    );
    aiRingA.rotation.x = Math.PI * 0.4;
    const aiRingB = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.96, 0.028, 14, 48)),
      matEmeraldCore
    );
    aiRingB.rotation.y = Math.PI * 0.35;
    const aiBeacon = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.14, 16, 16)),
      matEmeraldCore
    );
    aiBeacon.position.set(0, 1.05, 0);
    obj3.add(aiCoreSphere, aiRingA, aiRingB, aiBeacon);

    const sculptedObjs = [obj0, obj1, obj2, obj3];
    stationCoords.forEach((pt, idx) => {
      const wrap = new THREE.Group();
      wrap.position.copy(pt);
      const pad = new THREE.Mesh(padCylinderGeo, matTitanium);
      const haloMat = track(
        new THREE.MeshStandardMaterial({
          color: idx === 3 ? 0x22c55e : 0x00f0ff,
          emissive: idx === 3 ? 0x16a34a : 0x00d4ff,
          emissiveIntensity: 0.45,
          metalness: 0.4,
          roughness: 0.2,
        })
      );
      const halo = new THREE.Mesh(padHaloGeo, haloMat);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.y = 0.09;
      wrap.add(pad, halo, sculptedObjs[idx]);
      world1.add(wrap);
      salesNodes.push({
        wrap,
        obj: sculptedObjs[idx],
        baseY: sculptedObjs[idx].position.y,
        haloMat,
      });
    });

    // Smooth Glowing Conduit Tube & Travelling 3D Light Sphere connecting 1 -> 2 -> 3 -> 4
    const tubePts = [
      new THREE.Vector3(-2.85, -0.82, 0.95),
      new THREE.Vector3(-1.95, -0.68, -0.25),
      new THREE.Vector3(-0.98, -0.82, -1.35),
      new THREE.Vector3(0.24, -0.66, -1.55),
      new THREE.Vector3(1.45, -0.82, -1.15),
      new THREE.Vector3(2.25, -0.68, 0.0),
      new THREE.Vector3(2.85, -0.82, 1.15),
    ];
    const salesCurve = new THREE.CatmullRomCurve3(tubePts);
    const salesTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(salesCurve, 80, 0.055, 10, false)),
      matPolishedCyan
    );
    world1.add(salesTube);

    const pulseSphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.2, 20, 20)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
        })
      )
    );
    const pulseOuter = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.38, 20, 20)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    const energyOrb = new THREE.Group();
    energyOrb.add(pulseSphere, pulseOuter);
    world1.add(energyOrb);

    // =========================================================================
    // WORLD 2: 4 MONUMENTAL SOLID 3D ARCHITECTURAL DOORS (CLICKABLE VIA RAYCAST)
    // =========================================================================
    const world2 = new THREE.Group();
    world2.visible = false;
    scene.add(world2);

    // Sleek glossy obsidian gallery floor slab under the 4 doors
    const galleryFloor = new THREE.Mesh(
      track(new THREE.BoxGeometry(15.5, 0.24, 5.2)),
      matDarkMarble
    );
    galleryFloor.position.set(0, -1.96, 0.2);
    world2.add(galleryFloor);

    const doorSpecs = [
      { id: 'websites', x: -4.15, z: 0.85, rotY: 0.24, hex: 0x00f0ff },
      { id: 'qr', x: -1.4, z: -0.3, rotY: 0.08, hex: 0xdfa15e },
      { id: 'motion', x: 1.4, z: -0.3, rotY: -0.08, hex: 0xe8cfa0 },
      { id: 'podcast', x: 4.15, z: 0.85, rotY: -0.24, hex: 0x34d399 },
    ];

    const doorObjects = [];
    const raycastTargets = [];

    const sidePillarGeo = track(new THREE.BoxGeometry(0.24, 3.65, 0.34));
    const topLintelGeo = track(new THREE.BoxGeometry(2.28, 0.24, 0.38));
    const doorStepGeo = track(new THREE.BoxGeometry(2.38, 0.16, 0.72));
    const innerPortalGeo = track(new THREE.PlaneGeometry(1.78, 3.36));

    doorSpecs.forEach((d, idx) => {
      const dGroup = new THREE.Group();
      dGroup.position.set(d.x, 0.0, d.z);
      dGroup.rotation.y = d.rotY;

      const accentMat = track(
        new THREE.MeshStandardMaterial({
          color: d.hex,
          emissive: d.hex,
          emissiveIntensity: 0.75,
          metalness: 0.35,
          roughness: 0.18,
        })
      );
      const portalSurfaceMat = track(
        new THREE.MeshBasicMaterial({
          color: d.hex,
          transparent: true,
          opacity: 0.15,
          side: THREE.DoubleSide,
        })
      );

      // Solid Titanium Architectural Frame
      const pL = new THREE.Mesh(sidePillarGeo, matTitanium);
      pL.position.set(-1.02, 0, 0);
      const pR = new THREE.Mesh(sidePillarGeo, matTitanium);
      pR.position.set(1.02, 0, 0);
      const topBar = new THREE.Mesh(topLintelGeo, matTitanium);
      topBar.position.set(0, 1.88, 0);
      const step = new THREE.Mesh(doorStepGeo, matTitanium);
      step.position.set(0, -1.8, 0.12);

      // Luminous Inner Light Strip Frame
      const stripVGeo = track(new THREE.BoxGeometry(0.045, 3.4, 0.045));
      const stripHGeo = track(new THREE.BoxGeometry(1.86, 0.045, 0.045));
      const sL = new THREE.Mesh(stripVGeo, accentMat);
      sL.position.set(-0.9, 0, 0.16);
      const sR = new THREE.Mesh(stripVGeo, accentMat);
      sR.position.set(0.9, 0, 0.16);
      const sT = new THREE.Mesh(stripHGeo, accentMat);
      sT.position.set(0, 1.72, 0.16);

      // Clickable inner glowing portal pane
      const portalPane = new THREE.Mesh(innerPortalGeo, portalSurfaceMat);
      portalPane.position.z = -0.02;
      portalPane.userData = { doorId: d.id };
      raycastTargets.push(portalPane);

      // Sculpted Solid 3D Emblem Inside Each Doorway
      const emblem = new THREE.Group();
      emblem.position.set(0, 0.1, 0.35);

      if (idx === 0) {
        // Door 1: Websites -> Layered Glossy 3D Browser Panels
        const b1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.72, 0.06)), matTitanium);
        const b1Face = new THREE.Mesh(track(new THREE.PlaneGeometry(0.96, 0.62)), matLaptopScreen);
        b1Face.position.z = 0.036;
        const bFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.09, 0.76, 0.03)), accentMat);
        bFrame.position.z = -0.02;
        emblem.add(b1, b1Face, bFrame);
      } else if (idx === 1) {
        // Door 2: QR Menus -> 3D Sculpted QR Matrix Standee Blocks
        const qGeo = track(new THREE.BoxGeometry(0.22, 0.22, 0.22));
        const qCoords = [
          [-0.32, 0.32], [0, 0.32], [0.32, 0.32],
          [-0.32, 0], [0.32, 0],
          [-0.32, -0.32], [0, -0.32], [0.32, -0.32],
        ];
        qCoords.forEach(([qx, qy]) => {
          const m = new THREE.Mesh(qGeo, accentMat);
          m.position.set(qx, qy, 0);
          emblem.add(m);
        });
      } else if (idx === 2) {
        // Door 3: Motion Commercials -> 3D Glossy Play Prism inside Ring
        const pM = new THREE.Mesh(playGeo, accentMat);
        pM.scale.setScalar(1.35);
        const pR = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.64, 0.04, 12, 48)),
          matChampagneGold
        );
        emblem.add(pM, pR);
      } else {
        // Door 4: Video & Podcast -> 3D Studio Mic Capsule + Soundwave Bars
        const micBody = new THREE.Mesh(
          track(new THREE.CapsuleGeometry(0.22, 0.42, 8, 16)),
          matTitanium
        );
        const micBand = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.25, 0.03, 10, 32)),
          accentMat
        );
        micBand.rotation.x = Math.PI * 0.5;
        const waveGeo = track(new THREE.BoxGeometry(0.08, 0.58, 0.08));
        [-0.48, 0.48].forEach((wx) => {
          const w = new THREE.Mesh(waveGeo, accentMat);
          w.position.set(wx, 0, 0);
          emblem.add(w);
        });
        emblem.add(micBody, micBand);
      }

      dGroup.add(pL, pR, topBar, step, sL, sR, sT, portalPane, emblem);
      world2.add(dGroup);

      doorObjects.push({
        id: d.id,
        group: dGroup,
        emblem,
        accentMat,
        portalSurfaceMat,
        baseZ: d.z,
        x: d.x,
      });
    });

    // =========================================================================
    // WORLD 3: FINALE CHAMBER — WARM LUXURY HALO SPOTLIGHT BEHIND 3D IPHONE
    // =========================================================================
    const world3 = new THREE.Group();
    world3.visible = false;
    scene.add(world3);

    const finHalo1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.6, 0.028, 14, ringSegs)),
      matChampagneGold
    );
    const finHalo2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.3, 0.02, 12, ringSegs)),
      matEmeraldCore
    );
    finHalo2.rotation.y = 0.25;
    world3.add(finHalo1, finHalo2);

    // Subtle floating ambient dust motes shared smoothly across worlds
    const bokehTex = track(createBokehTexture());
    const dustCount = isMobile ? 160 : 340;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = track(
      new THREE.PointsMaterial({
        size: 0.13,
        map: bokehTex,
        color: 0xdceeff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // =========================================================================
    // INTERACTIVE EVENTS, RAYCASTER & SMOOTH PER-WORLD CAMERA + TRANSITIONS
    // =========================================================================
    const worlds = [world0, world1, world2, world3];
    const worldScales = [1, 0.001, 0.001, 0.001];

    const state = {
      salesStep: 0,
      salesCompleted: false,
      orbT: 0,
      targetOrbT: 0,
      hoveredDoor: null,
      openedDoor: null,
    };

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;

      if (activeSceneRef.current === 2 && !state.openedDoor) {
        pointerNdc.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(raycastTargets, false);
        const hitDoor = hits[0]?.object?.userData?.doorId ?? null;
        if (hitDoor !== state.hoveredDoor) {
          state.hoveredDoor = hitDoor;
          window.dispatchEvent(
            new CustomEvent('amir:door-hover-3d', { detail: { id: hitDoor } })
          );
        }
      }
    };

    const onPointerClick = (e) => {
      if (activeSceneRef.current !== 2 || state.openedDoor) return;
      if (e.target.closest('button, a, .portal-modal-sheet, .sales-chat')) return;
      pointerNdc.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      const hitDoor = hits[0]?.object?.userData?.doorId ?? null;
      if (hitDoor) {
        window.dispatchEvent(
          new CustomEvent('amir:door-select-3d', { detail: { id: hitDoor } })
        );
      }
    };

    const onSalesStage = (e) => {
      const d = e.detail || {};
      const step = Math.max(0, Math.min(3, d.step ?? 0));
      state.salesStep = step;
      state.salesCompleted = Boolean(d.completed);
      state.targetOrbT = step / 3;
    };

    const onDoorHover = (e) => {
      state.hoveredDoor = e.detail?.id ?? null;
    };

    const onDoorOpen = (e) => {
      state.openedDoor = e.detail?.id ?? null;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onPointerClick);
    window.addEventListener('amir:sales-stage', onSalesStage);
    window.addEventListener('amir:door-hover', onDoorHover);
    window.addEventListener('amir:door-open', onDoorOpen);
    window.addEventListener('resize', onResize);

    // Camera target vectors per chapter
    const targetCamPos = new THREE.Vector3(0, 0.2, 10);
    const targetLookAt = new THREE.Vector3(0, 0, 0);
    const currentLookAt = new THREE.Vector3(0, 0, 0);
    const orbVec = new THREE.Vector3();
    const targetRimColor = new THREE.Color('#00f0ff');

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (document.hidden) {
        clock.getDelta();
        return;
      }

      clock.getDelta();
      const t = clock.getElapsedTime();
      const idx = activeSceneRef.current;
      const isAr = langRef.current === 'ar';
      const narrow = window.innerWidth < 1040;

      mouse.x += (mouse.tx - mouse.x) * 0.055;
      mouse.y += (mouse.ty - mouse.y) * 0.055;

      // Smoothly transition ONLY the active isolated 3D world in, and dissolve all others out!
      for (let i = 0; i < worlds.length; i++) {
        const goal = i === idx ? 1 : 0;
        worldScales[i] += (goal - worldScales[i]) * 0.11;
        const s = worldScales[i];
        if (s < 0.015) {
          worlds[i].visible = false;
        } else {
          worlds[i].visible = true;
          const eased = 0.84 + s * 0.16;
          worlds[i].scale.setScalar(eased);
          worlds[i].position.y = (1 - s) * -1.4;
        }
      }

      // Smooth light mood transition
      targetRimColor.set(SCENE_BACKDROPS[idx]?.accent || '#00f0ff');
      rimLight.color.lerp(targetRimColor, 0.06);
      accentSpot.color.lerp(targetRimColor, 0.06);

      // Per-world choreography & camera framing
      if (idx === 0) {
        // World 0: Hero subtle ambient rings behind the Lanyard side
        const xShift = narrow ? 0 : isAr ? -2.4 : 2.4;
        world0.position.x += (xShift - world0.position.x) * 0.08;
        heroHalo1.rotation.z = t * 0.18;
        heroHalo2.rotation.z = -t * 0.12;
        heroHalo3.rotation.z = t * 0.24;

        targetCamPos.set(mouse.x * 0.45, 0.25 + mouse.y * 0.3, narrow ? 11.2 : 9.4);
        targetLookAt.set(0, 0.1, 0);
      } else if (idx === 1) {
        // World 1: 3D Sales Engine Diorama — positioned cleanly on Left (in AR) or Right (in EN)!
        const stageShiftX = narrow ? 0 : isAr ? -2.45 : 2.45;
        world1.position.x += (stageShiftX - world1.position.x) * 0.08;
        world1.rotation.y = Math.sin(t * 0.28) * 0.08 + mouse.x * 0.08;

        baseRimRing.rotation.z = t * 0.14;
        baseGoldRing.rotation.z = -t * 0.09;

        state.orbT += (state.targetOrbT - state.orbT) * 0.085;
        salesCurve.getPointAt(Math.max(0, Math.min(1, state.orbT)), orbVec);
        energyOrb.position.copy(orbVec);
        energyOrb.scale.setScalar(1 + Math.sin(t * 7) * 0.15);

        diamondBody.rotation.y = t * 0.75;
        diamondCollar.rotation.z = t * 0.55;
        obj1.rotation.y = Math.sin(t * 0.8) * 0.24;
        playPrism.rotation.y = Math.sin(t * 1.4) * 0.34;
        aiRingA.rotation.z = t * 0.9;
        aiRingB.rotation.z = -t * 0.75;
        aiBeacon.scale.setScalar(1 + Math.sin(t * 4) * 0.16);

        salesNodes.forEach((n, ni) => {
          const isCur = ni === state.salesStep;
          const isLit = ni <= state.salesStep;
          const goalY = n.baseY + (isCur ? 0.45 : 0) + Math.sin(t * 1.6 + ni) * 0.07;
          const goalS = isCur ? 1.15 : 0.95;
          n.obj.position.y += (goalY - n.obj.position.y) * 0.1;
          n.obj.scale.setScalar(n.obj.scale.x + (goalS - n.obj.scale.x) * 0.1);
          n.haloMat.emissiveIntensity += ((isCur ? 1.5 : isLit ? 0.75 : 0.2) - n.haloMat.emissiveIntensity) * 0.1;
        });

        targetCamPos.set(mouse.x * 0.5, narrow ? 4.8 : 4.2 + mouse.y * 0.35, narrow ? 12.8 : 11.4);
        targetLookAt.set(0, -0.35, 0);
      } else if (idx === 2) {
        // World 2: 4 Monumental 3D Doors centered cleanly in upper-middle viewport
        let biasX = 0;
        let zoomZ = 0;
        doorObjects.forEach((dm, di) => {
          const isHov = state.hoveredDoor === dm.id;
          const isOpen = state.openedDoor === dm.id;
          const goalZ = dm.baseZ + (isOpen ? 1.4 : isHov ? 0.65 : 0);
          dm.group.position.z += (goalZ - dm.group.position.z) * 0.11;
          dm.emblem.rotation.y = t * (isHov || isOpen ? 1.5 : 0.5) + di;
          dm.emblem.position.y = 0.1 + Math.sin(t * 1.8 + di) * 0.1;
          dm.portalSurfaceMat.opacity += ((isHov || isOpen ? 0.34 : 0.13) - dm.portalSurfaceMat.opacity) * 0.1;
          dm.accentMat.emissiveIntensity += ((isHov || isOpen ? 1.6 : 0.7) - dm.accentMat.emissiveIntensity) * 0.1;
          if (isOpen) {
            biasX = dm.x * 0.48;
            zoomZ = -3.4;
          } else if (isHov) {
            biasX = dm.x * 0.2;
            zoomZ = -0.9;
          }
        });

        targetCamPos.set(
          biasX + mouse.x * 0.45,
          0.45 + mouse.y * 0.28,
          (narrow ? 14.5 : 11.8) + zoomZ
        );
        targetLookAt.set(biasX * 0.4, -0.1, 0);
      } else {
        // World 3: Finale Halos positioned cleanly behind the 3D iPhone side
        const phoneSideX = narrow ? 0 : isAr ? -2.6 : 2.6;
        world3.position.x += (phoneSideX - world3.position.x) * 0.08;
        finHalo1.rotation.z = t * 0.14;
        finHalo2.rotation.z = -t * 0.2;

        targetCamPos.set(mouse.x * 0.4, 0.2 + mouse.y * 0.25, narrow ? 11.4 : 9.6);
        targetLookAt.set(0, 0, 0);
      }

      dustField.rotation.y = t * 0.02 + mouse.x * 0.04;

      camera.position.lerp(targetCamPos, 0.08);
      currentLookAt.lerp(targetLookAt, 0.085);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onPointerClick);
      window.removeEventListener('amir:sales-stage', onSalesStage);
      window.removeEventListener('amir:door-hover', onDoorHover);
      window.removeEventListener('amir:door-open', onDoorOpen);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    };
  }, []);

  const mood = SCENE_BACKDROPS[activeScene] || SCENE_BACKDROPS[0];

  return (
    <div
      className="stage-backdrop-mount"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${mood.top} 0%, ${mood.bottom} 100%)`,
      }}
      aria-hidden="true"
    >
      <div
        className="stage-mood-glow"
        style={{
          background: `radial-gradient(640px circle at 50% 42%, ${mood.accent}24, transparent 68%)`,
        }}
      />
      <canvas ref={canvasRef} className="scene-3d-canvas" />
    </div>
  );
}
