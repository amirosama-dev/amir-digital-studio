import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SCULPTURE_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uShock;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vWave;

  float silkWave(vec3 p, float t) {
    float w = sin(p.x * 1.8 + t * 0.85) * cos(p.y * 1.6 - t * 0.7);
    w += 0.45 * sin(p.z * 2.4 + p.x * 1.2 + t * 1.1);
    return w;
  }

  void main() {
    vec3 pos = position;
    float wave = silkWave(pos, uTime);
    float breathe = sin(uTime * 0.65 + length(pos) * 1.2) * 0.045;
    float mousePull = smoothstep(2.6, 0.0, length(pos.xy - uMouse * 1.8)) * 0.14;
    float shockRipple = sin(length(pos) * 10.0 - uTime * 16.0) * uShock * 0.14;

    float disp = wave * 0.065 + breathe + mousePull + shockRipple;
    vec3 displaced = pos + normal * disp;

    float eps = 0.05;
    float dx = silkWave(pos + vec3(eps, 0.0, 0.0), uTime) - wave;
    float dy = silkWave(pos + vec3(0.0, eps, 0.0), uTime) - wave;
    float dz = silkWave(pos + vec3(0.0, 0.0, eps), uTime) - wave;
    vec3 smoothNormal = normalize(normal - vec3(dx, dy, dz) * 0.9);

    vWave = disp;
    vLocalPos = pos;
    vNormal = normalize(normalMatrix * smoothNormal);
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
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = max(dot(N, V), 0.0);

    float fresnelSoft = pow(1.0 - ndotv, 2.2);
    float fresnelSharp = pow(1.0 - ndotv, 4.8);

    vec3 L_key = normalize(vec3(5.0, 6.0, 5.5));
    vec3 L_fill = normalize(vec3(-6.0, -2.5, 4.0));
    vec3 L_rim = normalize(vec3(0.5, -5.0, -4.5));

    vec3 H_key = normalize(L_key + V);
    vec3 H_fill = normalize(L_fill + V);

    float diffKey = max(dot(N, L_key), 0.0);
    float specKey = pow(max(dot(N, H_key), 0.0), 72.0);
    float specFill = pow(max(dot(N, H_fill), 0.0), 36.0);
    float rimLight = max(dot(N, L_rim), 0.0);

    vec3 R = reflect(-V, N);
    float studioStrip = smoothstep(0.45, 0.92, sin(R.y * 5.2 + R.x * 2.4 + uTime * 0.35) * 0.5 + 0.5);
    float fineBand = smoothstep(0.72, 0.98, cos(R.x * 9.0 - R.z * 4.0) * 0.5 + 0.5);

    vec3 obsidian = vec3(0.025, 0.028, 0.042);
    vec3 champagne = vec3(0.95, 0.84, 0.62);
    vec3 platinum = vec3(0.76, 0.82, 0.96);

    vec3 color = obsidian;
    color += vec3(0.07, 0.08, 0.12) * diffKey;
    color += mix(platinum, uAccent, 0.45) * studioStrip * 0.22;
    color += mix(champagne, uAccent, 0.6) * fineBand * 0.16;

    color += mix(vec3(1.0), champagne, 0.35) * specKey * 1.45;
    color += platinum * specFill * 0.55;

    color += uAccent * fresnelSoft * (0.72 + uShock * 1.1);
    color += mix(vec3(1.0), uAccent, 0.55) * fresnelSharp * (1.35 + uShock * 1.3);
    color += uAccent * rimLight * 0.18;

    gl_FragColor = vec4(color, 0.97);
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
    float wave = sin(pos.x * 0.28 + uTime * 0.42) * cos(pos.y * 0.22 - uTime * 0.32 + uScroll * 6.0);
    pos.z += wave * 0.42;
    vElev = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLOOR_FRAGMENT_SHADER = `
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    vec2 scaled = vec2(vUv.x * 28.0, vUv.y * 56.0);
    vec2 grid = abs(fract(scaled - 0.5) - 0.5) / fwidth(scaled);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    vec2 cell = abs(fract(scaled) - 0.5);
    float dotNode = smoothstep(0.075, 0.018, length(cell));

    float edgeX = smoothstep(0.5, 0.12, abs(vUv.x - 0.5));
    float edgeY = smoothstep(0.5, 0.06, abs(vUv.y - 0.5));
    float fade = edgeX * edgeY;

    vec3 baseCol = mix(vec3(0.42, 0.5, 0.68), uAccent, 0.65);
    float alpha = (line * 0.14 + dotNode * 0.34) * fade * (0.72 + vElev * 0.26);

    gl_FragColor = vec4(baseCol, alpha);
  }
`;

function createSoftBokehTexture() {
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
  const accentTargetRef = useRef(new THREE.Color(accentHex));
  const activeRef = useRef(active);

  useEffect(() => {
    accentTargetRef.current = new THREE.Color(accentHex);
  }, [accentHex]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040508, 0.036);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    camera.position.set(0, 0.35, isMobile ? 10.4 : 8.8);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const activeColor = new THREE.Color(accentHex);
    const champagneColor = new THREE.Color('#E8CFA0');
    const whiteColor = new THREE.Color('#ffffff');

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // Shared basic additive materials
    const matCyanWire = track(
      new THREE.MeshBasicMaterial({
        color: activeColor.clone(),
        wireframe: true,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
      })
    );
    const matCyanLine = track(
      new THREE.LineBasicMaterial({
        color: activeColor.clone(),
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
      })
    );
    const matGoldLine = track(
      new THREE.LineBasicMaterial({
        color: champagneColor,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
      })
    );
    const matDarkGlass = track(
      new THREE.MeshBasicMaterial({
        color: 0x060b14,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
      })
    );
    const matCyanSolidGlow = track(
      new THREE.MeshBasicMaterial({
        color: activeColor.clone(),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      })
    );
    const matGoldSolidGlow = track(
      new THREE.MeshBasicMaterial({
        color: champagneColor,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      })
    );
    const matWhiteGlow = track(
      new THREE.MeshBasicMaterial({
        color: whiteColor,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
      })
    );

    // =========================================================================
    // STATION 1 (z = -0.5): HERO — LIQUID-OBSIDIAN SCULPTURE + ASTROLABE CORE
    // =========================================================================
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.2, -0.5);
    scene.add(coreGroup);

    const knotGeo = track(
      new THREE.TorusKnotGeometry(
        1.42,
        0.34,
        isMobile ? 110 : 200,
        isMobile ? 18 : 32,
        2,
        3
      )
    );
    const sculptureUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uShock: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: activeColor.clone() },
    };
    const sculptureMat = track(
      new THREE.ShaderMaterial({
        vertexShader: SCULPTURE_VERTEX_SHADER,
        fragmentShader: SCULPTURE_FRAGMENT_SHADER,
        uniforms: sculptureUniforms,
        transparent: true,
      })
    );
    const sculptureMesh = new THREE.Mesh(knotGeo, sculptureMat);
    coreGroup.add(sculptureMesh);

    const echoGeo = track(
      new THREE.TorusKnotGeometry(1.48, 0.38, isMobile ? 56 : 100, 10, 2, 3)
    );
    const echoMat = track(
      new THREE.MeshBasicMaterial({
        color: activeColor.clone(),
        wireframe: true,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
      })
    );
    const echoMesh = new THREE.Mesh(echoGeo, echoMat);
    coreGroup.add(echoMesh);

    const ringSegs = isMobile ? 72 : 128;
    const ringGeoPrimary = track(new THREE.TorusGeometry(2.72, 0.012, 10, ringSegs));
    const ringGeoGold = track(new THREE.TorusGeometry(3.25, 0.009, 10, ringSegs));
    const ringGeoArc = track(new THREE.TorusGeometry(3.75, 0.015, 10, ringSegs, Math.PI * 1.15));

    const ringMatAccent = track(
      new THREE.MeshBasicMaterial({
        color: activeColor.clone(),
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
      })
    );
    const ringMatGold = track(
      new THREE.MeshBasicMaterial({
        color: champagneColor,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
      })
    );

    const ring1 = new THREE.Mesh(ringGeoPrimary, ringMatAccent);
    const ring2 = new THREE.Mesh(ringGeoGold, ringMatGold);
    const ring3 = new THREE.Mesh(ringGeoArc, matWhiteGlow);
    ring1.rotation.set(Math.PI * 0.38, Math.PI * 0.12, 0);
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.45, 0);
    ring3.rotation.set(Math.PI * 0.16, -Math.PI * 0.22, 0);

    const tickCount = isMobile ? 24 : 44;
    const tickGeo = track(new THREE.BoxGeometry(0.014, 0.09, 0.014));
    const tickRing = new THREE.Group();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, ringMatGold);
      tick.position.set(Math.cos(a) * 3.25, Math.sin(a) * 3.25, 0);
      tick.rotation.z = a + Math.PI / 2;
      if (i % 4 === 0) tick.scale.set(1.4, 1.8, 1);
      tickRing.add(tick);
    }
    tickRing.rotation.copy(ring2.rotation);
    coreGroup.add(ring1, ring2, ring3, tickRing);

    // =========================================================================
    // STATION 2 (z = -16.5): AI SALES ENGINE ARENA — ORBITAL NODES & DATA PILLARS
    // =========================================================================
    const aiGroup = new THREE.Group();
    aiGroup.position.set(1.4, -0.35, -16.5);
    scene.add(aiGroup);

    const aiCoreGeo = track(new THREE.OctahedronGeometry(1.15, 0));
    const aiCoreSolid = new THREE.Mesh(aiCoreGeo, sculptureMat);
    const aiCoreCageGeo = track(new THREE.IcosahedronGeometry(1.58, 1));
    const aiCoreCage = new THREE.Mesh(aiCoreCageGeo, matCyanWire);
    aiGroup.add(aiCoreSolid, aiCoreCage);

    const aiOrbitGeo1 = track(new THREE.TorusGeometry(3.4, 0.016, 10, ringSegs));
    const aiOrbitGeo2 = track(new THREE.TorusGeometry(4.6, 0.011, 10, ringSegs));
    const aiOrbit1 = new THREE.Mesh(aiOrbitGeo1, ringMatAccent);
    const aiOrbit2 = new THREE.Mesh(aiOrbitGeo2, ringMatGold);
    aiOrbit1.rotation.x = Math.PI * 0.48;
    aiOrbit2.rotation.x = Math.PI * 0.48;
    aiGroup.add(aiOrbit1, aiOrbit2);

    // 4 Satellite Sales Nodes orbiting the AI core (Ad -> Store -> AI Bot -> WhatsApp Order)
    const aiSatGroup = new THREE.Group();
    aiGroup.add(aiSatGroup);
    const satGeo = track(new THREE.OctahedronGeometry(0.32, 0));
    const satRingGeo = track(new THREE.TorusGeometry(0.54, 0.012, 8, 32));
    const aiSatellites = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const satWrap = new THREE.Group();
      satWrap.position.set(Math.cos(angle) * 3.4, 0.15, Math.sin(angle) * 3.4);
      const satMesh = new THREE.Mesh(satGeo, i % 2 === 0 ? matCyanSolidGlow : matGoldSolidGlow);
      const satHalo = new THREE.Mesh(satRingGeo, i % 2 === 0 ? ringMatAccent : ringMatGold);
      satHalo.rotation.x = Math.PI * 0.5;
      satWrap.add(satMesh, satHalo);

      // Energy beam connecting node to central core
      const beamGeo = track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(-Math.cos(angle) * 3.4, -0.15, -Math.sin(angle) * 3.4),
        ])
      );
      const beamLine = new THREE.Line(beamGeo, i % 2 === 0 ? matCyanLine : matGoldLine);
      satWrap.add(beamLine);

      aiSatGroup.add(satWrap);
      aiSatellites.push({ wrap: satWrap, mesh: satMesh, halo: satHalo, phase: i * 1.5 });
    }

    // 6 Floating Holographic Data Pillars around perimeter
    const pillarGeo = track(new THREE.BoxGeometry(0.36, 2.2, 0.36));
    const pillarEdgesGeo = track(new THREE.EdgesGeometry(pillarGeo));
    const aiPillars = [];
    const pillarCount = isMobile ? 4 : 6;
    for (let i = 0; i < pillarCount; i++) {
      const a = (i / pillarCount) * Math.PI * 2 + 0.4;
      const pWrap = new THREE.Group();
      pWrap.position.set(Math.cos(a) * 5.2, -1.6 + (i % 2) * 0.55, Math.sin(a) * 4.8);
      const pBody = new THREE.Mesh(pillarGeo, matDarkGlass);
      const pWire = new THREE.LineSegments(pillarEdgesGeo, i % 2 === 0 ? matCyanLine : matGoldLine);
      pWrap.add(pBody, pWire);
      aiGroup.add(pWrap);
      aiPillars.push({ wrap: pWrap, baseY: pWrap.position.y, phase: i * 1.1 });
    }

    // =========================================================================
    // STATION 3 (z = -25 to -38): 3D FLOATING GLASS GALLERY TUNNEL
    // =========================================================================
    const galleryGroup = new THREE.Group();
    scene.add(galleryGroup);

    const frameBoxGeo = track(new THREE.BoxGeometry(2.6, 3.6, 0.08));
    const frameEdgesGeo = track(new THREE.EdgesGeometry(frameBoxGeo));
    const galleryFrames = [];
    const pairCount = isMobile ? 4 : 6;
    for (let i = 0; i < pairCount; i++) {
      const zPos = -24.5 - i * 2.55;
      [-1, 1].forEach((side) => {
        const fWrap = new THREE.Group();
        fWrap.position.set(side * 4.55, (i % 2 === 0 ? 0.35 : -0.25), zPos);
        fWrap.rotation.y = -side * 0.46;

        const glass = new THREE.Mesh(frameBoxGeo, matDarkGlass);
        const border = new THREE.LineSegments(
          frameEdgesGeo,
          (i + (side > 0 ? 1 : 0)) % 2 === 0 ? matCyanLine : matGoldLine
        );
        fWrap.add(glass, border);
        galleryGroup.add(fWrap);
        galleryFrames.push({ wrap: fWrap, baseY: fWrap.position.y, phase: i * 0.8 + side });
      });
    }

    // Overhead luminous gallery guide rails
    [-2.4, 2.4].forEach((rx) => {
      const railGeo = track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(rx, 3.1, -22),
          new THREE.Vector3(rx, 3.1, -40),
        ])
      );
      galleryGroup.add(new THREE.Line(railGeo, matCyanLine));
    });

    // =========================================================================
    // STATION 4 (z = -47): CINEMA MOTION STAGE — ROTATING APERTURE & LIGHT BARS
    // =========================================================================
    const cinemaGroup = new THREE.Group();
    cinemaGroup.position.set(-0.9, 0.5, -47.5);
    scene.add(cinemaGroup);

    const apGeo1 = track(new THREE.TorusGeometry(3.4, 0.025, 10, ringSegs, Math.PI * 1.45));
    const apGeo2 = track(new THREE.TorusGeometry(2.65, 0.02, 10, ringSegs, Math.PI * 1.2));
    const apGeo3 = track(new THREE.TorusGeometry(1.9, 0.018, 10, ringSegs, Math.PI * 1.65));

    const apRing1 = new THREE.Mesh(apGeo1, ringMatAccent);
    const apRing2 = new THREE.Mesh(apGeo2, ringMatGold);
    const apRing3 = new THREE.Mesh(apGeo3, matWhiteGlow);
    cinemaGroup.add(apRing1, apRing2, apRing3);

    // 4 Angled Studio LED Light Tubes
    const lightBarGeo = track(new THREE.BoxGeometry(0.08, 3.8, 0.08));
    const barPositions = [
      [-4.2, 0.6, 1.8, 0.35],
      [4.2, 0.6, 1.8, -0.35],
      [-3.1, 2.5, -1.2, 1.15],
      [3.1, 2.5, -1.2, -1.15],
    ];
    barPositions.forEach(([bx, by, bz, rz], idx) => {
      const bar = new THREE.Mesh(lightBarGeo, idx < 2 ? matCyanSolidGlow : matGoldSolidGlow);
      bar.position.set(bx, by, bz);
      bar.rotation.z = rz;
      cinemaGroup.add(bar);
    });

    // =========================================================================
    // STATION 5 (z = -62): LAUNCH PORTAL HORIZON — MONUMENTAL STARGATE ARCH
    // =========================================================================
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0.3, -62.5);
    scene.add(portalGroup);

    const portalOuterGeo = track(new THREE.TorusGeometry(4.4, 0.032, 12, ringSegs));
    const portalMidGeo = track(new THREE.TorusGeometry(3.75, 0.018, 10, ringSegs));
    const portalInnerGeo = track(new THREE.TorusGeometry(3.15, 0.012, 10, ringSegs, Math.PI * 1.55));

    const portalOuter = new THREE.Mesh(portalOuterGeo, ringMatAccent);
    const portalMid = new THREE.Mesh(portalMidGeo, ringMatGold);
    const portalInner = new THREE.Mesh(portalInnerGeo, matWhiteGlow);
    portalGroup.add(portalOuter, portalMid, portalInner);

    // Portal radiant precision ticks
    const portalTickRing = new THREE.Group();
    const pTickCount = isMobile ? 20 : 36;
    for (let i = 0; i < pTickCount; i++) {
      const a = (i / pTickCount) * Math.PI * 2;
      const tMesh = new THREE.Mesh(tickGeo, i % 3 === 0 ? matCyanSolidGlow : ringMatGold);
      tMesh.position.set(Math.cos(a) * 4.08, Math.sin(a) * 4.08, 0);
      tMesh.rotation.z = a + Math.PI / 2;
      tMesh.scale.set(1.5, 2.2, 1);
      portalTickRing.add(tMesh);
    }
    portalGroup.add(portalTickRing);

    // =========================================================================
    // CONTINUOUS ARCHITECTURAL WAVE FLOOR & FULL-CORRIDOR BOKEH STARFIELD
    // =========================================================================
    const floorGeo = track(
      new THREE.PlaneGeometry(46, 92, isMobile ? 24 : 44, isMobile ? 42 : 76)
    );
    const floorUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: activeColor.clone() },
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
    floorMesh.position.set(0, -4.15, -31);
    scene.add(floorMesh);

    const bokehTexture = track(createSoftBokehTexture());
    const pCount = isMobile ? 520 : 1250;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pearl = new THREE.Color('#eef2ff');

    for (let i = 0; i < pCount; i++) {
      const xSpread = (Math.random() - 0.5) * 26;
      const ySpread = (Math.random() - 0.42) * 14;
      const zSpread = 12 - Math.random() * 88;
      pPos[i * 3] = xSpread;
      pPos[i * 3 + 1] = ySpread;
      pPos[i * 3 + 2] = zSpread;

      const c = i % 5 === 0 ? activeColor : i % 3 === 0 ? champagneColor : pearl;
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
        map: bokehTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // =========================================================================
    // SMOOTH 5-STATION SPLINE CAMERA RAIL + LOOK-AT SPLINE
    // =========================================================================
    const camZOffset = isMobile ? 1.8 : 0;
    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.35, 8.8 + camZOffset),       // Station 1: Hero Core
      new THREE.Vector3(3.6, 1.9, -7.8 + camZOffset),       // Station 2: Bank Right into AI Arena
      new THREE.Vector3(-1.8, 0.55, -20.5 + camZOffset),    // Station 3a: Swoop Left into Gallery
      new THREE.Vector3(0.35, 0.1, -33.2 + camZOffset),     // Station 3b: Glide through Gallery Tunnel
      new THREE.Vector3(2.4, -0.85, -39.2 + camZOffset),    // Station 4: Low angle Cinema Aperture
      new THREE.Vector3(0.0, 1.65, -51.0 + camZOffset),     // Station 5: Elevated Launch Portal
    ]);

    const lookAtPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.1, -0.8),                    // Look at Sculpture
      new THREE.Vector3(1.2, -0.35, -16.5),                 // Look at AI Sales Engine Core
      new THREE.Vector3(0.0, 0.1, -31.5),                   // Look down Gallery Tunnel
      new THREE.Vector3(-0.3, 0.2, -43.0),                  // Look towards Cinema Stage
      new THREE.Vector3(-0.8, 0.45, -47.8),                 // Look through Cinema Aperture
      new THREE.Vector3(0.0, 0.3, -62.5),                   // Look straight into Launch Portal
    ]);

    const camPosVec = new THREE.Vector3();
    const lookAtVec = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3(0, 0.1, -0.8);

    // Interactive Click & Simulator Shockwave Ripples
    const clickRipples = [];
    const rippleGeo = track(new THREE.TorusGeometry(0.45, 0.016, 10, 64));

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let shock = 0;
    let smoothSp = 0;

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const spawnRippleAt = (pos, color = activeColor) => {
      const mat = new THREE.MeshBasicMaterial({
        color: color.clone(),
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.position.copy(pos);
      mesh.lookAt(camera.position);
      scene.add(mesh);
      clickRipples.push({ mesh, life: 0 });
    };

    const onPointerDown = (e) => {
      if (!activeRef.current || reducedMotion) return;
      shock = 1.0;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      const vec = new THREE.Vector3(nx, ny, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const pos = camera.position.clone().add(dir.multiplyScalar(6.5));
      spawnRippleAt(pos, activeColor);
    };

    const onEnginePulse = () => {
      if (!activeRef.current || reducedMotion) return;
      shock = 1.0;
      spawnRippleAt(aiGroup.position.clone(), activeColor);
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('amir:engine-pulse', onEnginePulse);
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

      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;
      shock = Math.max(0, shock - dt * 1.35);

      const targetSp = Math.max(0, Math.min(1, scrollRef?.current ?? 0));
      smoothSp += (targetSp - smoothSp) * 0.065;

      // Sync accent color across materials
      activeColor.lerp(accentTargetRef.current, 0.06);
      sculptureUniforms.uAccent.value.copy(activeColor);
      floorUniforms.uAccent.value.copy(activeColor);
      echoMat.color.copy(activeColor);
      ringMatAccent.color.copy(activeColor);

      sculptureUniforms.uTime.value = t;
      sculptureUniforms.uScroll.value = smoothSp;
      sculptureUniforms.uShock.value = shock;
      sculptureUniforms.uMouse.value.set(mouse.x, mouse.y);

      floorUniforms.uTime.value = t;
      floorUniforms.uScroll.value = smoothSp;

      // Station 1 animation (Hero Sculpture + Horology Rings)
      coreGroup.position.y = 0.2 + Math.sin(t * 0.58) * 0.14;
      sculptureMesh.rotation.y = t * 0.2 + mouse.x * 0.45 + smoothSp * 4.5;
      sculptureMesh.rotation.x = t * 0.12 + mouse.y * 0.32;
      echoMesh.rotation.copy(sculptureMesh.rotation);
      echoMesh.scale.setScalar(1.04 + Math.sin(t * 0.9) * 0.025 + shock * 0.08);
      ring1.rotation.z = t * 0.18 + smoothSp * 2.5;
      ring2.rotation.z = -t * 0.12 - smoothSp * 1.8;
      tickRing.rotation.z = -t * 0.12 - smoothSp * 1.8;
      ring3.rotation.z = t * 0.28;

      // Station 2 animation (AI Sales Engine Arena)
      aiCoreSolid.rotation.y = -t * 0.36;
      aiCoreSolid.rotation.x = t * 0.22;
      aiCoreCage.rotation.y = t * 0.26;
      aiCoreCage.scale.setScalar(1.0 + shock * 0.12 + Math.sin(t * 1.6) * 0.03);
      aiSatGroup.rotation.y = t * 0.38;
      aiOrbit1.rotation.z = t * 0.22;
      aiOrbit2.rotation.z = -t * 0.14;
      for (let i = 0; i < aiSatellites.length; i++) {
        const s = aiSatellites[i];
        s.mesh.rotation.y = t * 1.4;
        s.wrap.position.y = 0.15 + Math.sin(t * 1.8 + s.phase) * 0.28;
      }
      for (let i = 0; i < aiPillars.length; i++) {
        const p = aiPillars[i];
        p.wrap.position.y = p.baseY + Math.sin(t * 0.9 + p.phase) * 0.22;
      }

      // Station 3 animation (3D Glass Gallery Tunnel gentle float)
      for (let i = 0; i < galleryFrames.length; i++) {
        const f = galleryFrames[i];
        f.wrap.position.y = f.baseY + Math.sin(t * 0.75 + f.phase) * 0.18;
      }

      // Station 4 animation (Cinema Aperture Rings)
      apRing1.rotation.z = t * 0.32;
      apRing2.rotation.z = -t * 0.45;
      apRing3.rotation.z = t * 0.62;
      cinemaGroup.rotation.y = Math.sin(t * 0.3) * 0.14;

      // Station 5 animation (Launch Portal)
      portalOuter.rotation.z = t * 0.12;
      portalMid.rotation.z = -t * 0.22;
      portalInner.rotation.z = t * 0.38;
      portalTickRing.rotation.z = -t * 0.15;

      // Ambient bokeh drift
      dustField.rotation.z = t * 0.008;

      // Click & Simulator Pulse Ripples
      for (let i = clickRipples.length - 1; i >= 0; i--) {
        const r = clickRipples[i];
        r.life += dt * 1.35;
        r.mesh.scale.setScalar(1 + r.life * 6.8);
        r.mesh.material.opacity = Math.max(0, 0.76 * (1 - r.life));
        if (r.life >= 1) {
          scene.remove(r.mesh);
          r.mesh.material.dispose();
          clickRipples.splice(i, 1);
        }
      }

      // 5-Station Spline Camera Flight + Mouse Parallax
      cameraPath.getPointAt(smoothSp, camPosVec);
      lookAtPath.getPointAt(smoothSp, lookAtVec);

      const parallaxScale = isMobile ? 0.2 : 0.65;
      camera.position.x += (camPosVec.x + mouse.x * parallaxScale - camera.position.x) * 0.08;
      camera.position.y += (camPosVec.y + mouse.y * (parallaxScale * 0.6) - camera.position.y) * 0.08;
      camera.position.z += (camPosVec.z - camera.position.z) * 0.08;

      smoothLookAt.lerp(lookAtVec, 0.09);
      camera.lookAt(smoothLookAt);

      renderer.render(scene, camera);
    };

    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('amir:engine-pulse', onEnginePulse);
      window.removeEventListener('resize', onResize);
      clickRipples.forEach((r) => r.mesh.material.dispose());
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="scene-3d-canvas" aria-hidden="true" />;
}
