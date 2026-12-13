import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Procedurally paints a rich high-contrast Night Planet Earth texture (1024x512)
 * with realistic ocean depth, stylized dark continents, and glowing city lights
 * centered with a bright Cairo / Egypt & Gulf cluster.
 */
function createNightEarthTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Deep midnight ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#071429');
  ocean.addColorStop(0.5, '#040d1d');
  ocean.addColorStop(1, '#071429');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  // Subtle longitude/latitude orbital grid
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Draw stylized realistic continental polygons (Africa, Middle East, Europe, Asia, Americas)
  const drawPoly = (pts, fill = '#0f2238', stroke = 'rgba(0, 240, 255, 0.24)') => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x * w, y * h);
      else ctx.lineTo(x * w, y * h);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  // Africa (center-right around x=0.53, Egypt around x=0.585, y=0.34)
  drawPoly([
    [0.47, 0.30], [0.54, 0.29], [0.59, 0.33], [0.62, 0.44], [0.64, 0.50],
    [0.60, 0.62], [0.56, 0.72], [0.52, 0.69], [0.50, 0.54], [0.45, 0.46],
    [0.44, 0.37],
  ]);

  // Arabian Peninsula / Gulf (x=0.60..0.67, y=0.32..0.44)
  drawPoly([
    [0.595, 0.32], [0.64, 0.31], [0.68, 0.37], [0.66, 0.43], [0.615, 0.43],
  ]);

  // Europe
  drawPoly([
    [0.46, 0.27], [0.50, 0.20], [0.56, 0.16], [0.62, 0.19], [0.61, 0.28],
    [0.54, 0.28], [0.49, 0.28],
  ]);

  // Asia
  drawPoly([
    [0.62, 0.18], [0.76, 0.15], [0.88, 0.20], [0.86, 0.34], [0.78, 0.45],
    [0.72, 0.44], [0.68, 0.36], [0.62, 0.30],
  ]);

  // North America
  drawPoly([
    [0.10, 0.17], [0.24, 0.15], [0.30, 0.26], [0.25, 0.38], [0.19, 0.41],
    [0.14, 0.31],
  ]);

  // South America
  drawPoly([
    [0.24, 0.47], [0.32, 0.50], [0.35, 0.60], [0.29, 0.76], [0.25, 0.68],
    [0.23, 0.55],
  ]);

  // Australia
  drawPoly([
    [0.79, 0.60], [0.88, 0.61], [0.89, 0.70], [0.80, 0.71],
  ]);

  // Glowing golden-cyan city light clusters
  const addCityGlow = (nx, ny, radius, color, count) => {
    const cx = nx * w;
    const cy = ny * h;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * radius * 0.72;
      ctx.fillStyle = i % 3 === 0 ? '#00f0ff' : '#ffd98a';
      ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2, 2.2);
    }
  };

  // Bright Hero Beacon Cluster: Cairo / Nile Delta + Riyadh / Dubai Gulf
  addCityGlow(0.585, 0.34, 38, 'rgba(0, 240, 255, 0.75)', 42);
  addCityGlow(0.585, 0.34, 18, 'rgba(255, 224, 130, 0.95)', 24);
  addCityGlow(0.635, 0.365, 34, 'rgba(255, 210, 115, 0.72)', 36);
  // Europe, Asia, Americas subtle warm city lights
  addCityGlow(0.52, 0.24, 34, 'rgba(255, 200, 120, 0.45)', 30);
  addCityGlow(0.75, 0.32, 36, 'rgba(255, 200, 120, 0.38)', 28);
  addCityGlow(0.24, 0.29, 34, 'rgba(255, 200, 120, 0.42)', 28);
  addCityGlow(0.31, 0.58, 26, 'rgba(255, 200, 120, 0.34)', 18);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCloudsTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = 24 + Math.random() * 208;
    const rx = 18 + Math.random() * 52;
    const ry = 6 + Math.random() * 14;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, 'rgba(215, 242, 255, 0.22)');
    g.addColorStop(1, 'rgba(215, 242, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createDoorSignTexture(titleAr, titleEn, accentHex, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#090f1a';
  ctx.fillRect(0, 0, 512, 112);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 104);

  // Inner soft glow bar
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, `${accentHex}38`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(6, 6, 500, 100);

  ctx.fillStyle = '#ffffff';
  ctx.direction = lang === 'ar' ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = lang === 'ar' ? '800 34px Cairo, sans-serif' : '800 30px Syne, sans-serif';
  ctx.fillText(lang === 'ar' ? titleAr : titleEn, 256, 58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBookCoverTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 640);
  g.addColorStop(0, '#131b2c');
  g.addColorStop(1, '#070a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 640);

  // Gold foil double border
  ctx.strokeStyle = '#e6c88a';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 464, 592);
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, 436, 564);

  // Emblem diamond
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 150);
  ctx.lineTo(316, 210);
  ctx.lineTo(256, 270);
  ctx.lineTo(196, 210);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '800 58px Syne, sans-serif';
  ctx.fillText('AMIR', 256, 360);

  ctx.fillStyle = '#e6c88a';
  ctx.font = '700 22px monospace';
  ctx.fillText('DIGITAL STUDIO BOOK', 256, 412);

  ctx.fillStyle = '#00f0ff';
  ctx.font = '700 26px Cairo, sans-serif';
  ctx.fillText('دليل الاستوديو والتواصل', 256, 488);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(180,235,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Continuous One-Take 3D Journey Engine:
 * - 0.00 -> 0.22: Space + Glowing Night Planet Earth (Egypt/Gulf beacon)
 * - 0.22 -> 0.38: Camera physically dives INTO Earth -> Volumetric Cloud Wash -> Emerges inside AMIR Studio HQ
 * - 0.38 -> 0.62: Inside AMIR Studio HQ: 3 Monumental Illuminated Doors (with overhead signs + Raycaster click) + 3D Studio Book on Foreground Desk
 * - 0.62 -> 0.74: Camera arcs down directly over the 3D Desk Book as the hardcover hinges open live!
 * - 0.74 -> 1.00: Warm luminous chamber framing the Open Interactive 3D Book Spread & Page Flip
 */
export default function Scene3D({ scrollRef, lang = 'ar', openDoorId = null }) {
  const canvasRef = useRef(null);
  const cloudVeilRef = useRef(null);
  const langRef = useRef(lang);
  const openDoorRef = useRef(openDoorId);
  const doorSignMatsRef = useRef([]);

  useEffect(() => {
    langRef.current = lang;
    // Update the 3 overhead 3D door signs immediately when switching AR <-> EN
    const defs = [
      ['المواقع والمتاجر و QR', 'WEBSITES & QR', '#00f0ff'],
      ['إعلانات الموشن', 'MOTION ADS', '#e8cfa0'],
      ['الفيديو والبودكاست', 'VIDEO & PODCAST', '#34d399'],
    ];
    doorSignMatsRef.current.forEach((mat, i) => {
      if (!mat) return;
      const prev = mat.map;
      mat.map = createDoorSignTexture(defs[i][0], defs[i][1], defs[i][2], lang);
      mat.needsUpdate = true;
      prev?.dispose?.();
    });
  }, [lang]);

  useEffect(() => {
    openDoorRef.current = openDoorId;
  }, [openDoorId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      160
    );
    camera.position.set(0, 0.2, isMobile ? 10.6 : 8.6);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;

    const disposables = [];
    const track = (x) => {
      disposables.push(x);
      return x;
    };

    // Rich 3-point + architectural studio lighting
    const hemi = new THREE.HemisphereLight(0xd2ebff, 0x101a2e, 1.35);
    const sunKey = new THREE.DirectionalLight(0xfff5e4, 2.15);
    sunKey.position.set(8, 10, 10);
    const cyanRim = new THREE.DirectionalLight(0x00f0ff, 1.65);
    cyanRim.position.set(-8, 4, -5);
    const hqLobbyFill = new THREE.PointLight(0xd2e8ff, 4.4, 26);
    hqLobbyFill.position.set(0, 3.4, 2.2);
    const deskSpot = new THREE.PointLight(0xffe2ad, 5.2, 16);
    deskSpot.position.set(0, 2.4, 2.1);
    scene.add(hemi, sunKey, cyanRim, hqLobbyFill, deskSpot);

    // =========================================================================
    // ACT 1: SPACE & PLANET EARTH (0.00 -> 0.36)
    // =========================================================================
    const spaceGroup = new THREE.Group();
    scene.add(spaceGroup);

    const earthGroup = new THREE.Group();
    spaceGroup.add(earthGroup);

    const earthTex = track(createNightEarthTexture());
    const cloudsTex = track(createCloudsTexture());
    const earthSegs = isMobile ? 40 : 64;

    const earthMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.35, earthSegs, earthSegs)),
      track(
        new THREE.MeshStandardMaterial({
          map: earthTex,
          metalness: 0.22,
          roughness: 0.65,
          emissive: new THREE.Color(0x081e36),
          emissiveMap: earthTex,
          emissiveIntensity: 0.9,
        })
      )
    );
    earthGroup.add(earthMesh);

    // Drifting translucent cloud layer
    const cloudMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.4, earthSegs, earthSegs)),
      track(
        new THREE.MeshBasicMaterial({
          map: cloudsTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      )
    );
    earthGroup.add(cloudMesh);

    // Shimmering Atmospheric Fresnel Halo around Planet Earth
    const atmoMat = track(
      new THREE.ShaderMaterial({
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            float ndotv = max(dot(normalize(vNormal), normalize(vViewPos)), 0.0);
            float rim = pow(1.0 - ndotv, 3.4);
            gl_FragColor = vec4(vec3(0.0, 0.88, 1.0), rim * 0.88);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    const atmoMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.62, earthSegs, earthSegs)),
      atmoMat
    );
    earthGroup.add(atmoMesh);

    // Orbital telemetry ring + Cairo/Egypt pulsing pin beacon on Earth's front face
    const orbitRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.05, 0.015, 10, isMobile ? 64 : 112)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    orbitRing.rotation.set(Math.PI * 0.42, 0.2, 0);
    earthGroup.add(orbitRing);

    // Pulsing Cairo HQ Target Beacon pinned on Earth surface
    const beaconRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.08, 0.14, 24)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    beaconRing.position.set(0.35, 0.68, 2.26);
    beaconRing.lookAt(0.7, 1.36, 4.52);
    earthGroup.add(beaconRing);

    // Deep Space Starfield
    const starTex = track(createStarTexture());
    const starCount = isMobile ? 350 : 850;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 34;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 22;
      starPos[i * 3 + 2] = -2 - Math.random() * 24;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starField = new THREE.Points(
      starGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.16,
          map: starTex,
          color: 0xdff6ff,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    spaceGroup.add(starField);

    // =========================================================================
    // ACT 2 & 3: AMIR STUDIO HQ INTERIOR — 3 DOORS + FOREGROUND DESK & 3D BOOK
    // =========================================================================
    const hqGroup = new THREE.Group();
    hqGroup.visible = false;
    scene.add(hqGroup);

    const matObsidianWall = track(
      new THREE.MeshStandardMaterial({
        color: 0x162236,
        metalness: 0.35,
        roughness: 0.52,
      })
    );
    const matMarbleFloor = track(
      new THREE.MeshStandardMaterial({
        color: 0x101a2c,
        metalness: 0.58,
        roughness: 0.24,
      })
    );
    const matTitanium = track(
      new THREE.MeshStandardMaterial({
        color: 0x26354d,
        metalness: 0.68,
        roughness: 0.28,
      })
    );
    const matDoorPanel = track(
      new THREE.MeshStandardMaterial({
        color: 0x1d2b42,
        metalness: 0.56,
        roughness: 0.32,
      })
    );
    const matGold = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6c88a,
        metalness: 0.88,
        roughness: 0.22,
      })
    );
    const matCyanBeam = track(
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.45,
      })
    );

    // Architectural Studio Hall Floor, Back Wall & Luminous Pilaster Columns
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(26, 20)),
      matMarbleFloor
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.set(0, -1.85, 0);
    hqGroup.add(floor);

    const backWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(22, 8.2, 0.3)),
      matObsidianWall
    );
    backWall.position.set(0, 1.9, -4.6);
    hqGroup.add(backWall);

    // Subtle architectural vertical pilasters framing the 3 studio doors
    const pilasterGeo = track(new THREE.BoxGeometry(0.18, 5.2, 0.28));
    [-4.85, -1.58, 1.58, 4.85].forEach((px) => {
      const col = new THREE.Mesh(pilasterGeo, matTitanium);
      col.position.set(px, 0.65, -4.35);
      hqGroup.add(col);
    });

    // Recessed architectural wall cove accent well below the top navbar
    const ceilingLight = new THREE.Mesh(
      track(new THREE.BoxGeometry(9.8, 0.045, 0.12)),
      matCyanBeam
    );
    ceilingLight.position.set(0, 2.82, -4.38);
    hqGroup.add(ceilingLight);

    // Decorative glowing floor runner strips leading to the 3 doors
    [-3.15, 0, 3.15].forEach((rx) => {
      const strip = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.06, 5.2)),
        track(
          new THREE.MeshBasicMaterial({
            color: rx === 0 ? 0xe8cfa0 : rx < 0 ? 0x00f0ff : 0x34d399,
            transparent: true,
            opacity: 0.48,
          })
        )
      );
      strip.rotation.x = -Math.PI * 0.5;
      strip.position.set(rx, -1.83, -1.4);
      hqGroup.add(strip);
    });

    // --- THE 3 MONUMENTAL STUDIO DOORS (with Overhead Signs & Swinging Panels!) ---
    const doorConfigs = [
      {
        id: 'websites',
        x: -3.15,
        hex: 0x00f0ff,
        cssHex: '#00f0ff',
        ar: 'المواقع والمتاجر و QR',
        en: 'WEBSITES & QR',
      },
      {
        id: 'motion',
        x: 0.0,
        hex: 0xe8cfa0,
        cssHex: '#e8cfa0',
        ar: 'إعلانات الموشن',
        en: 'MOTION ADS',
      },
      {
        id: 'podcast',
        x: 3.15,
        hex: 0x34d399,
        cssHex: '#34d399',
        ar: 'الفيديو والبودكاست',
        en: 'VIDEO & PODCAST',
      },
    ];

    const hqDoors = [];
    const doorClickTargets = [];
    doorSignMatsRef.current = [];

    const frameSideGeo = track(new THREE.BoxGeometry(0.24, 3.55, 0.34));
    const frameTopGeo = track(new THREE.BoxGeometry(2.54, 0.24, 0.38));
    const leafGeo = track(new THREE.BoxGeometry(2.02, 3.34, 0.12));
    const signGeo = track(new THREE.PlaneGeometry(2.46, 0.54));

    doorConfigs.forEach((cfg) => {
      const dWrap = new THREE.Group();
      dWrap.position.set(cfg.x, -0.18, -4.15);

      const accentMat = track(
        new THREE.MeshStandardMaterial({
          color: cfg.hex,
          emissive: cfg.hex,
          emissiveIntensity: 0.9,
          metalness: 0.4,
          roughness: 0.2,
        })
      );

      // Door Arch Frame
      const leftP = new THREE.Mesh(frameSideGeo, matTitanium);
      leftP.position.set(-1.14, 0, 0);
      const rightP = new THREE.Mesh(frameSideGeo, matTitanium);
      rightP.position.set(1.14, 0, 0);
      const topBar = new THREE.Mesh(frameTopGeo, matTitanium);
      topBar.position.set(0, 1.86, 0);

      // Luminous inner glow behind the swinging door
      const innerPortalGlow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.04, 3.34)),
        track(
          new THREE.MeshBasicMaterial({
            color: cfg.hex,
            transparent: true,
            opacity: 0.3,
          })
        )
      );
      innerPortalGlow.position.set(0, 0, -0.08);

      // Swinging 3D Door Leaf pivoted cleanly on its left hinge
      const hingePivot = new THREE.Group();
      hingePivot.position.set(-1.01, 0, 0.02);

      const doorLeaf = new THREE.Mesh(leafGeo, matDoorPanel);
      doorLeaf.position.set(1.01, 0, 0);
      doorLeaf.userData = { doorId: cfg.id };
      doorClickTargets.push(doorLeaf);

      // Trim rim + metallic handle on door leaf
      const trimVGeo = track(new THREE.BoxGeometry(0.045, 3.08, 0.15));
      const trimL = new THREE.Mesh(trimVGeo, accentMat);
      trimL.position.set(0.14, 0, 0);
      const trimR = new THREE.Mesh(trimVGeo, accentMat);
      trimR.position.set(1.88, 0, 0);
      const handle = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.07, 0.56, 0.16)),
        matGold
      );
      handle.position.set(1.74, -0.1, 0.11);

      hingePivot.add(doorLeaf, trimL, trimR, handle);

      // Overhead Illuminated Sign Box right above each door!
      const signTex = track(
        createDoorSignTexture(cfg.ar, cfg.en, cfg.cssHex, langRef.current)
      );
      const signMat = track(new THREE.MeshBasicMaterial({ map: signTex }));
      doorSignMatsRef.current.push(signMat);

      const signBack = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.54, 0.6, 0.12)),
        matTitanium
      );
      signBack.position.set(0, 2.38, 0.08);
      const signFace = new THREE.Mesh(signGeo, signMat);
      signFace.position.set(0, 2.38, 0.15);
      signFace.userData = { doorId: cfg.id };
      doorClickTargets.push(signFace);

      dWrap.add(leftP, rightP, topBar, innerPortalGlow, hingePivot, signBack, signFace);
      hqGroup.add(dWrap);

      hqDoors.push({
        id: cfg.id,
        hingePivot,
        accentMat,
        innerPortalGlow,
        x: cfg.x,
      });
    });

    // --- FOREGROUND EXECUTIVE DESK + THE 3D STUDIO BOOK (VISIBLE IN HQ!) ---
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, -1.85, 1.35);
    hqGroup.add(deskGroup);

    // Sleek dark obsidian executive desk
    const deskTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.8, 0.14, 1.95)),
      matTitanium
    );
    deskTop.position.set(0, 1.02, 0);
    const deskGoldEdge = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.84, 0.03, 1.99)),
      matGold
    );
    deskGoldEdge.position.set(0, 1.08, 0);
    const deskBase = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.9, 0.98, 1.35)),
      matObsidianWall
    );
    deskBase.position.set(0, 0.49, 0);
    deskGroup.add(deskTop, deskGoldEdge, deskBase);

    // THE 3D STUDIO BOOK sitting prominently on top of the desk!
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 1.16, 0.05);
    deskGroup.add(bookGroup);

    const bookCoverTex = track(createBookCoverTexture());
    const matBookCover = track(
      new THREE.MeshStandardMaterial({
        map: bookCoverTex,
        metalness: 0.35,
        roughness: 0.4,
      })
    );
    const matPages = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4ecd8,
        emissive: 0x352c1b,
        emissiveIntensity: 0.25,
        roughness: 0.8,
      })
    );

    // Book Back Cover + Page Block
    const backCover = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.04, 1.48)),
      matTitanium
    );
    const pageBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.12, 0.11, 1.42)),
      matPages
    );
    pageBlock.position.y = 0.075;

    // Hinged Front Cover Pivot (on the right spine for Arabic, opens smoothly as camera dives in!)
    const coverPivot = new THREE.Group();
    coverPivot.position.set(0.58, 0.135, 0);
    const frontCover = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.045, 1.48)),
      matBookCover
    );
    frontCover.position.set(-0.58, 0, 0);
    coverPivot.add(frontCover);

    // Soft glowing light beacon around the book on the desk so viewer notices it immediately
    const bookGlowRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.86, 0.94, 48)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xe8cfa0,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    bookGlowRing.rotation.x = -Math.PI * 0.5;
    bookGlowRing.position.y = -0.02;

    bookGroup.add(backCover, pageBlock, coverPivot, bookGlowRing);

    // =========================================================================
    // INTERACTION: RAYCASTER ON 3 DOORS + HOVER EVENTS + CONTINUOUS CAMERA RAIL
    // =========================================================================
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredDoorId = null;

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;

      const sp = scrollRef?.current ?? 0;
      if (sp > 0.34 && sp < 0.65 && !openDoorRef.current) {
        pointer.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(doorClickTargets, false);
        const hitId = hits[0]?.object?.userData?.doorId ?? null;
        if (hitId !== hoveredDoorId) {
          hoveredDoorId = hitId;
          window.dispatchEvent(
            new CustomEvent('amir:hq-door-hover', { detail: { id: hitId } })
          );
        }
      }
    };

    const onClick = (e) => {
      const sp = scrollRef?.current ?? 0;
      if (sp <= 0.34 || sp >= 0.65 || openDoorRef.current) return;
      if (e.target.closest('button, a, .portal-modal-sheet, .sales-chat')) return;

      pointer.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(doorClickTargets, false);
      const hitId = hits[0]?.object?.userData?.doorId ?? null;
      if (hitId) {
        window.dispatchEvent(
          new CustomEvent('amir:hq-door-select', { detail: { id: hitId } })
        );
      }
    };

    const onUiDoorHover = (e) => {
      hoveredDoorId = e.detail?.id ?? null;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('amir:ui-door-hover', onUiDoorHover);
    window.addEventListener('resize', onResize);

    const smoothLookAt = new THREE.Vector3(0, 0, 0);
    const goalCam = new THREE.Vector3(0, 0.2, 8.6);
    const goalLook = new THREE.Vector3(0, 0, 0);

    let smoothSp = 0;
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
      const narrow = window.innerWidth < 960;
      const isAr = langRef.current === 'ar';

      mouse.x += (mouse.tx - mouse.x) * 0.055;
      mouse.y += (mouse.ty - mouse.y) * 0.055;

      const rawSp = clamp01(scrollRef?.current ?? 0);
      smoothSp += (rawSp - smoothSp) * 0.095;
      const sp = smoothSp;

      // ---------------------------------------------------------------------
      // SEAMLESS ATMOSPHERIC CLOUD WASH BETWEEN SPACE (0.28) AND STUDIO HQ (0.37)
      // ---------------------------------------------------------------------
      const cloudIn = smoothstep(0.24, 0.325, sp);
      const cloudOut = 1 - smoothstep(0.325, 0.41, sp);
      const cloudAlpha = Math.max(0, Math.min(0.95, cloudIn * cloudOut * 1.15));
      if (cloudVeilRef.current) {
        cloudVeilRef.current.style.opacity = cloudAlpha.toFixed(3);
      }

      // ---------------------------------------------------------------------
      // ACT 1: SPACE & PLANET EARTH -> CONTINUOUS DIVE INTO CAIRO BEACON
      // ---------------------------------------------------------------------
      const inSpace = sp < 0.345;
      spaceGroup.visible = inSpace;
      hqGroup.visible = !inSpace;

      if (inSpace) {
        const diveT = smoothstep(0.14, 0.335, sp);

        // Earth shifts cleanly behind the Lanyard side so hero text has razor-sharp contrast,
        // then centers cleanly as you physically dive straight into Cairo!
        const baseEarthX = narrow ? 0 : isAr ? -2.25 : 2.25;
        earthGroup.position.x = baseEarthX * (1 - diveT);
        earthGroup.position.y = (narrow ? 0.5 : -0.05) * (1 - diveT) - diveT * 0.45;

        // Spin gently in space, then align Cairo beacon cleanly toward camera during dive
        const idleRotY = -0.35 + t * 0.08;
        const diveRotY = -0.18;
        earthGroup.rotation.y = idleRotY * (1 - diveT) + diveRotY * diveT;
        earthGroup.rotation.x = 0.14 * (1 - diveT) + 0.22 * diveT;
        cloudMesh.rotation.y = t * 0.03;
        orbitRing.rotation.z = t * 0.14;
        beaconRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.28);
        starField.rotation.y = t * 0.01;

        // Camera physically flies straight INTO Planet Earth!
        const startZ = narrow ? 10.6 : 8.5;
        const endZ = 2.45;
        goalCam.set(
          mouse.x * 0.45 * (1 - diveT),
          0.25 * (1 - diveT) + diveT * 0.5 + mouse.y * 0.3 * (1 - diveT),
          startZ + (endZ - startZ) * diveT
        );
        goalLook.set(earthGroup.position.x * 0.35, earthGroup.position.y + diveT * 0.45, 0);
      } else {
        // -------------------------------------------------------------------
        // ACT 2: INSIDE AMIR STUDIO HQ (0.345 -> 0.62)
        // ACT 3: DIVE STRAIGHT DOWN ONTO DESK BOOK & OPEN COVER (0.62 -> 1.00)
        // -------------------------------------------------------------------
        const arriveT = smoothstep(0.345, 0.45, sp);
        const bookDiveT = smoothstep(0.58, 0.72, sp);

        // Animate the 3 Doors (hover glow + physical 3D hinge swing when hovered/opened!)
        let doorFocusX = 0;
        hqDoors.forEach((d) => {
          const isHov = hoveredDoorId === d.id;
          const isOpen = openDoorRef.current === d.id;
          const targetRot = isOpen ? -1.18 : isHov ? -0.38 : 0;
          d.hingePivot.rotation.y += (targetRot - d.hingePivot.rotation.y) * 0.12;
          d.accentMat.emissiveIntensity += ((isHov || isOpen ? 1.65 : 0.78) - d.accentMat.emissiveIntensity) * 0.12;
          d.innerPortalGlow.material.opacity += ((isHov || isOpen ? 0.65 : 0.22) - d.innerPortalGlow.material.opacity) * 0.12;
          if (isOpen) doorFocusX = d.x * 0.38;
          else if (isHov) doorFocusX = d.x * 0.16;
        });

        // Animate 3D Desk Book Glow + Hinged Front Cover Opening Live!
        bookGlowRing.scale.setScalar(1 + Math.sin(t * 2.8) * 0.08);
        const coverOpenAngle = smoothstep(0.62, 0.72, sp) * Math.PI * 0.88;
        coverPivot.rotation.z = -coverOpenAngle;

        // Smooth camera flight:
        // 1) Glide in through the HQ lobby showing ALL 3 Doors + Signs + Desk Book clearly framed
        //    between the compact top header and compact bottom 3-door dock (zero overlap!)
        // 2) Pitch & dive directly down over the 3D Desk Book as the cover hinges open!
        const hqCamZ = (narrow ? 13.8 : 9.4) + (1 - arriveT) * 2.2;
        const hqCamY = (narrow ? 1.55 : 1.65) + (1 - arriveT) * 0.85;

        const bookCamZ = 2.55;
        const bookCamY = 2.08;

        const camX =
          (doorFocusX + mouse.x * (narrow ? 0.16 : 0.45)) * (1 - bookDiveT) +
          mouse.x * 0.14 * bookDiveT;
        const camY = hqCamY * (1 - bookDiveT) + bookCamY * bookDiveT + mouse.y * 0.2 * (1 - bookDiveT);
        const camZ = hqCamZ * (1 - bookDiveT) + bookCamZ * bookDiveT;

        goalCam.set(camX, camY, camZ);

        // Look cleanly at the 3 Doors + Desk Book in HQ, then smoothly pitch down directly into the Book!
        const hqLookY = narrow ? 0.35 : 0.22;
        const hqLookZ = -2.4;
        const bookLookY = -0.62;
        const bookLookZ = 1.35;

        goalLook.set(
          doorFocusX * 0.45 * (1 - bookDiveT),
          hqLookY * (1 - bookDiveT) + bookLookY * bookDiveT,
          hqLookZ * (1 - bookDiveT) + bookLookZ * bookDiveT
        );
      }

      camera.position.lerp(goalCam, 0.12);
      smoothLookAt.lerp(goalLook, 0.12);
      camera.lookAt(smoothLookAt);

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
      window.removeEventListener('click', onClick);
      window.removeEventListener('amir:ui-door-hover', onUiDoorHover);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="cinema-stage-mount" aria-hidden="true">
      <canvas ref={canvasRef} className="scene-3d-canvas" />
      <div ref={cloudVeilRef} className="atmosphere-cloud-veil" />
    </div>
  );
}
