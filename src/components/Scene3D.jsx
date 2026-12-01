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

    // Subtle analytical normal perturbation for silky liquid-metal highlights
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

    // Multi-tier luxury Fresnel for razor-sharp rim illumination
    float fresnelSoft = pow(1.0 - ndotv, 2.2);
    float fresnelSharp = pow(1.0 - ndotv, 4.8);

    // Studio 3-point luxury lighting rig (Champagne Key, Platinum Fill, Accent Rim)
    vec3 L_key = normalize(vec3(5.0, 6.0, 5.5));
    vec3 L_fill = normalize(vec3(-6.0, -2.5, 4.0));
    vec3 L_rim = normalize(vec3(0.5, -5.0, -4.5));

    vec3 H_key = normalize(L_key + V);
    vec3 H_fill = normalize(L_fill + V);

    float diffKey = max(dot(N, L_key), 0.0);
    float specKey = pow(max(dot(N, H_key), 0.0), 72.0);
    float specFill = pow(max(dot(N, H_fill), 0.0), 36.0);
    float rimLight = max(dot(N, L_rim), 0.0);

    // Subtle brushed-metal studio reflection bands (environment map illusion)
    vec3 R = reflect(-V, N);
    float studioStrip = smoothstep(0.45, 0.92, sin(R.y * 5.2 + R.x * 2.4 + uTime * 0.35) * 0.5 + 0.5);
    float fineBand = smoothstep(0.72, 0.98, cos(R.x * 9.0 - R.z * 4.0) * 0.5 + 0.5);

    // Deep obsidian ceramic core so typography on top stays effortlessly legible
    vec3 obsidian = vec3(0.025, 0.028, 0.042);
    vec3 champagne = vec3(0.95, 0.84, 0.62);
    vec3 platinum = vec3(0.76, 0.82, 0.96);

    vec3 color = obsidian;
    color += vec3(0.07, 0.08, 0.12) * diffKey;
    color += mix(platinum, uAccent, 0.45) * studioStrip * 0.22;
    color += mix(champagne, uAccent, 0.6) * fineBand * 0.16;

    // Luminous luxury speculars
    color += mix(vec3(1.0), champagne, 0.35) * specKey * 1.45;
    color += platinum * specFill * 0.55;

    // Dynamic accent rim glow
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
    float wave = sin(pos.x * 0.45 + uTime * 0.45) * cos(pos.y * 0.45 - uTime * 0.35 + uScroll * 4.0);
    pos.z += wave * 0.38;
    vElev = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLOOR_FRAGMENT_SHADER = `
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    // Crisp architectural grid lines
    vec2 grid = abs(fract(vUv * 26.0 - 0.5) - 0.5) / fwidth(vUv * 26.0);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    // Glowing intersection nodes
    vec2 cell = abs(fract(vUv * 26.0) - 0.5);
    float dotNode = smoothstep(0.065, 0.015, length(cell));

    // Radial edge fade so floor melts seamlessly into obsidian space
    float dist = length(vUv - 0.5) * 2.0;
    float fade = smoothstep(1.0, 0.18, dist);

    vec3 baseCol = mix(vec3(0.45, 0.5, 0.65), uAccent, 0.62);
    float alpha = (line * 0.14 + dotNode * 0.36) * fade * (0.72 + vElev * 0.28);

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

export default function Scene3D({ accentHex = '#C8FF00', scrollRef, active = true }) {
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
    scene.fog = new THREE.FogExp2(0x040407, 0.048);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.25, isMobile ? 10.2 : 8.8);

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

    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // 1. Luxury Sculptural Liquid-Obsidian Ribbon (TorusKnot)
    const knotGeo = new THREE.TorusKnotGeometry(
      1.42,
      0.34,
      isMobile ? 128 : 220,
      isMobile ? 20 : 34,
      2,
      3
    );
    const sculptureUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uShock: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: activeColor.clone() },
    };
    const sculptureMat = new THREE.ShaderMaterial({
      vertexShader: SCULPTURE_VERTEX_SHADER,
      fragmentShader: SCULPTURE_FRAGMENT_SHADER,
      uniforms: sculptureUniforms,
      transparent: true,
    });
    const sculptureMesh = new THREE.Mesh(knotGeo, sculptureMat);
    coreGroup.add(sculptureMesh);

    // 2. Delicate Outer Holographic Silk-Wire Echo
    const echoGeo = new THREE.TorusKnotGeometry(
      1.48,
      0.38,
      isMobile ? 64 : 110,
      10,
      2,
      3
    );
    const echoMat = new THREE.MeshBasicMaterial({
      color: activeColor.clone(),
      wireframe: true,
      transparent: true,
      opacity: 0.075,
      blending: THREE.AdditiveBlending,
    });
    const echoMesh = new THREE.Mesh(echoGeo, echoMat);
    coreGroup.add(echoMesh);

    // 3. Precision Horology / Watchmaker Astrolabe Rings
    const astrolabeGroup = new THREE.Group();
    const ringSegs = isMobile ? 84 : 140;

    const ringGeoPrimary = new THREE.TorusGeometry(2.72, 0.011, 12, ringSegs);
    const ringGeoGold = new THREE.TorusGeometry(3.25, 0.008, 12, ringSegs);
    const ringGeoArc = new THREE.TorusGeometry(3.75, 0.014, 12, ringSegs, Math.PI * 1.15);

    const ringMatAccent = new THREE.MeshBasicMaterial({
      color: activeColor.clone(),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });
    const ringMatGold = new THREE.MeshBasicMaterial({
      color: champagneColor,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
    });
    const ringMatArc = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    });

    const ring1 = new THREE.Mesh(ringGeoPrimary, ringMatAccent);
    const ring2 = new THREE.Mesh(ringGeoGold, ringMatGold);
    const ring3 = new THREE.Mesh(ringGeoArc, ringMatArc);
    ring1.rotation.set(Math.PI * 0.38, Math.PI * 0.12, 0);
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.45, 0);
    ring3.rotation.set(Math.PI * 0.16, -Math.PI * 0.22, 0);

    // Precision watch-dial micro-ticks around the primary ring
    const tickCount = isMobile ? 24 : 48;
    const tickGeo = new THREE.BoxGeometry(0.012, 0.09, 0.012);
    const tickMat = new THREE.MeshBasicMaterial({
      color: champagneColor,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    const tickRing = new THREE.Group();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, tickMat);
      const r = 3.25;
      tick.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      tick.rotation.z = a + Math.PI / 2;
      if (i % 4 === 0) tick.scale.set(1.4, 1.8, 1);
      tickRing.add(tick);
    }
    tickRing.rotation.copy(ring2.rotation);

    astrolabeGroup.add(ring1, ring2, ring3, tickRing);
    coreGroup.add(astrolabeGroup);

    // 4. Infinite Architectural Perspective Wave Floor
    const floorGeo = new THREE.PlaneGeometry(34, 34, isMobile ? 24 : 44, isMobile ? 24 : 44);
    const floorUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: activeColor.clone() },
    };
    const floorMat = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX_SHADER,
      fragmentShader: FLOOR_FRAGMENT_SHADER,
      uniforms: floorUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI * 0.46;
    floorMesh.position.set(0, -3.9, -4.2);
    scene.add(floorMesh);

    // 5. Soft Luxury Bokeh Dust & Golden Light Motes
    const bokehTexture = createSoftBokehTexture();
    const pCount = isMobile ? 420 : 950;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pearl = new THREE.Color('#eef2ff');

    for (let i = 0; i < pCount; i++) {
      const radius = 2.6 + Math.random() * 14.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      pPos[i * 3] = Math.cos(theta) * Math.cos(phi) * radius;
      pPos[i * 3 + 1] = Math.sin(phi) * radius * 0.65;
      pPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * radius - 3.2;

      const c = i % 5 === 0 ? activeColor : i % 3 === 0 ? champagneColor : pearl;
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.16,
      map: bokehTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // 6. Interactive Click Silk-Light Pulse Pool
    const clickRipples = [];
    const rippleGeo = new THREE.TorusGeometry(0.42, 0.015, 10, 64);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let shock = 0;

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onPointerDown = (e) => {
      if (!activeRef.current || reducedMotion) return;
      shock = 1.0;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      const vec = new THREE.Vector3(nx, ny, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const pos = camera.position.clone().add(dir.multiplyScalar(6.4));

      const mat = new THREE.MeshBasicMaterial({
        color: activeColor.clone(),
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.position.copy(pos);
      mesh.lookAt(camera.position);
      scene.add(mesh);
      clickRipples.push({ mesh, life: 0 });
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    if (reducedMotion) {
      coreGroup.position.set(window.innerWidth < 960 ? 0 : 1.5, 0.1, -0.5);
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

      const sp = scrollRef?.current ?? 0;

      // Smooth accent color choreography
      activeColor.lerp(accentTargetRef.current, 0.055);
      sculptureUniforms.uAccent.value.copy(activeColor);
      floorUniforms.uAccent.value.copy(activeColor);
      echoMat.color.copy(activeColor);
      ringMatAccent.color.copy(activeColor);

      sculptureUniforms.uTime.value = t;
      sculptureUniforms.uScroll.value = sp;
      sculptureUniforms.uShock.value = shock;
      sculptureUniforms.uMouse.value.set(mouse.x, mouse.y);

      floorUniforms.uTime.value = t;
      floorUniforms.uScroll.value = sp;

      // Regal sculptural staging & scroll choreography
      const narrow = window.innerWidth < 960;
      const targetX = narrow ? 0 : Math.cos(sp * Math.PI * 1.45) * 1.55;
      const targetY = 0.12 + Math.sin(t * 0.55) * 0.14 + Math.sin(sp * Math.PI * 1.8) * 0.35;
      const targetZ = -0.6 - Math.sin(sp * Math.PI) * 1.35;

      coreGroup.position.x += (targetX - coreGroup.position.x) * 0.04;
      coreGroup.position.y += (targetY - coreGroup.position.y) * 0.04;
      coreGroup.position.z += (targetZ - coreGroup.position.z) * 0.04;

      sculptureMesh.rotation.y = t * 0.18 + mouse.x * 0.55 + sp * Math.PI * 1.8;
      sculptureMesh.rotation.x = t * 0.11 + mouse.y * 0.38;
      echoMesh.rotation.copy(sculptureMesh.rotation);
      const echoScale = 1.04 + Math.sin(t * 0.9) * 0.025 + shock * 0.08;
      echoMesh.scale.setScalar(echoScale);

      // Precision horology counter-rotations
      ring1.rotation.z = t * 0.18 + sp * 2.2;
      ring2.rotation.z = -t * 0.12 - sp * 1.5;
      tickRing.rotation.z = -t * 0.12 - sp * 1.5;
      ring3.rotation.z = t * 0.28;
      ring3.rotation.y = -Math.PI * 0.22 + Math.sin(t * 0.35) * 0.25;

      // Gentle luxury bokeh drift
      dustField.rotation.y = t * 0.025 + mouse.x * 0.06;
      dustField.rotation.x = mouse.y * 0.04;
      dustField.position.y = sp * 2.1;

      // Click pulse ripples
      for (let i = clickRipples.length - 1; i >= 0; i--) {
        const r = clickRipples[i];
        r.life += dt * 1.45;
        const s = 1 + r.life * 6.2;
        r.mesh.scale.setScalar(s);
        r.mesh.material.opacity = Math.max(0, 0.72 * (1 - r.life));
        if (r.life >= 1) {
          scene.remove(r.mesh);
          r.mesh.material.dispose();
          clickRipples.splice(i, 1);
        }
      }

      // Smooth cinematic camera drift
      const baseCamZ = narrow ? 10.2 : 8.8;
      const camZ = baseCamZ - Math.sin(sp * Math.PI) * 0.85;
      camera.position.x += (mouse.x * 0.5 - camera.position.x) * 0.04;
      camera.position.y += (0.25 + mouse.y * 0.35 - camera.position.y) * 0.04;
      camera.position.z += (camZ - camera.position.z) * 0.04;
      camera.lookAt(0, 0, -0.4);

      renderer.render(scene, camera);
    };

    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      clickRipples.forEach((r) => r.mesh.material.dispose());
      rippleGeo.dispose();
      knotGeo.dispose();
      sculptureMat.dispose();
      echoGeo.dispose();
      echoMat.dispose();
      ringGeoPrimary.dispose();
      ringGeoGold.dispose();
      ringGeoArc.dispose();
      ringMatAccent.dispose();
      ringMatGold.dispose();
      ringMatArc.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      bokehTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="scene-3d-canvas" aria-hidden="true" />;
}
