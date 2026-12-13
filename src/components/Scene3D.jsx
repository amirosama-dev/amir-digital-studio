import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CONTENT } from '../data/content';
import {
  buildLeatherCoverTexture,
  buildPage1StoryTexture,
  buildPage1MediaTexture,
  buildPage2ClosingTexture,
  buildPage2PhoneUnderlayTexture,
} from '../utils/bookTextures';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Generates a realistic brushed-glass & backlit gold architectural wall sign above each studio door.
 */
function createDoorSignTexture(titleAr, titleEn, accentHex, lang) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 128;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  // Smoked architectural glass plate
  const bg = ctx.createLinearGradient(0, 0, 640, 128);
  bg.addColorStop(0, '#0b1019');
  bg.addColorStop(0.5, '#121926');
  bg.addColorStop(1, '#0a0f17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 128);

  // Brushed gold / accent metallic frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 630, 118);

  // Soft interior backlight halo
  const halo = ctx.createRadialGradient(320, 64, 16, 320, 64, 280);
  halo.addColorStop(0, `${accentHex}33`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(8, 8, 624, 112);

  ctx.fillStyle = '#ffffff';
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isAr ? '800 40px Cairo, sans-serif' : '800 34px Syne, sans-serif';
  ctx.fillText(isAr ? titleAr : titleEn, 320, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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
  g.addColorStop(0.3, 'rgba(210,235,255,0.65)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates fine lined gilded paper-edge texture for the sides of the 3D book page stacks.
 */
/**
 * Generates a pure matte jet-black architectural fluted slat wall texture (ZERO brown tint!)
 * with subtle satin charcoal flutes and fine metallic rim lines.
 */
function createBlackFlutedWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#080a0f';
  ctx.fillRect(0, 0, 512, 512);

  const slatCount = 16;
  const slatW = 512 / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const x = i * slatW;
    const g = ctx.createLinearGradient(x, 0, x + slatW, 0);
    g.addColorStop(0.0, '#05070a');
    g.addColorStop(0.16, '#141821');
    g.addColorStop(0.5, '#1b202b');
    g.addColorStop(0.84, '#10141c');
    g.addColorStop(1.0, '#040508');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, slatW - 2, 512);

    // Occasional ultra-fine champagne-titanium hairline accent every 4 flutes
    if (i % 4 === 0) {
      ctx.fillStyle = 'rgba(216, 184, 120, 0.34)';
      ctx.fillRect(x + slatW - 2.5, 0, 1.5, 512);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 1.5);
  tex.anisotropy = 8;
  return tex;
}

function createPageEdgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  // Luxury black-and-gold gilded book edges matching our obsidian collector's book!
  ctx.fillStyle = '#191c24';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(232, 207, 160, 0.52)' : 'rgba(6, 8, 14, 0.85)';
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Builds a subdivided 3D flexible paper leaf geometry with exact front or back UVs
 * so turning pages physically bend & curl in 3D without mirroring either side.
 */
function createFlexiblePageGeometry(pw, ph, segX = 28, segZ = 6, isBackFace = false) {
  const cols = segX + 1;
  const rows = segZ + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices = [];

  for (let r = 0; r < rows; r++) {
    const vFrac = r / segZ; // 0 = bottom (+ph/2), 1 = top (-ph/2)
    const pz = (0.5 - vFrac) * ph;
    for (let c = 0; c < cols; c++) {
      const s = c / segX; // 0 = at spine (x=0), 1 = outer edge
      const idx = r * cols + c;
      positions[idx * 3] = -s * pw;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = pz;

      // Front face rests on LEFT (s=1 is left edge u=0, s=0 is spine u=1).
      // Back face rests on RIGHT after flipping (s=0 is spine u=0, s=1 is right edge u=1).
      uvs[idx * 2] = isBackFace ? s : 1 - s;
      uvs[idx * 2 + 1] = vFrac;
    }
  }

  for (let r = 0; r < segZ; r++) {
    for (let c = 0; c < segX; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      if (isBackFace) {
        // Winding faces +Y once flipped to theta = PI
        indices.push(a, b, d, b, e, d);
      } else {
        // Winding faces +Y while lying on left at theta = 0
        indices.push(a, d, b, b, d, e);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Updates every vertex of the flexible 3D turning paper leaf to produce a genuine
 * physical paper curl arc from LEFT (-X) across the center spine (0) to RIGHT (+X).
 */
function deformTurningPage(geo, pw, ph, segX, segZ, flipT, yOffset = 0) {
  const pos = geo.attributes.position;
  const cols = segX + 1;
  const rows = segZ + 1;

  for (let r = 0; r < rows; r++) {
    const vFrac = r / segZ;
    const pz = (0.5 - vFrac) * ph;
    // Slight realistic corner curl lead at the bottom-outer corner of the paper
    const cornerLead = (1 - vFrac) * 0.04;

    for (let c = 0; c < cols; c++) {
      const s = c / segX; // 0 = spine, 1 = outer edge
      const idx = r * cols + c;
      // Outer paper edge lags slightly behind spine during turn -> authentic curved page bend!
      const localProgress = smoothstep(
        0,
        1,
        clamp01(flipT * 1.24 - s * 0.24 + cornerLead * Math.sin(flipT * Math.PI))
      );
      const theta = localProgress * Math.PI;
      const rad = s * pw;
      const bellyArch = Math.sin(theta) * Math.sin(s * Math.PI) * 0.14;
      const spineLift = Math.sin(theta) * 0.025;

      const px = -rad * Math.cos(theta);
      const py = 0.018 + rad * Math.sin(theta) + bellyArch + spineLift + yOffset;

      pos.setXYZ(idx, px, py, pz);
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Projects a 3D rectangle (defined by 4 corners in local space of `parentObj`)
 * into pixel screen coordinates `{ left, top, width, height }`.
 */
function projectLocalRect(parentObj, cornersLocal, camera, width, height, tmpVec) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < cornersLocal.length; i++) {
    tmpVec.copy(cornersLocal[i]);
    parentObj.localToWorld(tmpVec);
    tmpVec.project(camera);
    const sx = (tmpVec.x * 0.5 + 0.5) * width;
    const sy = (-tmpVec.y * 0.5 + 0.5) * height;
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
  }

  return {
    left: minX,
    top: minY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
  };
}

/**
 * PHOTOREALISTIC ONE-TAKE 3D ENGINE:
 * 1) Real NASA 2K Planet Earth (Day + Night Lights + Specular Oceans + Swirling Clouds + Rayleigh Atmosphere)
 * 2) Dive straight into Real Cairo / Nile Delta through volumetric sunlit clouds
 * 3) Photorealistic AMIR Studio HQ (Nero Marquina Marble Floor, Fluted Smoked Walnut Walls,
 *    3 Real Glass & Bronze Doors revealing 3 Photorealistic Interior Studio Rooms, Smoked Walnut Desk)
 * 4) Real Physical 3D Leather-Bound Book on the Walnut Desk whose ACTUAL 3D Ivory Cotton Paper Pages
 *    physically bend, curl, and turn live on scroll!
 */
export default function Scene3D({
  scrollRef,
  lang = 'ar',
  openDoorId = null,
  onBookRegions,
}) {
  const canvasRef = useRef(null);
  const cloudVeilRef = useRef(null);
  const langRef = useRef(lang);
  const openDoorRef = useRef(openDoorId);
  const onBookRegionsRef = useRef(onBookRegions);

  const doorSignMatsRef = useRef([]);
  const bookMatsRef = useRef(null);
  const loadedBookImgsRef = useRef({ paper: null, leather: null, showreel: null });

  useEffect(() => {
    onBookRegionsRef.current = onBookRegions;
  }, [onBookRegions]);

  useEffect(() => {
    openDoorRef.current = openDoorId;
  }, [openDoorId]);

  // Helper to paint/re-paint all 4 printed book pages in the active language (AR / EN)
  const refreshBookPageTextures = (targetLang) => {
    const mats = bookMatsRef.current;
    if (!mats) return;
    const { paper, showreel } = loadedBookImgsRef.current;
    const tData = CONTENT[targetLang] || CONTENT.ar;

    const swapMap = (mat, nextTex) => {
      if (!mat) return;
      const prev = mat.map;
      mat.map = nextTex;
      mat.needsUpdate = true;
      prev?.dispose?.();
    };

    swapMap(mats.page1Story, buildPage1StoryTexture(paper, tData.book, targetLang));
    swapMap(mats.page1Media, buildPage1MediaTexture(paper, showreel, tData.book, targetLang));
    swapMap(mats.page2Closing, buildPage2ClosingTexture(paper, tData.finale, tData.footer, targetLang));
    swapMap(mats.page2PhoneUnderlay, buildPage2PhoneUnderlayTexture(paper, tData.book, targetLang));
  };

  useEffect(() => {
    langRef.current = lang;

    // 1) Update the 3 overhead architectural glass door signs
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

    // 2) Re-print the real ivory paper pages inside the 3D Book in AR or EN!
    refreshBookPageTextures(lang);
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / window.innerHeight,
      0.1,
      180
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
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const disposables = [];
    const track = (x) => {
      disposables.push(x);
      return x;
    };

    // Real PBR Studio IBL reflections (RoomEnvironment) -> bronze, glass, marble & leather gleam realistically!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
    scene.environment = envTex;
    pmrem.dispose();

    const texLoader = new THREE.TextureLoader();
    const loadTex = (url, opts = {}) => {
      const t = texLoader.load(url);
      if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
      if (opts.repeat) {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(opts.repeat[0], opts.repeat[1]);
      }
      t.anisotropy = isMobile ? 4 : 8;
      return track(t);
    };

    // Architectural Night-Luxury Studio + Space Lighting (calibrated dynamically per scene!)
    const hemi = new THREE.HemisphereLight(0xf6ead6, 0x0b101c, 0.52);
    const sunKey = new THREE.DirectionalLight(0xfff5e4, 1.45);
    sunKey.position.set(7, 9, 9);
    const hqWarmMain = new THREE.PointLight(0xffdfb4, 2.2, 20, 1.6);
    hqWarmMain.position.set(0, 3.3, 1.1);
    const deskReadingLamp = new THREE.PointLight(0xffe1b0, 1.45, 11, 1.8);
    deskReadingLamp.position.set(0.35, 2.35, 1.85);
    const cyanFill = new THREE.PointLight(0x3ad6f5, 0.75, 16, 1.6);
    cyanFill.position.set(-4.5, 2.2, -1.8);
    scene.add(hemi, sunKey, hqWarmMain, deskReadingLamp, cyanFill);

    // =========================================================================
    // ACT 1: GENUINE NASA 2K PHOTOREALISTIC PLANET EARTH (0.00 -> 0.35)
    // =========================================================================
    const spaceGroup = new THREE.Group();
    scene.add(spaceGroup);

    const earthGroup = new THREE.Group();
    spaceGroup.add(earthGroup);

    const earthDayTex = loadTex('/assets/earth/earth_day.jpg');
    const earthNightTex = loadTex('/assets/earth/earth_night.jpg');
    const earthSpecTex = loadTex('/assets/earth/earth_specular.jpg', { srgb: false });
    const earthCloudsTex = loadTex('/assets/earth/earth_clouds.png');

    const earthSegs = isMobile ? 48 : 72;

    // Custom Photorealistic Day/Night Terminator + Ocean Specular + Rayleigh Rim Shader
    const earthShaderMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: earthDayTex },
          uNightMap: { value: earthNightTex },
          uSpecMap: { value: earthSpecTex },
          uSunDir: { value: new THREE.Vector3(0.62, 0.34, 0.71).normalize() },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uDayMap;
          uniform sampler2D uNightMap;
          uniform sampler2D uSpecMap;
          uniform vec3 uSunDir;
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vViewDir;

          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(vViewDir);
            vec3 L = normalize(uSunDir);

            vec3 dayCol = texture2D(uDayMap, vUv).rgb;
            vec3 nightCol = texture2D(uNightMap, vUv).rgb;
            float oceanMask = texture2D(uSpecMap, vUv).r;

            float ndotl = dot(N, L);
            // Smooth golden twilight terminator transition
            float dayWeight = smoothstep(-0.18, 0.30, ndotl);
            float diffuse = max(ndotl, 0.0);

            // Crisp sunlight specular glint over oceans (Mediterranean / Red Sea / Atlantic)
            vec3 H = normalize(L + V);
            float spec = pow(max(dot(N, H), 0.0), 34.0) * oceanMask * 0.58 * dayWeight;

            // Golden twilight sunset band along terminator
            float twilight = exp(-pow((ndotl + 0.03) * 6.5, 2.0));
            vec3 twilightTint = vec3(1.0, 0.45, 0.18) * twilight * 0.16;

            // Lit day globe + sparkling warm city lights on night side
            vec3 litDay = dayCol * (0.14 + diffuse * 1.15) + vec3(0.95, 0.98, 1.0) * spec;
            vec3 litNight = nightCol * vec3(1.35, 1.12, 0.78) * (1.0 - dayWeight) * 1.35;

            // Subtle Rayleigh blue atmospheric scatter on curved horizon limb
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);
            vec3 atmoScatter = vec3(0.22, 0.62, 1.0) * fresnel * (0.28 + 0.62 * dayWeight);

            vec3 finalCol = litDay * dayWeight + litNight + twilightTint + atmoScatter;
            gl_FragColor = vec4(finalCol, 1.0);
          }
        `,
      })
    );

    const earthMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.38, earthSegs, earthSegs)),
      earthShaderMat
    );
    earthGroup.add(earthMesh);

    // Real NASA Swirling 3D Atmospheric Cloud Layer
    const cloudMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.415, earthSegs, earthSegs)),
      track(
        new THREE.MeshStandardMaterial({
          map: earthCloudsTex,
          alphaMap: earthCloudsTex,
          transparent: true,
          opacity: 0.78,
          roughness: 0.95,
          metalness: 0.0,
          depthWrite: false,
        })
      )
    );
    earthGroup.add(cloudMesh);

    // Outer Photorealistic Rayleigh Blue Atmosphere Glow Shell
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
            // BackSide sphere: dot(N, V) is 0 at outer silhouette edge and negative toward center.
            // Smoothly peaks right around Earth's horizon and fades to 0.0 into deep space!
            float ndotv = -dot(normalize(vNormal), normalize(vViewPos));
            float rim = pow(clamp(ndotv / 0.54, 0.0, 1.0), 3.2);
            gl_FragColor = vec4(vec3(0.24, 0.68, 1.0), rim * 0.72);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    const atmoMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.60, earthSegs, earthSegs)),
      atmoMat
    );
    earthGroup.add(atmoMesh);

    // Exact Cairo / Nile Delta (30.04°N, 31.23°E) Pinpoint Beacon locked onto real NASA Egypt!
    const cairoLat = (30.04 * Math.PI) / 180;
    const cairoLon = (31.23 * Math.PI) / 180;
    const cairoTheta = Math.PI * 0.5 - cairoLat;
    const cairoPhi = Math.PI + cairoLon;
    const rPin = 2.425;
    const cairoPos = new THREE.Vector3(
      -rPin * Math.cos(cairoPhi) * Math.sin(cairoTheta),
      rPin * Math.cos(cairoTheta),
      rPin * Math.sin(cairoPhi) * Math.sin(cairoTheta)
    );

    const beaconRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.055, 0.095, 28)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    beaconRing.position.copy(cairoPos);
    beaconRing.lookAt(cairoPos.clone().multiplyScalar(2));
    earthGroup.add(beaconRing);

    const beaconDot = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.032, 12, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0xfff0c2 }))
    );
    beaconDot.position.copy(cairoPos);
    earthGroup.add(beaconDot);

    // Realistic Deep Space Starfield
    const starTex = track(createStarTexture());
    const starCount = isMobile ? 420 : 1000;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 42;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      starPos[i * 3 + 2] = -3 - Math.random() * 28;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starField = new THREE.Points(
      starGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.14,
          map: starTex,
          color: 0xf4f8ff,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    spaceGroup.add(starField);

    // =========================================================================
    // ACT 2: PHOTOREALISTIC ARCHITECTURAL AMIR STUDIO HQ (0.35 -> 0.62)
    // =========================================================================
    const hqGroup = new THREE.Group();
    hqGroup.visible = false;
    scene.add(hqGroup);

    const marbleTex = loadTex('/assets/studio/marble_floor.jpg', { repeat: [6, 5] });
    const blackFlutedWallTex = track(createBlackFlutedWallTexture());
    const roomWebTex = loadTex('/assets/studio/room_websites.jpg');
    const roomMotionTex = loadTex('/assets/studio/room_motion.jpg');
    const roomPodcastTex = loadTex('/assets/studio/room_podcast.jpg');

    // ALL-BLACK LUXURY OBSIDIAN ARCHITECTURAL HQ (ZERO BROWN WOOD!):
    // Pitch-Black Nero Marquina Marble + Pure Matte Black Fluted Walls + Sleek Jet-Black Obsidian Desk + Brushed Champagne Gold Trim
    const matMarbleFloor = track(
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        color: 0x2c323c,
        metalness: 0.38,
        roughness: 0.14,
        envMapIntensity: 0.9,
      })
    );
    const matWalnutWall = track(
      new THREE.MeshStandardMaterial({
        map: blackFlutedWallTex,
        color: 0xffffff,
        metalness: 0.34,
        roughness: 0.44,
        envMapIntensity: 0.85,
      })
    );
    const matDarkBronze = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d1016,
        metalness: 0.86,
        roughness: 0.24,
        envMapIntensity: 1.15,
      })
    );
    const matBrass = track(
      new THREE.MeshStandardMaterial({
        color: 0xd9b878,
        metalness: 0.92,
        roughness: 0.2,
        envMapIntensity: 1.25,
      })
    );
    const matCeiling = track(
      new THREE.MeshStandardMaterial({
        color: 0x05070b,
        metalness: 0.15,
        roughness: 0.78,
      })
    );
    // Sleek Jet-Black Satin Architectural Executive Desk (using fine marble/stone micro-vein + deep black matte!)
    const matDeskWood = track(
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        color: 0x181c24,
        metalness: 0.32,
        roughness: 0.24,
        envMapIntensity: 0.72,
      })
    );
    const matGlassDoor = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x162230,
        transparent: true,
        opacity: 0.34,
        roughness: 0.07,
        metalness: 0.12,
        reflectivity: 0.9,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      })
    );

    // Polished Nero Marquina Marble Lobby Floor
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(26, 22)),
      matMarbleFloor
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.set(0, -1.85, 0);
    hqGroup.add(floor);

    // Fluted Smoked Walnut Architectural Back Wall + Enclosed Studio Side Return Walls + Ceiling
    const backWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(22, 7.8, 0.3)),
      matWalnutWall
    );
    backWall.position.set(0, 2.0, -4.58);
    hqGroup.add(backWall);

    const sideWallGeo = track(new THREE.BoxGeometry(0.3, 7.8, 16));
    const leftWall = new THREE.Mesh(sideWallGeo, matWalnutWall);
    leftWall.position.set(-7.6, 2.0, 2.4);
    const rightWall = new THREE.Mesh(sideWallGeo, matWalnutWall);
    rightWall.position.set(7.6, 2.0, 2.4);
    hqGroup.add(leftWall, rightWall);

    const ceiling = new THREE.Mesh(
      track(new THREE.PlaneGeometry(22, 18)),
      matCeiling
    );
    ceiling.rotation.x = Math.PI * 0.5;
    ceiling.position.set(0, 4.7, 1.5);
    hqGroup.add(ceiling);

    // Recessed warm champagne-gold architectural cove strip along top of walnut wall
    const wallCoveBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(10.6, 0.045, 0.08)),
      track(new THREE.MeshBasicMaterial({ color: 0xf7dfae }))
    );
    wallCoveBar.position.set(0, 2.86, -4.40);
    hqGroup.add(wallCoveBar);

    // Subtle brass floor inlay runners leading to the 3 studio doorways
    [-3.15, 0, 3.15].forEach((rx) => {
      const brassLine = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.035, 5.2)),
        track(
          new THREE.MeshBasicMaterial({
            color: rx === 0 ? 0xe8cfa0 : rx < 0 ? 0x5beaff : 0x5eead4,
            transparent: true,
            opacity: 0.42,
          })
        )
      );
      brassLine.rotation.x = -Math.PI * 0.5;
      brassLine.position.set(rx, -1.835, -1.45);
      hqGroup.add(brassLine);
    });

    // --- 3 REAL GLASS & DARK-BRONZE STUDIO DOORS WITH PHOTOREALISTIC ROOMS BEHIND THEM! ---
    const doorConfigs = [
      {
        id: 'websites',
        x: -3.15,
        hex: 0x00f0ff,
        cssHex: '#00f0ff',
        ar: 'المواقع والمتاجر و QR',
        en: 'WEBSITES & QR',
        roomTex: roomWebTex,
      },
      {
        id: 'motion',
        x: 0.0,
        hex: 0xe8cfa0,
        cssHex: '#e8cfa0',
        ar: 'إعلانات الموشن',
        en: 'MOTION ADS',
        roomTex: roomMotionTex,
      },
      {
        id: 'podcast',
        x: 3.15,
        hex: 0x34d399,
        cssHex: '#34d399',
        ar: 'الفيديو والبودكاست',
        en: 'VIDEO & PODCAST',
        roomTex: roomPodcastTex,
      },
    ];

    const hqDoors = [];
    const doorClickTargets = [];
    doorSignMatsRef.current = [];

    const jambGeo = track(new THREE.BoxGeometry(0.18, 3.68, 0.36));
    const headerGeo = track(new THREE.BoxGeometry(2.58, 0.2, 0.38));
    const signGeo = track(new THREE.PlaneGeometry(2.44, 0.49));
    const roomPlaneGeo = track(new THREE.PlaneGeometry(2.22, 3.48));

    doorConfigs.forEach((cfg) => {
      const dWrap = new THREE.Group();
      dWrap.position.set(cfg.x, -0.02, -4.22);

      // Architectural brushed dark-bronze outer door jambs & lintel
      const leftJ = new THREE.Mesh(jambGeo, matDarkBronze);
      leftJ.position.set(-1.18, 0, 0);
      const rightJ = new THREE.Mesh(jambGeo, matDarkBronze);
      rightJ.position.set(1.18, 0, 0);
      const topJ = new THREE.Mesh(headerGeo, matDarkBronze);
      topJ.position.set(0, 1.9, 0);

      // REAL PHOTOREALISTIC STUDIO ROOM INTERIOR recessed behind the doorway!
      const roomMat = track(
        new THREE.MeshBasicMaterial({
          map: cfg.roomTex,
          color: new THREE.Color(0xcfd8e3),
        })
      );
      const roomBackdrop = new THREE.Mesh(roomPlaneGeo, roomMat);
      roomBackdrop.position.set(0, -0.02, -0.14);
      roomBackdrop.userData = { doorId: cfg.id };
      doorClickTargets.push(roomBackdrop);

      // Thin accent architectural light strip inside door frame
      const accentMat = track(
        new THREE.MeshStandardMaterial({
          color: cfg.hex,
          emissive: cfg.hex,
          emissiveIntensity: 0.75,
          roughness: 0.2,
        })
      );
      const topGlowLine = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.22, 0.03, 0.04)),
        accentMat
      );
      topGlowLine.position.set(0, 1.77, -0.04);

      // REAL SWINGING GLASS & DARK-BRONZE DOOR LEAF (hinged on left jamb!)
      const hingePivot = new THREE.Group();
      hingePivot.position.set(-1.08, -0.02, 0.08);

      // Translucent architectural smoked glass pane
      const glassPane = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.04, 3.38, 0.04)),
        matGlassDoor
      );
      glassPane.position.set(1.06, 0, 0);
      glassPane.userData = { doorId: cfg.id };
      doorClickTargets.push(glassPane);

      // Slim dark-bronze stiles & rails framing the glass door
      const stileGeo = track(new THREE.BoxGeometry(0.08, 3.48, 0.09));
      const railGeo = track(new THREE.BoxGeometry(2.14, 0.09, 0.09));
      const stileL = new THREE.Mesh(stileGeo, matDarkBronze);
      stileL.position.set(0.04, 0, 0);
      const stileR = new THREE.Mesh(stileGeo, matDarkBronze);
      stileR.position.set(2.08, 0, 0);
      const railT = new THREE.Mesh(railGeo, matDarkBronze);
      railT.position.set(1.06, 1.7, 0);
      const railB = new THREE.Mesh(railGeo, matDarkBronze);
      railB.position.set(1.06, -1.7, 0);

      // Brushed champagne-brass vertical luxury door pull handle
      const pullHandle = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.024, 0.024, 0.92, 12)),
        matBrass
      );
      pullHandle.position.set(1.88, -0.08, 0.11);

      hingePivot.add(glassPane, stileL, stileR, railT, railB, pullHandle);

      // Overhead Illuminated Architectural Plaque Sign
      const signTex = track(
        createDoorSignTexture(cfg.ar, cfg.en, cfg.cssHex, langRef.current)
      );
      const signMat = track(new THREE.MeshBasicMaterial({ map: signTex }));
      doorSignMatsRef.current.push(signMat);

      const signFrame = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.52, 0.56, 0.1)),
        matDarkBronze
      );
      signFrame.position.set(0, 2.34, 0.08);
      const signFace = new THREE.Mesh(signGeo, signMat);
      signFace.position.set(0, 2.34, 0.14);
      signFace.userData = { doorId: cfg.id };
      doorClickTargets.push(signFace);

      dWrap.add(
        leftJ,
        rightJ,
        topJ,
        roomBackdrop,
        topGlowLine,
        hingePivot,
        signFrame,
        signFace
      );
      hqGroup.add(dWrap);

      hqDoors.push({
        id: cfg.id,
        hingePivot,
        accentMat,
        roomMat,
        x: cfg.x,
      });
    });

    // --- FOREGROUND SMOKED WALNUT EXECUTIVE DESK (REAL WOOD GRAIN + BRASS INLAY) ---
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, -1.85, 1.35);
    hqGroup.add(deskGroup);

    const deskTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.6, 0.14, 2.65)),
      matDeskWood
    );
    deskTop.position.set(0, 1.01, 0);

    const deskBrassTrim = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.64, 0.024, 2.69)),
      matBrass
    );
    deskBrassTrim.position.set(0, 0.94, 0);

    const deskPedestalL = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.45, 0.94, 1.95)),
      matDarkBronze
    );
    deskPedestalL.position.set(-2.1, 0.47, 0);
    const deskPedestalR = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.45, 0.94, 1.95)),
      matDarkBronze
    );
    deskPedestalR.position.set(2.1, 0.47, 0);

    // Subtle luxury architectural brass desk lamp silhouette on far right corner of desk
    const lampBase = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.22, 0.04, 20)),
      matBrass
    );
    lampBase.position.set(2.25, 1.10, -0.78);
    const lampStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 12)),
      matBrass
    );
    lampStem.position.set(2.25, 1.46, -0.78);
    const lampShade = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 14)),
      matDarkBronze
    );
    lampShade.rotation.z = Math.PI * 0.5;
    lampShade.position.set(2.02, 1.82, -0.78);

    deskGroup.add(
      deskTop,
      deskBrassTrim,
      deskPedestalL,
      deskPedestalR,
      lampBase,
      lampStem,
      lampShade
    );

    // =========================================================================
    // ACT 3 & 4: REAL PHYSICAL 3D LEATHER-BOUND BOOK WITH CURVING PAPER PAGES!
    // =========================================================================
    const PW = 1.34;
    const PH = 1.74;
    const SEG_X = 28;
    const SEG_Z = 6;

    const bookGroup = new THREE.Group();
    bookGroup.position.set(PW * 0.5, 1.09, 0.06);
    deskGroup.add(bookGroup);

    const leatherRawTex = loadTex('/assets/studio/book_leather.jpg');
    const pageEdgeTex = track(createPageEdgeTexture());

    const matLeatherSolid = track(
      new THREE.MeshStandardMaterial({
        map: leatherRawTex,
        color: 0x0b0e14,
        roughness: 0.42,
        metalness: 0.22,
        envMapIntensity: 0.9,
      })
    );
    const matVelvetInside = track(
      new THREE.MeshStandardMaterial({
        color: 0x080b10,
        roughness: 0.88,
        metalness: 0.04,
      })
    );
    const matPageEdge = track(
      new THREE.MeshStandardMaterial({
        map: pageEdgeTex,
        roughness: 0.55,
        metalness: 0.35,
      })
    );

    // Initial book cover & 4 ULTRA-SHARP UNLIT JET-BLACK BOOK PAGES (MeshBasicMaterial = ZERO glare washout!)
    const tInit = CONTENT[langRef.current] || CONTENT.ar;
    const matCoverEmbossed = track(
      new THREE.MeshStandardMaterial({
        map: buildLeatherCoverTexture(null),
        roughness: 0.42,
        metalness: 0.24,
        envMapIntensity: 0.85,
      })
    );
    const matPage1Story = track(
      new THREE.MeshBasicMaterial({
        map: buildPage1StoryTexture(null, tInit.book, langRef.current),
      })
    );
    const matPage1Media = track(
      new THREE.MeshBasicMaterial({
        map: buildPage1MediaTexture(null, null, tInit.book, langRef.current),
        side: THREE.FrontSide,
      })
    );
    const matPage2Closing = track(
      new THREE.MeshBasicMaterial({
        map: buildPage2ClosingTexture(null, tInit.finale, tInit.footer, langRef.current),
        side: THREE.FrontSide,
      })
    );
    const matPage2PhoneUnderlay = track(
      new THREE.MeshBasicMaterial({
        map: buildPage2PhoneUnderlayTexture(null, tInit.book, langRef.current),
      })
    );

    bookMatsRef.current = {
      cover: matCoverEmbossed,
      page1Story: matPage1Story,
      page1Media: matPage1Media,
      page2Closing: matPage2Closing,
      page2PhoneUnderlay: matPage2PhoneUnderlay,
    };

    // Load archival cotton paper, calfskin leather & showreel thumbnail images to paint ultra-real pages
    const loadImg = (src, key) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedBookImgsRef.current[key] = img;
        if (key === 'leather') {
          const prev = matCoverEmbossed.map;
          matCoverEmbossed.map = buildLeatherCoverTexture(img);
          matCoverEmbossed.needsUpdate = true;
          prev?.dispose?.();
        } else {
          refreshBookPageTextures(langRef.current);
        }
      };
      img.src = src;
    };
    loadImg('/assets/studio/book_leather.jpg', 'paper');
    loadImg('/assets/studio/book_leather.jpg', 'leather');
    loadImg('/assets/showreel_thumb.webp', 'showreel');

    // Left Fixed Leather Back Board (x in [-PW - 0.06, 0])
    const leftBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(PW + 0.08, 0.032, PH + 0.1)),
      matLeatherSolid
    );
    leftBoard.position.set(-(PW * 0.5 + 0.02), 0.016, 0);
    bookGroup.add(leftBoard);

    // Center Stitched Leather Spine Cylinder
    const spineBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.065, 0.065, PH + 0.1, 16, 1, false, 0, Math.PI)),
      matLeatherSolid
    );
    spineBar.rotation.x = Math.PI * 0.5;
    spineBar.rotation.z = Math.PI;
    spineBar.position.set(0, 0.04, 0);
    bookGroup.add(spineBar);

    // Left Thick Stacked Paper Block (x in [-PW, 0]) — top surface = Page 2B (Phone Underlay!)
    const leftBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(PW, 0.08, PH)),
      [matPageEdge, matPageEdge, matPage2PhoneUnderlay, matPageEdge, matPageEdge, matPageEdge]
    );
    leftBlock.position.set(-PW * 0.5, 0.072, 0);
    bookGroup.add(leftBlock);

    // Right Thick Stacked Paper Block (appears smoothly as leather cover opens!) — top surface = Page 1A (Story!)
    const rightBlockGroup = new THREE.Group();
    rightBlockGroup.visible = false;
    const rightBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(PW, 0.08, PH)),
      [matPageEdge, matPageEdge, matPage1Story, matPageEdge, matPageEdge, matPageEdge]
    );
    rightBlock.position.set(PW * 0.5, 0.072, 0);
    rightBlockGroup.add(rightBlock);
    bookGroup.add(rightBlockGroup);

    // HINGED FRONT LEATHER HARDCOVER (pivots around center spine x=0 from closed LEFT -> open RIGHT!)
    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(0, 0.128, 0);
    const frontCoverMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(PW + 0.08, 0.032, PH + 0.1)),
      [
        matLeatherSolid,
        matLeatherSolid,
        matCoverEmbossed, // Top face visible when closed!
        matVelvetInside,  // Inner velvet face visible when opened!
        matLeatherSolid,
        matLeatherSolid,
      ]
    );
    frontCoverMesh.position.set(-(PW * 0.5 + 0.02), 0, 0);
    frontCoverPivot.add(frontCoverMesh);
    bookGroup.add(frontCoverPivot);

    // THE REAL FLEXIBLE 3D CURLING TURNING PAPER LEAF (front = Page 1B Showreel, back = Page 2A Closing!)
    const turningLeafGroup = new THREE.Group();
    turningLeafGroup.position.set(0, 0.098, 0);
    turningLeafGroup.visible = false;

    const frontLeafGeo = track(createFlexiblePageGeometry(PW, PH, SEG_X, SEG_Z, false));
    const backLeafGeo = track(createFlexiblePageGeometry(PW, PH, SEG_X, SEG_Z, true));

    const frontLeafMesh = new THREE.Mesh(frontLeafGeo, matPage1Media);
    const backLeafMesh = new THREE.Mesh(backLeafGeo, matPage2Closing);
    turningLeafGroup.add(frontLeafMesh, backLeafMesh);
    bookGroup.add(turningLeafGroup);

    // Pre-computed exact local 3D corners for diegetic UI docking onto the real paper pages!
    // 1) Printed Showreel Frame on Page 1B (left page x in [-PW, 0], canvas x: 96..928/1024, y: 186..654/1340)
    const showreelCorners = [
      new THREE.Vector3(-PW * (1 - 96 / 1024), 0.12, (-0.5 + 186 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 928 / 1024), 0.12, (-0.5 + 186 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 96 / 1024), 0.12, (-0.5 + 654 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 928 / 1024), 0.12, (-0.5 + 654 / 1340) * PH),
    ];
    // 2) Interactive Phone Docking Box on Page 2B (left page x in [-PW, 0], canvas x: 182..842/1024, y: 182..1222/1340)
    const phoneCorners = [
      new THREE.Vector3(-PW * (1 - 168 / 1024), 0.12, (-0.5 + 178 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 856 / 1024), 0.12, (-0.5 + 178 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 168 / 1024), 0.12, (-0.5 + 1236 / 1340) * PH),
      new THREE.Vector3(-PW * (1 - 856 / 1024), 0.12, (-0.5 + 1236 / 1340) * PH),
    ];

    // =========================================================================
    // INTERACTION: RAYCASTER ON 3 STUDIO DOORS + SMOOTH CONTINUOUS CAMERA RAIL
    // =========================================================================
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredDoorId = null;

    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;

      const sp = scrollRef?.current ?? 0;
      if (sp > 0.34 && sp < 0.63 && !openDoorRef.current) {
        pointer.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(doorClickTargets, false);
        const hitId = hits[0]?.object?.userData?.doorId ?? null;
        document.body.style.cursor = hitId ? 'pointer' : '';
        if (hitId !== hoveredDoorId) {
          hoveredDoorId = hitId;
          window.dispatchEvent(
            new CustomEvent('amir:hq-door-hover', { detail: { id: hitId } })
          );
        }
      } else if (document.body.style.cursor === 'pointer') {
        document.body.style.cursor = '';
      }
    };

    const onClick = (e) => {
      const sp = scrollRef?.current ?? 0;
      if (sp <= 0.34 || sp >= 0.63 || openDoorRef.current) return;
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
    const tmpProj = new THREE.Vector3();

    let smoothSp = 0;
    let lastFlipRendered = -1;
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
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const aspect = vw / Math.max(1, vh);
      const isPhonePortrait = vw < 560 && aspect < 0.78;
      const narrow = vw < 920 || aspect < 0.9;
      const isAr = langRef.current === 'ar';

      mouse.x += (mouse.tx - mouse.x) * 0.055;
      mouse.y += (mouse.ty - mouse.y) * 0.055;

      const rawSp = clamp01(scrollRef?.current ?? 0);
      smoothSp += (rawSp - smoothSp) * 0.105;
      const sp = smoothSp;

      // ---------------------------------------------------------------------
      // PHOTOREALISTIC VOLUMETRIC CLOUD PASS BETWEEN EARTH ORBIT & STUDIO HQ
      // ---------------------------------------------------------------------
      const cloudIn = smoothstep(0.24, 0.325, sp);
      const cloudOut = 1 - smoothstep(0.325, 0.41, sp);
      const cloudAlpha = Math.max(0, Math.min(0.96, cloudIn * cloudOut * 1.18));
      if (cloudVeilRef.current) {
        cloudVeilRef.current.style.opacity = cloudAlpha.toFixed(3);
      }

      // ---------------------------------------------------------------------
      // ACT 1: GENUINE NASA 2K PLANET EARTH -> DIVE STRAIGHT INTO CAIRO, EGYPT
      // ---------------------------------------------------------------------
      const inSpace = sp < 0.345;
      spaceGroup.visible = inSpace;
      hqGroup.visible = !inSpace;

      if (inSpace) {
        // Space lighting profile
        sunKey.intensity = 1.5;
        hemi.intensity = 0.48;
        hqWarmMain.intensity = 0.0;
        deskReadingLamp.intensity = 0.0;
        const diveT = smoothstep(0.14, 0.335, sp);

        // Position real Planet Earth cleanly behind the Lanyard side, then center into Cairo on dive!
        const baseEarthX = narrow ? 0 : isAr ? -2.35 : 2.35;
        earthGroup.position.x = baseEarthX * (1 - diveT);
        earthGroup.position.y = (narrow ? 0.45 : -0.04) * (1 - diveT) - diveT * 0.15;

        // Exact Egypt / Nile Delta / Red Sea & Gulf alignment (-2.00 rad) with slow breathing
        const cairoRotY = -2.02;
        const idleRotY = cairoRotY + Math.sin(t * 0.16) * 0.16;
        earthGroup.rotation.y = idleRotY * (1 - diveT) + cairoRotY * diveT;
        earthGroup.rotation.x = 0.38 * (1 - diveT) + 0.48 * diveT;

        cloudMesh.rotation.y = t * 0.018;
        beaconRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.32);
        starField.rotation.y = t * 0.008;

        // Physically dive camera straight down into Cairo on NASA Earth!
        const startZ = narrow ? 10.6 : 8.5;
        const endZ = 2.52;
        goalCam.set(
          mouse.x * 0.35 * (1 - diveT),
          0.22 * (1 - diveT) + diveT * 0.2 + mouse.y * 0.22 * (1 - diveT),
          startZ + (endZ - startZ) * diveT
        );
        goalLook.set(earthGroup.position.x * 0.3, earthGroup.position.y + diveT * 0.18, 0);

        onBookRegionsRef.current?.({
          inBook: false,
          flipT: 0,
          showreel: null,
          phone: null,
        });
      } else {
        // -------------------------------------------------------------------
        // ACT 2: REAL STUDIO HQ (3 SWINGING GLASS DOORS + WALNUT DESK & BOOK)
        // ACT 3 & 4: DIVE OVER DESK -> OPEN REAL LEATHER BOOK -> CURL 3D PAGES!
        // -------------------------------------------------------------------
        const arriveT = smoothstep(0.345, 0.44, sp);
        const bookDiveT = smoothstep(0.56, 0.69, sp);
        const coverOpenT = smoothstep(0.58, 0.69, sp);
        const flipT = smoothstep(0.78, 0.91, sp);

        // Dynamically grade architectural studio lighting vs balanced zero-glare book reading light!
        sunKey.intensity = 0.42 * (1 - bookDiveT) + 0.28 * bookDiveT;
        hemi.intensity = 0.46 * (1 - bookDiveT) + 0.62 * bookDiveT;
        hqWarmMain.intensity = 2.4 * (1 - bookDiveT) + 0.75 * bookDiveT;
        deskReadingLamp.intensity = 1.55 * (1 - bookDiveT) + 1.05 * bookDiveT;

        // Animate the 3 Real Glass & Bronze Studio Doors (physical 3D swing + interior room lighting!)
        let doorFocusX = 0;
        hqDoors.forEach((d) => {
          const isHov = hoveredDoorId === d.id;
          const isOpen = openDoorRef.current === d.id;
          const targetRot = isOpen ? -1.24 : isHov ? -0.48 : 0;
          d.hingePivot.rotation.y += (targetRot - d.hingePivot.rotation.y) * 0.12;
          d.accentMat.emissiveIntensity +=
            ((isHov || isOpen ? 1.85 : 0.75) - d.accentMat.emissiveIntensity) * 0.12;
          const targetBrightness = isHov || isOpen ? 1.0 : 0.76;
          d.roomMat.color.r += (targetBrightness - d.roomMat.color.r) * 0.12;
          d.roomMat.color.g += (targetBrightness - d.roomMat.color.g) * 0.12;
          d.roomMat.color.b += (targetBrightness - d.roomMat.color.b) * 0.12;
          if (isOpen) doorFocusX = d.x * 0.35;
          else if (isHov) doorFocusX = d.x * 0.14;
        });

        // Animate Real 3D Leather Book Opening on the Walnut Desk!
        // When closed: centered at +PW/2 so closed book sits dead-center on desk.
        // As leather cover opens: slides smoothly to x=0 so open spine is dead-center!
        bookGroup.position.x = PW * 0.5 * (1 - coverOpenT);
        frontCoverPivot.rotation.z = -coverOpenT * Math.PI * 0.992;
        frontCoverPivot.position.y = 0.128 * (1 - smoothstep(0.4, 0.95, coverOpenT)) + 0.016 * smoothstep(0.4, 0.95, coverOpenT);

        // Right paper block (Page 1A) rises into view cleanly underneath the swinging cover
        const showOpenSpread = coverOpenT > 0.32;
        rightBlockGroup.visible = showOpenSpread;
        turningLeafGroup.visible = showOpenSpread;
        if (showOpenSpread) {
          const stackGrow = smoothstep(0.32, 0.68, coverOpenT);
          rightBlockGroup.scale.y = Math.max(0.05, stackGrow);
        }

        // PHYSICALLY BEND & CURL THE 3D TURNING PAPER PAGE LIVE ON SCROLL!
        if (showOpenSpread && Math.abs(flipT - lastFlipRendered) > 0.0004) {
          lastFlipRendered = flipT;
          deformTurningPage(frontLeafGeo, PW, PH, SEG_X, SEG_Z, flipT, 0.003);
          deformTurningPage(backLeafGeo, PW, PH, SEG_X, SEG_Z, flipT, 0.0);
        }

        // Camera Framing:
        // 1) HQ View: Auto-scales distance by aspect ratio so ALL 3 real glass doors & overhead signs
        //    fit 100% side-by-side cleanly on Desktop, Split-Pane, Tablet, AND Mobile!
        const tanHalfFov = Math.tan((22 * Math.PI) / 180);
        const minHqDistForDoors = 9.4 / (2 * tanHalfFov * Math.max(0.42, aspect)) - 4.2;
        const baseHqCamZ = Math.max(9.2, Math.min(18.5, minHqDistForDoors));
        const hqCamZ = baseHqCamZ + (1 - arriveT) * 2.0;
        const hqCamY = (isPhonePortrait ? 1.45 : 1.55) + (1 - arriveT) * 0.8;
        const hqLookY = isPhonePortrait ? 0.25 : 0.15;
        const hqLookZ = -2.4;

        // 2) Exact Dual Height+Width Trigonometric Book Framing:
        // Desktop / Laptop / Split-Pane (>=560px): ALWAYS centers full 2-page open book with
        //   100% of all 4 corners visible between top book bar & bottom incoming call banner!
        // True Portrait Phone (<560px): cleanly frames active page full-width & glides across spine on turn!
        const fullBookW = PW * 2.16;
        const fullBookH = PH * 1.14;
        const dForHeight = fullBookH / 0.70 / (2 * tanHalfFov);
        const dForWidth = fullBookW / 0.88 / (2 * tanHalfFov * Math.max(0.5, aspect));
        const desktopD = Math.max(dForHeight, dForWidth);

        const mobileDForH = (PH * 1.18) / 0.66 / (2 * tanHalfFov);
        const mobileDForW = (PW * 1.12) / 0.90 / (2 * tanHalfFov * Math.max(0.38, aspect));
        const mobileD = Math.max(mobileDForH, mobileDForW);

        const activeD = isPhonePortrait ? mobileD : desktopD;
        const mobileTrackX = PW * 0.5 * (1 - flipT) - PW * 0.5 * flipT;

        const bookCamX = isPhonePortrait ? mobileTrackX : 0;
        const bookCamY = -0.68 + activeD * 0.992;
        const bookCamZ = 1.40 + activeD * 0.125;

        const bookLookX = isPhonePortrait ? mobileTrackX : 0;
        const bookLookY = -0.68;
        const bookLookZ = 1.40;

        const camX =
          (doorFocusX + mouse.x * (narrow ? 0.14 : 0.42)) * (1 - bookDiveT) +
          (bookCamX + mouse.x * (narrow ? 0.02 : 0.07)) * bookDiveT;
        const camY =
          hqCamY * (1 - bookDiveT) +
          bookCamY * bookDiveT +
          mouse.y * 0.18 * (1 - bookDiveT);
        const camZ = hqCamZ * (1 - bookDiveT) + bookCamZ * bookDiveT;

        goalCam.set(camX, camY, camZ);
        goalLook.set(
          doorFocusX * 0.42 * (1 - bookDiveT) + bookLookX * bookDiveT,
          hqLookY * (1 - bookDiveT) + bookLookY * bookDiveT,
          hqLookZ * (1 - bookDiveT) + bookLookZ * bookDiveT
        );

        // Emit pixel-exact 3D-projected page rectangles for diegetic Showreel click & Interactive Phone!
        if (onBookRegionsRef.current) {
          if (bookDiveT > 0.78 && showOpenSpread) {
            bookGroup.updateMatrixWorld(true);
            const showreelRect =
              flipT < 0.14
                ? projectLocalRect(bookGroup, showreelCorners, camera, vw, vh, tmpProj)
                : null;
            const phoneRect =
              flipT > 0.84
                ? projectLocalRect(bookGroup, phoneCorners, camera, vw, vh, tmpProj)
                : null;
            onBookRegionsRef.current({
              inBook: true,
              flipT,
              showreel: showreelRect,
              phone: phoneRect,
            });
          } else {
            onBookRegionsRef.current({
              inBook: false,
              flipT,
              showreel: null,
              phone: null,
            });
          }
        }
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
      document.body.style.cursor = '';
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
