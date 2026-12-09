import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SCULPTURE_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uShock;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  float silkWave(vec3 p, float t) {
    return sin(p.x * 1.8 + t * 0.85) * cos(p.y * 1.6 - t * 0.7)
      + 0.45 * sin(p.z * 2.4 + p.x * 1.2 + t * 1.1);
  }

  void main() {
    vec3 pos = position;
    float wave = silkWave(pos, uTime);
    float disp = wave * 0.05 + sin(length(pos) * 9.0 - uTime * 14.0) * uShock * 0.1;
    vec3 displaced = pos + normal * disp;

    vNormal = normalize(normalMatrix * normal);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SCULPTURE_FRAGMENT_SHADER = `
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uShock;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = max(dot(N, V), 0.0);

    float fresnelSoft = pow(1.0 - ndotv, 2.2);
    float fresnelSharp = pow(1.0 - ndotv, 4.6);

    vec3 L_key = normalize(vec3(5.0, 7.0, 6.0));
    vec3 L_fill = normalize(vec3(-6.0, -2.0, 4.0));
    vec3 H_key = normalize(L_key + V);
    vec3 H_fill = normalize(L_fill + V);

    float diffKey = max(dot(N, L_key), 0.0);
    float specKey = pow(max(dot(N, H_key), 0.0), 64.0);
    float specFill = pow(max(dot(N, H_fill), 0.0), 28.0);

    vec3 obsidian = vec3(0.025, 0.032, 0.052);
    vec3 champagne = vec3(0.95, 0.84, 0.62);
    vec3 platinum = vec3(0.76, 0.84, 0.98);

    vec3 color = obsidian;
    color += vec3(0.08, 0.10, 0.16) * diffKey;
    color += mix(vec3(1.0), champagne, 0.35) * specKey * 1.4;
    color += platinum * specFill * 0.45;
    color += uAccent * fresnelSoft * (0.78 + uShock * 1.1);
    color += mix(vec3(1.0), uAccent, 0.55) * fresnelSharp * (1.45 + uShock * 1.2);

    gl_FragColor = vec4(color, 0.96);
  }
`;

const FLOOR_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.25 + uTime * 0.4) * cos(pos.y * 0.2 - uTime * 0.3 + uScroll * 8.0);
    pos.z += wave * 0.32;
    vElev = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLOOR_FRAGMENT_SHADER = `
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    vec2 scaled = vec2(vUv.x * 30.0, vUv.y * 74.0);
    vec2 grid = abs(fract(scaled - 0.5) - 0.5) / fwidth(scaled);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    vec2 cell = abs(fract(scaled) - 0.5);
    float dotNode = smoothstep(0.072, 0.016, length(cell));

    float edgeX = smoothstep(0.5, 0.1, abs(vUv.x - 0.5));
    float edgeY = smoothstep(0.5, 0.04, abs(vUv.y - 0.5));
    float fade = edgeX * edgeY;

    vec3 baseCol = mix(vec3(0.36, 0.48, 0.68), uAccent, 0.68);
    float alpha = (line * 0.14 + dotNode * 0.34) * fade * (0.74 + vElev * 0.24);

    gl_FragColor = vec4(baseCol, alpha);
  }
`;

function createBokehTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.18)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export default function Scene3D({ accentHex = '#00F0FF', scrollRef, active = true }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04050a, 0.03);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      160
    );
    camera.position.set(0, 0.4, isMobile ? 11.2 : 9.4);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const cyan = new THREE.Color(accentHex);
    const gold = new THREE.Color('#E8CFA0');
    const emerald = new THREE.Color('#22C55E');
    const amber = new THREE.Color('#DFA15E');
    const white = new THREE.Color('#FFFFFF');

    const disposables = [];
    const track = (x) => {
      disposables.push(x);
      return x;
    };

    // Scene lighting for crisp metallic & glass 3D shapes
    const ambientLight = new THREE.AmbientLight(0x88b4e6, 0.65);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(8, 14, 12);
    const cyanPoint1 = new THREE.PointLight(0x00f0ff, 2.8, 32);
    cyanPoint1.position.set(0, 3.5, -24);
    const cyanPoint2 = new THREE.PointLight(0x00f0ff, 2.4, 34);
    cyanPoint2.position.set(0, 4.0, -52);
    const goldPoint = new THREE.PointLight(0xe8cfa0, 2.2, 30);
    goldPoint.position.set(-4, 4.5, -78);
    scene.add(ambientLight, keyLight, cyanPoint1, cyanPoint2, goldPoint);

    // Shared materials
    const matObsidianBody = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b101b,
        metalness: 0.78,
        roughness: 0.22,
      })
    );
    const matDarkGlass = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x07101f,
        metalness: 0.25,
        roughness: 0.14,
        transparent: true,
        opacity: 0.72,
      })
    );
    const matCyanGlow = track(
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    const matCyanSoft = track(
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
      })
    );
    const matGoldGlow = track(
      new THREE.MeshBasicMaterial({
        color: gold,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      })
    );
    const matGoldSoft = track(
      new THREE.MeshBasicMaterial({
        color: gold,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
      })
    );
    const matEmeraldGlow = track(
      new THREE.MeshBasicMaterial({
        color: emerald,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
      })
    );
    const matCyanLine = track(
      new THREE.LineBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      })
    );
    const matGoldLine = track(
      new THREE.LineBasicMaterial({
        color: gold,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
      })
    );
    const matWhiteGlow = track(
      new THREE.MeshBasicMaterial({
        color: white,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
      })
    );

    const sculptureUniforms = {
      uTime: { value: 0 },
      uShock: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: cyan.clone() },
    };
    const sculptureMat = track(
      new THREE.ShaderMaterial({
        vertexShader: SCULPTURE_VERTEX_SHADER,
        fragmentShader: SCULPTURE_FRAGMENT_SHADER,
        uniforms: sculptureUniforms,
        transparent: true,
      })
    );

    const ringSegs = isMobile ? 64 : 112;

    // =========================================================================
    // WORLD 1 (z = 0): HERO CHAMBER — OBSDIAN STUDIO RING & HOROLOGY SCULPTURE
    // =========================================================================
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.25, -0.8);
    scene.add(heroGroup);

    const heroKnotGeo = track(
      new THREE.TorusKnotGeometry(1.22, 0.28, isMobile ? 96 : 168, isMobile ? 16 : 28, 2, 3)
    );
    const heroKnot = new THREE.Mesh(heroKnotGeo, sculptureMat);
    heroGroup.add(heroKnot);

    const heroRing1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.65, 0.014, 10, ringSegs)),
      matCyanSoft
    );
    const heroRing2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.25, 0.01, 10, ringSegs)),
      matGoldSoft
    );
    const heroRing3 = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.85, 0.015, 10, ringSegs, Math.PI * 1.2)),
      matWhiteGlow
    );
    heroRing1.rotation.set(Math.PI * 0.38, Math.PI * 0.14, 0);
    heroRing2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
    heroRing3.rotation.set(Math.PI * 0.15, -Math.PI * 0.24, 0);
    heroGroup.add(heroRing1, heroRing2, heroRing3);

    // =========================================================================
    // WORLD 2 (z = -25): 3D SALES ENGINE STAGE — 4 SCULPTED OBJECTS + ENERGY ORB
    // =========================================================================
    const salesGroup = new THREE.Group();
    salesGroup.position.set(0, -0.65, -25.0);
    scene.add(salesGroup);

    // Glowing obsidian hexagonal command pedestal
    const pedGeo = track(new THREE.CylinderGeometry(6.1, 6.5, 0.36, 6));
    const pedMesh = new THREE.Mesh(pedGeo, matObsidianBody);
    pedMesh.position.y = -1.25;
    salesGroup.add(pedMesh);

    const pedEdgeGeo = track(new THREE.EdgesGeometry(pedGeo));
    const pedEdges = new THREE.LineSegments(pedEdgeGeo, matCyanLine);
    pedEdges.position.copy(pedMesh.position);
    salesGroup.add(pedEdges);

    const pedHalo1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(6.85, 0.02, 10, ringSegs)),
      matCyanSoft
    );
    pedHalo1.rotation.x = Math.PI * 0.5;
    pedHalo1.position.y = -1.15;
    const pedHalo2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(7.55, 0.012, 10, ringSegs)),
      matGoldSoft
    );
    pedHalo2.rotation.x = Math.PI * 0.5;
    pedHalo2.position.y = -1.25;
    salesGroup.add(pedHalo1, pedHalo2);

    // 4 Station Coordinates (Arc facing the viewer cleanly: Right-to-Left or Left-to-Right balanced)
    const stationAnchors = [
      new THREE.Vector3(-4.05, 0.25, 0.85), // 01: Brand Crystal Diamond
      new THREE.Vector3(-1.35, 0.35, -0.65), // 02: Interactive 3D Laptop
      new THREE.Vector3(1.35, 0.35, -0.65),  // 03: Vertical Reels Screen + 3D Play
      new THREE.Vector3(4.05, 0.25, 0.85),   // 04: 24/7 AI Core Orb + Signal Rings
    ];

    const salesStations = [];
    const padRingGeo = track(new THREE.TorusGeometry(1.05, 0.026, 10, 48));
    const padDiskGeo = track(new THREE.CylinderGeometry(0.98, 1.08, 0.14, 24));

    // --- SHAPE 1: Luxury Faceted 3D Brand Crystal Diamond ---
    const s0Wrap = new THREE.Group();
    s0Wrap.position.copy(stationAnchors[0]);
    const diamondGeo = track(new THREE.OctahedronGeometry(0.88, 0));
    const diamondMesh = new THREE.Mesh(diamondGeo, sculptureMat);
    diamondMesh.scale.set(0.92, 1.24, 0.92);
    const diamondEdges = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(diamondGeo)),
      matGoldLine
    );
    diamondEdges.scale.copy(diamondMesh.scale);
    const diamondHalo = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.22, 0.018, 10, 48)),
      matGoldGlow
    );
    diamondHalo.rotation.set(Math.PI * 0.36, 0.2, 0);
    const s0Object = new THREE.Group();
    s0Object.add(diamondMesh, diamondEdges, diamondHalo);
    s0Object.position.y = 0.72;
    s0Wrap.add(s0Object);

    // --- SHAPE 2: Open 3D Studio Laptop (Interactive Website) ---
    const s1Wrap = new THREE.Group();
    s1Wrap.position.copy(stationAnchors[1]);
    const s1Object = new THREE.Group();
    s1Object.position.y = 0.56;
    const laptopBaseGeo = track(new THREE.BoxGeometry(1.62, 0.09, 1.08));
    const laptopBase = new THREE.Mesh(laptopBaseGeo, matObsidianBody);
    const laptopBaseEdge = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(laptopBaseGeo)),
      matCyanLine
    );
    const kbGlow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.26, 0.56)),
      matCyanSoft
    );
    kbGlow.rotation.x = -Math.PI * 0.5;
    kbGlow.position.set(0, 0.052, 0.04);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.04, -0.52);
    lidPivot.rotation.x = -0.22;
    const lidGeo = track(new THREE.BoxGeometry(1.62, 1.04, 0.06));
    const lidMesh = new THREE.Mesh(lidGeo, matObsidianBody);
    lidMesh.position.set(0, 0.52, 0);
    const lidEdge = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(lidGeo)),
      matCyanLine
    );
    lidEdge.position.copy(lidMesh.position);
    const screenPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.46, 0.88)),
      matCyanGlow
    );
    screenPlane.position.set(0, 0.52, 0.036);
    // UI wireframe accent bars floating slightly off screen
    const uiBar1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.95, 0.14, 0.02)),
      matWhiteGlow
    );
    uiBar1.position.set(0, 0.7, 0.07);
    const uiBar2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 0.34, 0.02)),
      matGoldGlow
    );
    uiBar2.position.set(-0.3, 0.36, 0.08);
    const uiBar3 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 0.34, 0.02)),
      matCyanSoft
    );
    uiBar3.position.set(0.32, 0.36, 0.08);

    lidPivot.add(lidMesh, lidEdge, screenPlane, uiBar1, uiBar2, uiBar3);
    s1Object.add(laptopBase, laptopBaseEdge, kbGlow, lidPivot);
    s1Wrap.add(s1Object);

    // --- SHAPE 3: Vertical 9:16 Reels Screen + Floating 3D Play Prism ---
    const s2Wrap = new THREE.Group();
    s2Wrap.position.copy(stationAnchors[2]);
    const s2Object = new THREE.Group();
    s2Object.position.y = 0.72;
    const reelFrameGeo = track(new THREE.BoxGeometry(0.92, 1.54, 0.09));
    const reelFrame = new THREE.Mesh(reelFrameGeo, matObsidianBody);
    const reelEdges = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(reelFrameGeo)),
      matGoldLine
    );
    const reelScreen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.78, 1.38)),
      matDarkGlass
    );
    reelScreen.position.z = 0.052;
    // 3D Floating Play Triangle Prism in front of screen
    const playShape = new THREE.Shape();
    playShape.moveTo(-0.22, -0.26);
    playShape.lineTo(0.3, 0);
    playShape.lineTo(-0.22, 0.26);
    playShape.closePath();
    const playGeo = track(
      new THREE.ExtrudeGeometry(playShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    );
    playGeo.center();
    const playMesh = new THREE.Mesh(playGeo, matCyanGlow);
    playMesh.position.set(0.02, 0.04, 0.24);
    // Flanking studio light tubes
    const tubeGeo = track(new THREE.BoxGeometry(0.055, 1.24, 0.055));
    const tubeL = new THREE.Mesh(tubeGeo, matCyanGlow);
    tubeL.position.set(-0.68, 0, -0.08);
    const tubeR = new THREE.Mesh(tubeGeo, matGoldGlow);
    tubeR.position.set(0.68, 0, -0.08);

    s2Object.add(reelFrame, reelEdges, reelScreen, playMesh, tubeL, tubeR);
    s2Wrap.add(s2Object);

    // --- SHAPE 4: 24/7 AI Sales Core Orb + Gyro Signal Rings + WhatsApp Beacon ---
    const s3Wrap = new THREE.Group();
    s3Wrap.position.copy(stationAnchors[3]);
    const s3Object = new THREE.Group();
    s3Object.position.y = 0.74;
    const aiOrbGeo = track(new THREE.IcosahedronGeometry(0.62, 1));
    const aiOrbMat = track(
      new THREE.MeshBasicMaterial({
        color: cyan.clone(),
        wireframe: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    const aiOrbInner = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.42, 24, 24)),
      sculptureMat
    );
    const aiOrbCage = new THREE.Mesh(aiOrbGeo, aiOrbMat);
    const aiGyro1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.95, 0.018, 10, 48)),
      matCyanGlow
    );
    const aiGyro2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.12, 0.015, 10, 48)),
      matEmeraldGlow
    );
    aiGyro1.rotation.x = Math.PI * 0.42;
    aiGyro2.rotation.y = Math.PI * 0.35;
    s3Object.add(aiOrbInner, aiOrbCage, aiGyro1, aiGyro2);
    s3Wrap.add(s3Object);

    // Add glowing base pads to all 4 stations
    const wraps = [s0Wrap, s1Wrap, s2Wrap, s3Wrap];
    const objs = [s0Object, s1Object, s2Object, s3Object];
    wraps.forEach((w, idx) => {
      const padDisk = new THREE.Mesh(padDiskGeo, matObsidianBody);
      padDisk.position.y = -1.06;
      const padRingMat = track(
        new THREE.MeshBasicMaterial({
          color: idx === 3 ? emerald.clone() : cyan.clone(),
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
        })
      );
      const padRing = new THREE.Mesh(padRingGeo, padRingMat);
      padRing.rotation.x = Math.PI * 0.5;
      padRing.position.y = -0.98;
      w.add(padDisk, padRing);
      salesGroup.add(w);
      salesStations.push({
        wrap: w,
        obj: objs[idx],
        baseObjY: objs[idx].position.y,
        ringMat: padRingMat,
        anchor: stationAnchors[idx],
      });
    });

    // Curved 3D Energy Conduit Curve linking all 4 sculpted stations
    const conduitPoints = [
      new THREE.Vector3(-4.05, -0.82, 0.85),
      new THREE.Vector3(-2.7, -0.68, -0.1),
      new THREE.Vector3(-1.35, -0.82, -0.65),
      new THREE.Vector3(0.0, -0.68, -0.85),
      new THREE.Vector3(1.35, -0.82, -0.65),
      new THREE.Vector3(2.7, -0.68, -0.1),
      new THREE.Vector3(4.05, -0.82, 0.85),
    ];
    const conduitCurve = new THREE.CatmullRomCurve3(conduitPoints);
    const conduitTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(conduitCurve, 72, 0.045, 8, false)),
      matCyanSoft
    );
    salesGroup.add(conduitTube);

    // Travelling Glowing 3D Energy Packet Orb running along the tube!
    const energyOrb = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.22, 16, 16)),
      matCyanGlow
    );
    const energyHalo = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.42, 16, 16)),
      matCyanSoft
    );
    const energyPacket = new THREE.Group();
    energyPacket.add(energyOrb, energyHalo);
    salesGroup.add(energyPacket);

    // =========================================================================
    // WORLD 3 (z = -52): 4 MONUMENTAL INTERACTIVE 3D STUDIO PORTAL DOORS
    // =========================================================================
    const portalsGroup = new THREE.Group();
    portalsGroup.position.set(0, -0.25, -52.5);
    scene.add(portalsGroup);

    const doorConfigs = [
      { id: 'websites', x: -4.95, z: 1.35, rotY: 0.24, color: cyan },
      { id: 'qr', x: -1.65, z: -0.2, rotY: 0.08, color: amber },
      { id: 'motion', x: 1.65, z: -0.2, rotY: -0.08, color: gold },
      { id: 'podcast', x: 4.95, z: 1.35, rotY: -0.24, color: emerald },
    ];

    const doorMeshes = [];
    const pillarGeo = track(new THREE.BoxGeometry(0.18, 4.1, 0.24));
    const lintelGeo = track(new THREE.BoxGeometry(2.55, 0.2, 0.26));
    const thresholdGeo = track(new THREE.BoxGeometry(2.65, 0.14, 0.65));
    const portalGlassGeo = track(new THREE.PlaneGeometry(2.18, 3.88));

    doorConfigs.forEach((cfg, idx) => {
      const dGroup = new THREE.Group();
      dGroup.position.set(cfg.x, 0.35, cfg.z);
      dGroup.rotation.y = cfg.rotY;

      const glowMat = track(
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
        })
      );
      const portalSheenMat = track(
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
      );
      const lineMat = track(
        new THREE.LineBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
        })
      );

      // Doorway Left Pillar, Right Pillar, Top Lintel, Floor Threshold
      const leftP = new THREE.Mesh(pillarGeo, matObsidianBody);
      leftP.position.set(-1.18, 0, 0);
      const rightP = new THREE.Mesh(pillarGeo, matObsidianBody);
      rightP.position.set(1.18, 0, 0);
      const topL = new THREE.Mesh(lintelGeo, matObsidianBody);
      topL.position.set(0, 2.08, 0);
      const bottomT = new THREE.Mesh(thresholdGeo, matObsidianBody);
      bottomT.position.set(0, -2.05, 0.12);

      // Glowing Neon Inner Frame Outline
      const innerRimGeo = track(new THREE.BoxGeometry(2.26, 3.96, 0.08));
      const innerRim = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(innerRimGeo)),
        lineMat
      );
      const innerSheen = new THREE.Mesh(portalGlassGeo, portalSheenMat);
      innerSheen.position.z = -0.06;

      // Unique Floating 3D Hologram Emblem Inside Each Door
      const emblem = new THREE.Group();
      emblem.position.set(0, 0.15, 0.25);

      if (idx === 0) {
        // Door 1: Websites -> Layered Floating 3D Browser Windows
        const paneGeo = track(new THREE.BoxGeometry(1.15, 0.78, 0.04));
        const pane1 = new THREE.LineSegments(track(new THREE.EdgesGeometry(paneGeo)), lineMat);
        const pane2 = new THREE.LineSegments(track(new THREE.EdgesGeometry(paneGeo)), lineMat);
        pane2.position.set(0.18, -0.18, 0.22);
        pane2.scale.setScalar(0.75);
        emblem.add(pane1, pane2);
      } else if (idx === 1) {
        // Door 2: QR Menus -> Floating 3D QR Cube Matrix
        const qBox = track(new THREE.BoxGeometry(0.24, 0.24, 0.24));
        const coords = [
          [-0.36, 0.36], [0, 0.36], [0.36, 0.36],
          [-0.36, 0], [0.36, 0],
          [-0.36, -0.36], [0, -0.36], [0.36, -0.36],
        ];
        coords.forEach(([qx, qy]) => {
          const cube = new THREE.Mesh(qBox, glowMat);
          cube.position.set(qx, qy, 0);
          emblem.add(cube);
        });
      } else if (idx === 2) {
        // Door 3: Motion Commercials -> Rotating Kinetic Play Prism + Ring
        const pPrism = new THREE.Mesh(playGeo, glowMat);
        pPrism.scale.setScalar(1.55);
        const pRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.72, 0.022, 10, 48)),
          glowMat
        );
        emblem.add(pPrism, pRing);
      } else {
        // Door 4: Video & Podcast -> Oscillating 3D Audio/Video Waveform Bars
        const barGeo = track(new THREE.BoxGeometry(0.13, 0.9, 0.13));
        const heights = [0.45, 0.95, 1.35, 0.85, 0.5];
        heights.forEach((h, bi) => {
          const b = new THREE.Mesh(barGeo, glowMat);
          b.scale.y = h;
          b.position.set((bi - 2) * 0.26, 0, 0);
          emblem.add(b);
        });
      }

      dGroup.add(leftP, rightP, topL, bottomT, innerRim, innerSheen, emblem);
      portalsGroup.add(dGroup);

      doorMeshes.push({
        id: cfg.id,
        group: dGroup,
        emblem,
        glowMat,
        sheenMat: portalSheenMat,
        baseZ: cfg.z,
        x: cfg.x,
      });
    });

    // =========================================================================
    // WORLD 4 (z = -78): FINALE CHAMBER — FLOATING SPOTLIGHT HALOS BEHIND IPHONE
    // =========================================================================
    const finaleGroup = new THREE.Group();
    finaleGroup.position.set(0, 0.3, -78.5);
    scene.add(finaleGroup);

    const fOuter = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.6, 0.03, 12, ringSegs)),
      matCyanSoft
    );
    const fMid = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.85, 0.018, 10, ringSegs)),
      matGoldSoft
    );
    const fArc = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.2, 0.015, 10, ringSegs, Math.PI * 1.45)),
      matWhiteGlow
    );
    finaleGroup.add(fOuter, fMid, fArc);

    // =========================================================================
    // CONTINUOUS ARCHITECTURAL WAVE FLOOR & FULL-CORRIDOR BOKEH STARFIELD
    // =========================================================================
    const floorGeo = track(
      new THREE.PlaneGeometry(54, 118, isMobile ? 24 : 44, isMobile ? 48 : 88)
    );
    const floorUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: cyan.clone() },
    };
    const floorMat = track(
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERTEX_SHADER,
        fragmentShader: FLOOR_FRAGMENT_SHADER,
        uniforms: floorUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI * 0.5;
    floorMesh.position.set(0, -3.65, -40);
    scene.add(floorMesh);

    const bokehTex = track(createBokehTexture());
    const pCount = isMobile ? 550 : 1300;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pearl = new THREE.Color('#eef2ff');

    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 32;
      pPos[i * 3 + 1] = (Math.random() - 0.4) * 16;
      pPos[i * 3 + 2] = 14 - Math.random() * 108;

      const c = i % 5 === 0 ? cyan : i % 3 === 0 ? gold : pearl;
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }

    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const dustMat = track(
      new THREE.PointsMaterial({
        size: isMobile ? 0.14 : 0.17,
        map: bokehTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // =========================================================================
    // 4-CHAPTER CINEMATIC SPLINE CAMERA RAIL + INTERACTIVE FOCUS TARGETS
    // =========================================================================
    const zPad = isMobile ? 2.6 : 0;
    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.45, 9.4 + zPad),        // Chapter 1: Hero Chamber
      new THREE.Vector3(0.0, 4.15, -13.2 + zPad),      // Chapter 2: Elevated Sales Stage
      new THREE.Vector3(0.0, 0.55, -39.4 + zPad),      // Chapter 3: Facing 4 3D Portal Doors
      new THREE.Vector3(0.0, 0.85, -66.8 + zPad),      // Chapter 4: Floating iPhone Finale
    ]);

    const lookAtPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.15, -0.8),              // Chapter 1 Look
      new THREE.Vector3(0.0, -0.45, -25.0),            // Chapter 2 Look (Centered on 4 shapes)
      new THREE.Vector3(0.0, 0.25, -52.5),             // Chapter 3 Look (Centered on 4 Doors)
      new THREE.Vector3(0.0, 0.2, -78.5),              // Chapter 4 Look (Finale Halo)
    ]);

    const camPosVec = new THREE.Vector3();
    const lookAtVec = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3(0, 0.15, -0.8);
    const orbPointVec = new THREE.Vector3();

    // Interactive state driven by UI events
    const state = {
      salesStep: 0,
      salesCompleted: false,
      orbT: 0,
      targetOrbT: 0,
      hoveredDoor: null,
      openedDoor: null,
      shock: 0,
    };

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let smoothSp = 0;

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onSalesStage = (e) => {
      const detail = e.detail || {};
      const step = Math.max(0, Math.min(3, detail.step ?? 0));
      state.salesStep = step;
      state.salesCompleted = Boolean(detail.completed);
      state.targetOrbT = step / 3;
      state.shock = 1.0;
    };

    const onDoorHover = (e) => {
      state.hoveredDoor = e.detail?.id ?? null;
    };

    const onDoorOpen = (e) => {
      state.openedDoor = e.detail?.id ?? null;
      if (state.openedDoor) state.shock = 0.85;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('amir:sales-stage', onSalesStage);
    window.addEventListener('amir:door-hover', onDoorHover);
    window.addEventListener('amir:door-open', onDoorOpen);
    window.addEventListener('resize', onResize);

    if (reducedMotion) {
      renderer.render(scene, camera);
    }

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!activeRef.current || document.hidden) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      state.shock = Math.max(0, state.shock - dt * 1.4);

      const targetSp = Math.max(0, Math.min(1, scrollRef?.current ?? 0));
      smoothSp += (targetSp - smoothSp) * 0.075;

      sculptureUniforms.uTime.value = t;
      sculptureUniforms.uShock.value = state.shock;
      sculptureUniforms.uMouse.value.set(mouse.x, mouse.y);
      floorUniforms.uTime.value = t;
      floorUniforms.uScroll.value = smoothSp;

      // World 1 Animation
      heroKnot.rotation.y = t * 0.22 + mouse.x * 0.35;
      heroKnot.rotation.x = t * 0.14 + mouse.y * 0.25;
      heroRing1.rotation.z = t * 0.2;
      heroRing2.rotation.z = -t * 0.14;
      heroRing3.rotation.z = t * 0.3;

      // World 2 Animation (4 Sculpted Shapes + Travelling 3D Energy Packet)
      pedHalo1.rotation.z = t * 0.16;
      pedHalo2.rotation.z = -t * 0.1;

      state.orbT += (state.targetOrbT - state.orbT) * 0.09;
      conduitCurve.getPointAt(Math.max(0, Math.min(1, state.orbT)), orbPointVec);
      energyPacket.position.copy(orbPointVec);
      const pulseScale = 1 + Math.sin(t * 7.5) * 0.18 + state.shock * 0.35;
      energyPacket.scale.setScalar(pulseScale);

      // Individual sculpted shape motions
      diamondMesh.rotation.y = t * 0.7;
      diamondEdges.rotation.y = t * 0.7;
      diamondHalo.rotation.z = t * 0.6;
      s1Object.rotation.y = Math.sin(t * 0.75) * 0.22;
      playMesh.rotation.y = Math.sin(t * 1.4) * 0.32;
      playMesh.position.z = 0.24 + Math.sin(t * 2.4) * 0.05;
      aiOrbCage.rotation.y = t * 0.55;
      aiOrbCage.rotation.x = t * 0.32;
      aiGyro1.rotation.z = t * 0.9;
      aiGyro2.rotation.z = -t * 0.75;
      aiOrbMat.color.lerp(state.salesCompleted ? emerald : cyan, 0.08);

      salesStations.forEach((st, idx) => {
        const isCurrent = idx === state.salesStep;
        const isLit = idx <= state.salesStep;
        const targetY = st.baseObjY + (isCurrent ? 0.52 : 0) + Math.sin(t * 1.6 + idx) * 0.09;
        const targetScale = isCurrent ? 1.15 : 0.96;
        st.obj.position.y += (targetY - st.obj.position.y) * 0.09;
        const curS = st.obj.scale.x;
        st.obj.scale.setScalar(curS + (targetScale - curS) * 0.09);
        st.ringMat.opacity += ((isCurrent ? 0.95 : isLit ? 0.58 : 0.22) - st.ringMat.opacity) * 0.1;
      });

      // World 3 Animation (4 Interactive 3D Doors)
      let doorCameraBiasX = 0;
      let doorZoomZ = 0;
      doorMeshes.forEach((dm, idx) => {
        const isHover = state.hoveredDoor === dm.id;
        const isOpen = state.openedDoor === dm.id;
        const targetZ = dm.baseZ + (isOpen ? 1.8 : isHover ? 0.75 : 0);
        dm.group.position.z += (targetZ - dm.group.position.z) * 0.1;
        dm.emblem.rotation.y = t * (isHover || isOpen ? 1.4 : 0.45) + idx;
        dm.emblem.position.y = 0.15 + Math.sin(t * 1.9 + idx) * 0.12;
        dm.sheenMat.opacity += ((isHover || isOpen ? 0.32 : 0.1) - dm.sheenMat.opacity) * 0.1;
        dm.glowMat.opacity += ((isHover || isOpen ? 1.0 : 0.62) - dm.glowMat.opacity) * 0.1;
        if (isOpen) {
          doorCameraBiasX = dm.x * 0.55;
          doorZoomZ = -4.2;
        } else if (isHover) {
          doorCameraBiasX = dm.x * 0.24;
          doorZoomZ = -1.2;
        }
      });

      // World 4 Animation (Finale Halos)
      fOuter.rotation.z = t * 0.15;
      fMid.rotation.z = -t * 0.22;
      fArc.rotation.z = t * 0.36;

      dustField.rotation.z = t * 0.006;

      // Camera Spline Flight + Station Focus Bias
      cameraPath.getPointAt(smoothSp, camPosVec);
      lookAtPath.getPointAt(smoothSp, lookAtVec);

      // Subtle camera focus lean in Chapter 2 (Sales Stage) & Chapter 3 (Doors)
      let extraX = mouse.x * (isMobile ? 0.2 : 0.65);
      let extraY = mouse.y * (isMobile ? 0.14 : 0.42);
      let extraZ = 0;

      if (smoothSp > 0.18 && smoothSp < 0.5) {
        const activeAnchor = stationAnchors[state.salesStep];
        extraX += activeAnchor.x * 0.22;
      } else if (smoothSp >= 0.5 && smoothSp < 0.85) {
        extraX += doorCameraBiasX;
        extraZ += doorZoomZ;
      }

      camera.position.x += (camPosVec.x + extraX - camera.position.x) * 0.075;
      camera.position.y += (camPosVec.y + extraY - camera.position.y) * 0.075;
      camera.position.z += (camPosVec.z + extraZ - camera.position.z) * 0.075;

      smoothLookAt.lerp(lookAtVec, 0.085);
      camera.lookAt(smoothLookAt);

      renderer.render(scene, camera);
    };

    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('amir:sales-stage', onSalesStage);
      window.removeEventListener('amir:door-hover', onDoorHover);
      window.removeEventListener('amir:door-open', onDoorOpen);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="scene-3d-canvas" aria-hidden="true" />;
}
