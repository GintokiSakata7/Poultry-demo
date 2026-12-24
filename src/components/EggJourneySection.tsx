import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { ArrowDown, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateVariantPricing } from '../utils/pricingEngine';

gsap.registerPlugin(ScrollTrigger);

interface StoryChapter {
  index: number;
  code: string;
  title: string;
  headline: string;
  body: string;
  detail: string;
  targetProgress: number;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: 0,
    code: '01 · THE NEST',
    title: 'Scene 1 — The Nest',
    headline: 'Laid in dry oat straw, left undisturbed.',
    body: 'Continuing straight from our cedar laying box, the warm speckled egg rests in woven golden oat straw with its natural bloom intact.',
    detail: 'Morning gather · Cedar nest box',
    targetProgress: 0.2,
  },
  {
    index: 1,
    code: '02 · THE JOURNEY',
    title: 'Scene 2 — The Journey',
    headline: 'Unwashed cuticle. Hand-lifted into morning air.',
    body: 'Rather than rushing eggs through harsh washers, each warm shell cools gently in open air as it moves from coop to sorting bench.',
    detail: 'Natural matte shell · Intact pores',
    targetProgress: 0.4,
  },
  {
    index: 2,
    code: '03 · QUALITY & CARE',
    title: 'Scene 3 — Quality & Care',
    headline: 'Warm-beam candled one shell at a time.',
    body: 'Focused golden light checks shell density, interior clarity, and tight air cells before any egg earns a place in a carton.',
    detail: 'Candling pass · Grade verified',
    targetProgress: 0.6,
  },
  {
    index: 3,
    code: '04 · THE PACK',
    title: 'Scene 4 — The Pack',
    headline: 'Seated cleanly into molded unbleached pulp.',
    body: 'Blunt end up in cushioned fiber pockets so every shell stays protected from the packing table to morning doorstep delivery.',
    detail: 'Molded fiber tray · Zero plastic foam',
    targetProgress: 0.78,
  },
  {
    index: 4,
    code: '05 · FARM TO TABLE',
    title: 'Scene 5 — From Farm to Table',
    headline: 'Ready for your morning skillet or pastry bench.',
    body: 'One continuous route from morning straw to table—available in 6-egg packs, family dozens, 30-egg trays, and 90-egg crates.',
    detail: 'Direct farm dispatch',
    targetProgress: 0.96,
  },
];

function createEggTextures() {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const grad = aCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#d28b60');
  grad.addColorStop(0.5, '#bc6f45');
  grad.addColorStop(1, '#9f5734');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 8 + Math.random() * 28;
    aCtx.fillStyle =
      Math.random() > 0.5 ? 'rgba(228, 165, 120, 0.06)' : 'rgba(116, 56, 28, 0.05)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.5 + Math.random() * 1.9;
    const isLight = Math.random() > 0.85;
    aCtx.fillStyle = isLight
      ? `rgba(245, 214, 188, ${0.18 + Math.random() * 0.22})`
      : `rgba(74, 34, 18, ${0.2 + Math.random() * 0.42})`;
    aCtx.beginPath();
    aCtx.ellipse(
      x,
      y,
      r,
      r * (0.8 + Math.random() * 0.45),
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    aCtx.fill();
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.random() > 0.35 ? 114 : 142;
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(x, y, 1.2, 1.2);
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;

  return { albedoTex, bumpTex };
}

function createWovenStrawBedTexture() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const rad = ctx.createRadialGradient(512, 512, 40, 512, 512, 560);
  rad.addColorStop(0, '#5f4324');
  rad.addColorStop(0.55, '#46301b');
  rad.addColorStop(1, '#261b12');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  const tones = ['#c99a46', '#e2bc6b', '#a97b32', '#edd28e', '#8e6525'];
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const dx = x - 512;
    const dy = y - 512;
    const angle = Math.atan2(dy, dx) + Math.PI * 0.5 + (Math.random() - 0.5) * 1.4;
    const len = 55 + Math.random() * 125;

    ctx.strokeStyle = tones[i % tones.length];
    ctx.globalAlpha = 0.25 + Math.random() * 0.5;
    ctx.lineWidth = 1.6 + Math.random() * 3.4;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
    ctx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const hollow = ctx.createRadialGradient(512, 512, 24, 512, 512, 175);
  hollow.addColorStop(0, 'rgba(18, 12, 8, 0.78)');
  hollow.addColorStop(1, 'rgba(18, 12, 8, 0)');
  ctx.fillStyle = hollow;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCedarPlankTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) {
    ctx.strokeStyle = 'rgba(15, 10, 6, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const y = Math.random() * 512;
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(84, 60, 40, 0.35)' : 'rgba(22, 15, 10, 0.35)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(14, 10, 8, 0.72)');
  grad.addColorStop(0.55, 'rgba(14, 10, 8, 0.28)');
  grad.addColorStop(1, 'rgba(14, 10, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createCartonLidTexture(brandName: string) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#cfc1a6';
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(90, 74, 52, 0.08)' : 'rgba(245, 240, 226, 0.14)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = '#20392D';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 928, 416);

  ctx.fillStyle = '#20392D';
  ctx.textAlign = 'center';
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText(brandName, 512, 226);

  ctx.fillStyle = '#4f483b';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('PASTURE-LAID BROWN EGGS · GRADE CHECKED DAILY', 512, 286);

  ctx.fillStyle = '#8b5c2b';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('MOLDED UNBLEACHED FIBER · 6 COUNT', 512, 344);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEggGeometry(): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI;
    const asymmetry = 1 + 0.16 * Math.cos(angle);
    const radius = 0.58 * Math.sin(angle) * asymmetry;
    const y = -0.82 * Math.cos(angle);
    points.push(new THREE.Vector2(Math.max(0, radius), y));
  }
  const geo = new THREE.LatheGeometry(points, 96);
  geo.computeVertexNormals();
  return geo;
}

function createNestBedGeometry(): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(5.8, 5.4, 48, 48);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.sqrt(x * x + z * z);
    const depression = -0.32 * Math.exp(-(r * r) / 0.95);
    const rimMound = 0.16 * Math.exp(-Math.pow(r - 1.55, 2) / 0.65);
    pos.setY(i, -0.28 + depression + rimMound);
  }
  geo.computeVertexNormals();
  return geo;
}

export function EggJourneySection() {
  const { state, addToCart, formatPrice } = useStore();
  const { content } = state;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const heroPlatesRef = useRef<HTMLDivElement | null>(null);
  const heroForegroundRef = useRef<HTMLDivElement | null>(null);
  const journeyHudRef = useRef<HTMLDivElement | null>(null);
  const progressBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeChapterRef = useRef<number>(0);
  const inJourneyHudRef = useRef<boolean>(false);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [heroStage, setHeroStage] = useState<'nest' | 'laid' | 'egg'>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'laid'
      : 'nest'
  );
  const [activeScene, setActiveScene] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [inJourneyHud, setInJourneyHud] = useState(false);
  const timerIdsRef = useRef<number[]>([]);

  const heroEggProduct =
    state.products.find((p) => p.id === 'prod-farm-eggs' && p.enabled) ??
    state.products.find((p) => p.productType === 'egg' && p.enabled) ??
    state.products[0];

  const featuredPackVariant =
    heroEggProduct?.variants.find((v) => v.unitMultiplier === 6 && v.enabled) ??
    heroEggProduct?.variants.find((v) => v.enabled);

  const packPricing =
    heroEggProduct && featuredPackVariant
      ? calculateVariantPricing(heroEggProduct, featuredPackVariant, 1, state.promotions)
      : null;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setHeroStage('laid');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const t1 = window.setTimeout(() => setHeroStage('laid'), 2800);
    const t2 = window.setTimeout(() => setHeroStage('egg'), 7200);
    timerIdsRef.current = [t1, t2];
    return () => {
      timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion]);

  const jumpToJourneyProgress = (targetP: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * targetP;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    const isMobile = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgNest = new THREE.Color('#181915');
    const bgInspect = new THREE.Color('#16231c');
    const bgPack = new THREE.Color('#20392D');
    const bgCream = new THREE.Color('#F5F2E9');
    const scratchBg = new THREE.Color();
    const scratchLook = new THREE.Vector3();
    const scratchHover = new THREE.Vector3();
    const scratchTarget = new THREE.Vector3();
    const scratchEuler = new THREE.Euler();

    scene.fog = new THREE.FogExp2('#181915', 0.032);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 44 : 34,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      50
    );

    const hemiLight = new THREE.HemisphereLight('#fff6e5', '#2a2f24', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffe4ba', 2.45);
    keyLight.position.set(3.6, 5.4, 3.6);
    keyLight.castShadow = true;
    const shadowRes = isMobile ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 3.8;
    keyLight.shadow.camera.top = 3.8;
    keyLight.shadow.camera.bottom = -3.8;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.03;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#e3ecd2', 1.05);
    rimLight.position.set(-3.8, 2.6, -3.2);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight('#f4a336', 0, 5.5, 1.45);
    scene.add(candleLight);

    // Floating sunlit dust motes
    const moteCount = isMobile ? 40 : 85;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 6.5;
      motePositions[i * 3 + 1] = (Math.random() - 0.3) * 3.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#f2ca7e',
      size: 0.028,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Hero Egg
    const { albedoTex, bumpTex } = createEggTextures();
    const eggMat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      bumpMap: bumpTex,
      bumpScale: 0.0045,
      roughness: 0.64,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
      emissive: new THREE.Color('#df7922'),
      emissiveIntensity: 0,
    });

    const eggGeo = createEggGeometry();
    const heroEgg = new THREE.Mesh(eggGeo, eggMat);
    heroEgg.castShadow = true;
    heroEgg.receiveShadow = false;
    scene.add(heroEgg);

    // Soft grounded contact shadow
    const contactTex = createSoftShadowTexture();
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const contactGeo = new THREE.PlaneGeometry(1.7, 1.3);
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI * 0.5;
    contactShadow.position.set(0, -0.57, 0);

    // SCENE 1 PROPS: Cedar Nest Box Enclosure + Woven Straw Bed + Tangential Stalks
    const nestGroup = new THREE.Group();
    const strawBedTex = createWovenStrawBedTexture();
    const cedarPlankTex = createCedarPlankTexture();

    const strawBedMat = new THREE.MeshStandardMaterial({
      map: strawBedTex,
      roughness: 0.94,
      transparent: true,
      opacity: 0,
    });
    const plankMat = new THREE.MeshStandardMaterial({
      map: cedarPlankTex,
      roughness: 0.9,
      transparent: true,
      opacity: 0,
    });

    const nestBedGeo = createNestBedGeometry();
    const nestBedMesh = new THREE.Mesh(nestBedGeo, strawBedMat);
    nestBedMesh.receiveShadow = true;
    nestGroup.add(nestBedMesh);
    nestGroup.add(contactShadow);

    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.1, 0.16), plankMat);
    wallBack.position.set(0, 0.45, -2.78);
    wallBack.receiveShadow = true;
    nestGroup.add(wallBack);

    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 5.8), plankMat);
    wallLeft.position.set(-2.98, 0.45, 0);
    wallLeft.receiveShadow = true;
    nestGroup.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 5.8), plankMat);
    wallRight.position.set(2.98, 0.45, 0);
    wallRight.receiveShadow = true;
    nestGroup.add(wallRight);

    const strawPalette = ['#ddb45e', '#c6953b', '#ead08a', '#ab7d30'];
    const strawMats = strawPalette.map(
      (col) =>
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.84,
          transparent: true,
          opacity: 0,
        })
    );

    const stalkGeo = new THREE.CylinderGeometry(0.011, 0.008, 1, 5);
    const stalkCount = isMobile ? 80 : 145;
    for (let i = 0; i < stalkCount; i++) {
      const theta = (i / stalkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const dist = 0.72 + Math.random() * 1.35;
      const px = Math.cos(theta) * dist;
      const pz = Math.sin(theta) * dist;
      const bedY =
        -0.28 -
        0.32 * Math.exp(-(dist * dist) / 0.95) +
        0.16 * Math.exp(-Math.pow(dist - 1.55, 2) / 0.65);

      const length = 0.8 + Math.random() * 1.2;
      const stalk = new THREE.Mesh(stalkGeo, strawMats[i % strawMats.length]);
      stalk.scale.set(1, length, 1);
      stalk.position.set(px, bedY + 0.02 + Math.random() * 0.04, pz);

      const tangentYaw = -theta + (Math.random() - 0.5) * 0.9;
      const pitchTilt = Math.PI * 0.5 + (Math.random() - 0.5) * 0.22;
      stalk.rotation.order = 'YXZ';
      stalk.rotation.set(pitchTilt, tangentYaw, 0);
      stalk.castShadow = true;
      stalk.receiveShadow = true;
      nestGroup.add(stalk);
    }
    scene.add(nestGroup);

    // SCENE 3 PROPS: Dark-Forest & Brushed Brass Candling Pedestal
    const cradleGroup = new THREE.Group();
    const slateMat = new THREE.MeshStandardMaterial({
      color: '#20392D',
      roughness: 0.5,
      metalness: 0.18,
      transparent: true,
      opacity: 0,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#D69A36',
      roughness: 0.28,
      metalness: 0.82,
      transparent: true,
      opacity: 0,
    });
    const candleLensMat = new THREE.MeshBasicMaterial({
      color: '#ffbe5c',
      transparent: true,
      opacity: 0,
    });

    const cradleBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.22, 0.22, 56), slateMat);
    cradleBase.position.y = -1.16;
    cradleBase.receiveShadow = true;
    cradleGroup.add(cradleBase);

    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.034, 16, 56), brassMat);
    brassRing.rotation.x = Math.PI * 0.5;
    brassRing.position.y = -0.92;
    cradleGroup.add(brassRing);

    const candleLens = new THREE.Mesh(new THREE.CircleGeometry(0.39, 36), candleLensMat);
    candleLens.rotation.x = -Math.PI * 0.5;
    candleLens.position.y = -0.93;
    cradleGroup.add(candleLens);

    scene.add(cradleGroup);

    // SCENE 4 & 5 PROPS: Molded Pulp 6-Egg Carton with Visible Printed Inner Lid
    const cartonGroup = new THREE.Group();
    const pulpMat = new THREE.MeshStandardMaterial({
      color: '#cbbd9f',
      roughness: 0.9,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
    });
    const pulpInnerMat = new THREE.MeshStandardMaterial({
      color: '#9c8f76',
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0,
    });
    const lidMat = new THREE.MeshStandardMaterial({
      map: createCartonLidTexture(state.settings.brandName),
      roughness: 0.86,
      transparent: true,
      opacity: 0,
    });

    const trayBox = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.42, 1.84), pulpMat);
    trayBox.position.set(0, -0.52, 0);
    trayBox.castShadow = true;
    trayBox.receiveShadow = true;
    cartonGroup.add(trayBox);

    const deckGeo = new THREE.PlaneGeometry(2.58, 1.74);
    const deckMesh = new THREE.Mesh(deckGeo, pulpInnerMat);
    deckMesh.rotation.x = -Math.PI * 0.5;
    deckMesh.position.set(0, -0.305, 0);
    cartonGroup.add(deckMesh);

    const coneGeo = new THREE.ConeGeometry(0.16, 0.52, 16);
    for (const cx of [-0.42, 0.42]) {
      const cone = new THREE.Mesh(coneGeo, pulpMat);
      cone.position.set(cx, -0.18, 0);
      cone.castShadow = true;
      cartonGroup.add(cone);
    }

    const cupGeo = new THREE.CylinderGeometry(0.4, 0.31, 0.24, 28, 1, true);
    const slotCoords: Array<[number, number]> = [
      [-0.84, -0.44],
      [0, -0.44],
      [0.84, -0.44],
      [-0.84, 0.44],
      [0, 0.44],
      [0.84, 0.44],
    ];

    const sisterMaterials: THREE.MeshStandardMaterial[] = [];
    slotCoords.forEach(([sx, sz], idx) => {
      const cup = new THREE.Mesh(cupGeo, pulpMat);
      cup.position.set(sx, -0.22, sz);
      cartonGroup.add(cup);

      if (idx !== 4) {
        const sMat = eggMat.clone();
        sMat.transparent = true;
        sMat.opacity = 0;
        sMat.emissiveIntensity = 0;
        sisterMaterials.push(sMat);

        const sisterEgg = new THREE.Mesh(eggGeo, sMat);
        sisterEgg.scale.setScalar(0.56);
        sisterEgg.position.set(sx, -0.04, sz);
        sisterEgg.rotation.y = idx * 1.1;
        sisterEgg.castShadow = true;
        sisterEgg.receiveShadow = false;
        cartonGroup.add(sisterEgg);
      }
    });

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.31, -0.92);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 1.86), [
      pulpMat,
      pulpMat,
      pulpMat,
      lidMat,
      pulpMat,
      pulpMat,
    ]);
    lidMesh.position.set(0, 0.07, 0.93);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);
    lidPivot.rotation.x = -1.92;
    cartonGroup.add(lidPivot);
    scene.add(cartonGroup);

    const nestOpacityMats: THREE.Material[] = [
      strawBedMat,
      plankMat,
      contactMat,
      ...strawMats,
    ];
    const cradleOpacityMats: THREE.Material[] = [slateMat, brassMat, candleLensMat];
    const cartonOpacityMats: THREE.Material[] = [
      pulpMat,
      pulpInnerMat,
      lidMat,
      ...sisterMaterials,
    ];

    let targetProgress = 0;
    let currentProgress = 0;
    let rafId = 0;
    let isTicking = false;
    let lastTime = performance.now();

    const applySceneAtProgress = (t: number, timeSec: number) => {
      // Unified Smooth C1 Timeline:
      // 0.00 -> 0.16: Hero copy eases gently up & out while Hero nest photo dissolves seamlessly into the 3D Cedar Nest
      // 0.10 -> 1.00: Continuous 5-Scene Egg Journey without any position or rotation jumps
      const heroFade = 1 - THREE.MathUtils.smoothstep(t, 0.005, isMobile ? 0.14 : 0.12);
      const heroLift = THREE.MathUtils.smoothstep(t, 0.0, 0.14) * (isMobile ? 16 : -28);
      if (heroForegroundRef.current) {
        heroForegroundRef.current.style.opacity = String(heroFade);
        heroForegroundRef.current.style.transform = `translate3d(0, ${heroLift}px, 0)`;
        heroForegroundRef.current.style.pointerEvents = heroFade > 0.25 ? 'auto' : 'none';
      }

      const photoFade = 1 - THREE.MathUtils.smoothstep(t, isMobile ? 0.02 : 0.03, isMobile ? 0.22 : 0.2);
      const photoZoom = 1 + THREE.MathUtils.smoothstep(t, 0.0, 0.22) * (isMobile ? 0.07 : 0.1);
      if (heroPlatesRef.current) {
        heroPlatesRef.current.style.opacity = String(photoFade);
        heroPlatesRef.current.style.transform = `scale(${photoZoom})`;
      }

      const hudIn = THREE.MathUtils.smoothstep(t, 0.1, 0.2);
      if (journeyHudRef.current) {
        journeyHudRef.current.style.opacity = String(hudIn);
        journeyHudRef.current.style.transform = `translate3d(0, ${(1 - hudIn) * 16}px, 0)`;
      }
      const hudActive = t >= 0.11;
      if (hudActive !== inJourneyHudRef.current) {
        inJourneyHudRef.current = hudActive;
        setInJourneyHud(hudActive);
      }

      // Normalize 3D journey phase u across [0.06 -> 1.00]
      const u3d = THREE.MathUtils.clamp((t - 0.06) / 0.94, 0, 1);

      const xFocus = isMobile ? 0 : 0.78;
      const mobileLift = THREE.MathUtils.smoothstep(u3d, 0.58, 0.88) * 0.24;
      const yBias = isMobile ? 0.48 + mobileLift : -0.04;

      motes.rotation.y = timeSec * 0.035;
      motes.position.y = Math.sin(timeSec * 0.45) * 0.08;
      moteMat.opacity = 0.32 * THREE.MathUtils.smoothstep(t, 0.02, 0.16);

      if (u3d < 0.42) {
        scratchBg.copy(bgNest).lerp(bgInspect, THREE.MathUtils.clamp((u3d - 0.18) / 0.24, 0, 1));
      } else if (u3d < 0.78) {
        scratchBg.copy(bgInspect).lerp(bgPack, THREE.MathUtils.clamp((u3d - 0.42) / 0.36, 0, 1));
      } else {
        scratchBg.copy(bgPack).lerp(bgCream, THREE.MathUtils.clamp((u3d - 0.78) / 0.2, 0, 1));
      }

      const bgAlpha = THREE.MathUtils.smoothstep(t, 0.03, 0.19);
      renderer.setClearColor(scratchBg, bgAlpha);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scratchBg);
        scene.fog.density = THREE.MathUtils.lerp(
          0.032,
          0.006,
          THREE.MathUtils.clamp((u3d - 0.62) / 0.34, 0, 1)
        );
      }

      // Hero Egg fades smoothly in as Hero Nest photo dissolves out
      eggMat.opacity = THREE.MathUtils.smoothstep(t, 0.04, 0.18);

      // 1. Nest
      const nestIn = THREE.MathUtils.smoothstep(t, 0.04, 0.18);
      const nestFadeOut = 1 - THREE.MathUtils.smoothstep(u3d, 0.2, 0.38);
      const nestVisOpacity = Math.min(nestIn, nestFadeOut);
      nestGroup.visible = nestVisOpacity > 0.01;
      nestGroup.position.set(
        xFocus,
        yBias - THREE.MathUtils.smoothstep(u3d, 0.2, 0.4) * 1.25,
        0
      );
      contactMat.opacity = nestVisOpacity * 0.85;
      nestOpacityMats.forEach((m) => {
        if (m !== contactMat) m.opacity = nestVisOpacity;
      });

      // 2. Inspection Cradle
      const cradleIn = THREE.MathUtils.smoothstep(u3d, 0.34, 0.47);
      const cradleOut = 1 - THREE.MathUtils.smoothstep(u3d, 0.56, 0.67);
      const cradleOpacity = Math.min(cradleIn, cradleOut);
      cradleGroup.visible = cradleOpacity > 0.01;
      cradleGroup.position.set(
        xFocus,
        yBias +
          THREE.MathUtils.lerp(-1.15, 0.12, cradleIn) -
          THREE.MathUtils.smoothstep(u3d, 0.56, 0.69) * 1.25,
        0
      );
      cradleOpacityMats.forEach((m) => {
        m.opacity = cradleOpacity;
      });

      const candlePeak =
        THREE.MathUtils.smoothstep(u3d, 0.38, 0.49) * (1 - THREE.MathUtils.smoothstep(u3d, 0.56, 0.65));
      candleLight.position.set(xFocus, yBias - 0.56, -0.18);
      candleLight.intensity = candlePeak * 7.2;
      eggMat.emissiveIntensity = candlePeak * 0.46;

      // 3. Carton Glide & Display Hinge
      const packIn = THREE.MathUtils.smoothstep(u3d, 0.6, 0.74);
      cartonGroup.visible = packIn > 0.01;
      const cartonY = yBias + THREE.MathUtils.lerp(-1.95, -0.08, packIn);
      const cartonRotY = THREE.MathUtils.lerp(
        -0.36,
        isMobile ? -0.24 : -0.42,
        THREE.MathUtils.smoothstep(u3d, 0.8, 1)
      );
      const cartonRotX = THREE.MathUtils.lerp(
        0.22,
        0.32,
        THREE.MathUtils.smoothstep(u3d, 0.8, 1)
      );
      cartonGroup.position.set(xFocus, cartonY, 0);
      cartonGroup.rotation.set(cartonRotX, cartonRotY, 0);
      cartonOpacityMats.forEach((m) => {
        m.opacity = packIn;
      });

      const lidClose = THREE.MathUtils.smoothstep(u3d, 0.82, 0.96);
      lidPivot.rotation.x = THREE.MathUtils.lerp(-1.92, -1.24, lidClose);

      // 4. Single C1-Continuous Hero Egg Trajectory (zero teleportation or velocity snaps across [0, 1])
      const riseToStand = THREE.MathUtils.smoothstep(u3d, 0.05, 0.28);
      const dipToCandle = THREE.MathUtils.smoothstep(u3d, 0.4, 0.54);
      const liftToCarton = THREE.MathUtils.smoothstep(u3d, 0.56, 0.72);
      const dropInPocket = THREE.MathUtils.smoothstep(u3d, 0.72, 0.87);

      // Continuous vertical & Z path: -0.18 -> +0.16 (stand) -> -0.06 (candle) -> +0.86 (hover) -> pocket
      const basePosY =
        yBias -
        0.18 +
        riseToStand * 0.34 -
        dipToCandle * 0.22 +
        liftToCarton * 0.92;
      scratchHover.set(xFocus, basePosY, liftToCarton * 0.26);

      scratchEuler.set(cartonRotX, cartonRotY, 0);
      scratchTarget.set(0, -0.04, 0.44).applyEuler(scratchEuler).add(cartonGroup.position);

      heroEgg.position.lerpVectors(scratchHover, scratchTarget, dropInPocket);

      // Continuous scale: 0.80 (nest) -> 0.86 (stand) -> 0.78 (candle) -> 0.56 (carton pocket)
      const eggScale =
        0.8 +
        riseToStand * 0.06 -
        dipToCandle * 0.08 -
        THREE.MathUtils.smoothstep(u3d, 0.62, 0.84) * 0.22;
      heroEgg.scale.setScalar(eggScale);

      // Continuous rotation across all 5 scenes
      const standYaw = 0.25 + u3d * Math.PI * 2.2;
      heroEgg.rotation.set(
        THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(0.14, 0.04, riseToStand),
          cartonRotX,
          dropInPocket
        ),
        THREE.MathUtils.lerp(standYaw, cartonRotY, dropInPocket),
        THREE.MathUtils.lerp(Math.PI * 0.43, 0, riseToStand)
      );

      // Continuous Camera Sweep
      const camZoomIn = THREE.MathUtils.smoothstep(u3d, 0.0, 0.32);
      const camPullMid = THREE.MathUtils.smoothstep(u3d, 0.42, 0.68);
      const camPullEnd = THREE.MathUtils.smoothstep(u3d, 0.7, 0.95);

      const camZ =
        (isMobile ? 5.3 : 4.45) -
        camZoomIn * (isMobile ? 0.45 : 0.55) +
        camPullMid * (isMobile ? 0.85 : 0.45) +
        camPullEnd * (isMobile ? 2.95 : 1.1);
      const camY =
        1.42 -
        THREE.MathUtils.smoothstep(u3d, 0.04, 0.48) * 0.72 +
        THREE.MathUtils.smoothstep(u3d, 0.62, 0.95) * 1.15;

      camera.position.set(isMobile ? 0 : -0.1, camY, camZ);
      scratchLook.set(isMobile ? 0 : 0.36, isMobile ? 0.22 : 0.02, 0);
      camera.lookAt(scratchLook);

      if (percentTextRef.current) {
        percentTextRef.current.textContent = `${Math.round(u3d * 100)}%`;
      }
      const chapterIdx = u3d < 0.2 ? 0 : u3d < 0.42 ? 1 : u3d < 0.64 ? 2 : u3d < 0.84 ? 3 : 4;
      const isLightEnd = u3d > 0.86;
      progressBarRefs.current.forEach((bar, i) => {
        if (!bar) return;
        bar.style.width = i === chapterIdx ? '32px' : '12px';
        bar.style.backgroundColor =
          i === chapterIdx
            ? '#D69A36'
            : i < chapterIdx
              ? isLightEnd
                ? 'rgba(32, 57, 45, 0.75)'
                : 'rgba(245, 242, 233, 0.75)'
              : isLightEnd
                ? 'rgba(32, 57, 45, 0.22)'
                : 'rgba(245, 242, 233, 0.22)';
      });

      if (chapterIdx !== activeChapterRef.current) {
        activeChapterRef.current = chapterIdx;
        setActiveScene(chapterIdx);
      }

      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.00018) {
        currentProgress = targetProgress;
        applySceneAtProgress(currentProgress, now * 0.001);
        isTicking = false;
        return;
      }
      // Silky spring damping tuned slightly snappier on mobile touch drags
      const alpha = 1 - Math.exp(-(isMobile ? 6.8 : 5.8) * dt);
      currentProgress += diff * alpha;
      applySceneAtProgress(currentProgress, now * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const ensureTicking = () => {
      if (isTicking) return;
      isTicking = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    applySceneAtProgress(0, 0);

    const normalizer = isMobile
      ? ScrollTrigger.normalizeScroll({ allowNestedScroll: true })
      : undefined;

    const gsapCtx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: isMobile ? '+=215%' : '+=360%',
        pin: true,
        anticipatePin: 1,
        fastScrollEnd: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          targetProgress = self.progress;
          ensureTicking();
        },
      });
      scrollTriggerRef.current = st;
    }, section);

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applySceneAtProgress(currentProgress, performance.now() * 0.001);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      scrollTriggerRef.current = null;
      normalizer?.kill();
      gsapCtx.revert();
      albedoTex.dispose();
      bumpTex.dispose();
      strawBedTex.dispose();
      cedarPlankTex.dispose();
      contactTex.dispose();
      eggGeo.dispose();
      eggMat.dispose();
      nestBedGeo.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      stalkGeo.dispose();
      strawMats.forEach((m) => m.dispose());
      strawBedMat.dispose();
      plankMat.dispose();
      slateMat.dispose();
      brassMat.dispose();
      candleLensMat.dispose();
      pulpMat.dispose();
      pulpInnerMat.dispose();
      lidMat.dispose();
      deckGeo.dispose();
      sisterMaterials.forEach((m) => m.dispose());
      coneGeo.dispose();
      cupGeo.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, state.settings.brandName]);

  const chapter = STORY_CHAPTERS[activeScene] ?? STORY_CHAPTERS[0];
  const isLightEnd = activeScene >= 4;

  const handleQuickAddPack = () => {
    if (!heroEggProduct || !featuredPackVariant) return;
    addToCart(heroEggProduct.id, featuredPackVariant.id, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  // Accessible static fallback when prefers-reduced-motion is enabled
  if (reducedMotion) {
    return (
      <>
        <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#181B17] text-[#F5F2E9] flex items-end lg:items-center">
          <img
            src="/images/hero/hero-hen-nest-2.webp"
            alt="Heritage hen beside a single freshly laid egg in straw"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-[70%_35%] sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161914]/92 via-[#161914]/55 to-transparent lg:bg-gradient-to-r lg:from-[#161914]/92 lg:via-[#161914]/60 lg:to-transparent" />
          <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 pt-24 pb-12">
            <div className="max-w-[600px]">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E6D4B0] mb-4">
                {content.heroEyebrow}
              </p>
              <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.04] mb-5">
                {content.heroHeadline}
              </h1>
              <p className="text-base text-[#E3DEC9] mb-8">{content.heroSubheadline}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#egg-journey"
                  className="px-6 py-3.5 bg-[#D69A36] text-[#22241F] text-xs font-semibold tracking-[0.12em] uppercase rounded-sm"
                >
                  {content.heroPrimaryCta}
                </a>
                <Link
                  to="/shop"
                  className="px-6 py-3.5 border border-[#F5F2E9]/45 text-[#F5F2E9] text-xs font-semibold tracking-[0.12em] uppercase rounded-sm"
                >
                  {content.heroSecondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section
          id="egg-journey"
          className="py-20 px-5 sm:px-8 lg:px-14 bg-[#20392D] text-[#F5F2E9]"
        >
          <div className="max-w-[1380px] mx-auto">
            <div className="max-w-2xl mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D69A36] mb-3">
                One Egg, One Journey
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-tight">
                From cedar nest straw to your morning table.
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {STORY_CHAPTERS.map((step, i) => {
                const stepImg = [
                  '/images/hero/hero-egg-closeup.webp',
                  '/images/process/process-collect.webp',
                  '/images/process/process-inspect.webp',
                  '/images/process/process-pack.webp',
                  '/images/products/eggs-farm.webp',
                ][i];
                return (
                  <article
                    key={step.code}
                    className="border border-[#F5F2E9]/15 bg-[#192D23] p-4 rounded-sm flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={stepImg}
                        alt={step.title}
                        className="w-full aspect-[4/3] object-cover mb-4 rounded-sm"
                      />
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#D69A36] mb-1.5">
                        {step.code}
                      </p>
                      <h3 className="font-editorial text-lg mb-2">{step.headline}</h3>
                      <p className="text-xs text-[#E3DEC9]/85 leading-relaxed">{step.body}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <section
      id="egg-journey"
      ref={sectionRef}
      aria-label="Field and Flock Hero and Egg Journey"
      className="relative w-full h-[100svh] overflow-hidden bg-[#181915] select-none"
    >
      {/* Layer 1: Continuous 3-Plate Photorealistic Hero Nest Sequence */}
      <div
        ref={heroPlatesRef}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[64%] md:h-full md:inset-0 overflow-hidden pointer-events-none origin-center will-change-transform bg-[#181915]"
      >
        <img
          src="/images/hero/hero-hen-nest-1.webp"
          alt="Heritage brown hen settled in sunlit golden straw inside a cedar nest box"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className={`absolute inset-0 w-full h-full object-cover object-[66%_52%] md:object-center transition-all duration-[2800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            heroStage === 'nest' ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-[1.05]'
          }`}
        />
        <img
          src="/images/hero/hero-hen-nest-2.webp"
          alt="The same heritage hen stepping aside to reveal a single freshly laid brown egg"
          loading="eager"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-[64%_55%] md:object-center transition-all duration-[2800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            heroStage === 'laid' ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-[1.05]'
          }`}
        />
        <img
          src="/images/hero/hero-egg-closeup.webp"
          alt="Close-up of that single warm speckled brown egg resting in sunlit straw"
          loading="eager"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-[62%_48%] md:object-center transition-all duration-[2800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            heroStage === 'egg' ? 'opacity-100 scale-[1.01]' : 'opacity-0 scale-[1.06]'
          }`}
        />

        {/* Mobile-only top header contrast scrim so logo stays sharp over sunlit barn window */}
        <div className="md:hidden absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#181915]/88 via-[#181915]/40 to-transparent" />

        {/* Editorial Contrast Scrim for Hero text legibility (matches #181915 floor seamlessly) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181915] via-[#181915]/55 via-30% to-transparent lg:bg-gradient-to-r lg:from-[#161914]/92 lg:via-[#161914]/58 lg:to-transparent" />
      </div>

      {/* Layer 2: Seamless Full-Bleed 3D WebGL Canvas (takes over cleanly on scroll) */}
      <div
        ref={canvasHostRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Layer 3: Hero Copy & Controls (Optical vertical center below header on desktop; bottom-anchored on mobile) */}
      <div
        ref={heroForegroundRef}
        className="relative z-20 h-full w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14 pt-20 pb-7 sm:pt-24 sm:pb-16 lg:pt-16 lg:pb-20 flex items-end lg:items-center will-change-transform"
      >
        <div className="max-w-[600px] w-full">
          <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-5">
            <span className="inline-block h-[1px] w-6 sm:w-8 bg-[#D69A36]" />
            <p className="text-[10px] sm:text-xs font-medium tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#E6D4B0]">
              {content.heroEyebrow}
            </p>
          </div>

          <h1 className="font-editorial text-[2.2rem] sm:text-[3.75rem] lg:text-[4.6rem] leading-[1.03] tracking-[-0.025em] font-medium text-[#F5F2E9] mb-3.5 sm:mb-6">
            {content.heroHeadline}
          </h1>

          <p className="font-ui text-sm sm:text-lg leading-relaxed text-[#E3DEC9] max-w-[490px] mb-5 sm:mb-9">
            {content.heroSubheadline}
          </p>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4 mb-5 sm:mb-10">
            <button
              type="button"
              onClick={() => jumpToJourneyProgress(0.2)}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D69A36] hover:bg-[#E1A846] text-[#22241F] text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-colors rounded-sm cursor-pointer"
            >
              {content.heroPrimaryCta}
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#F5F2E9]/45 hover:border-[#F5F2E9] hover:bg-[#F5F2E9]/10 text-[#F5F2E9] text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-colors rounded-sm"
            >
              {content.heroSecondaryCta}
            </Link>
          </div>

          {/* Clean Editorial Scroll Cue */}
          <div className="flex items-center pt-4 sm:pt-5 border-t border-[#F5F2E9]/15 max-w-[490px]">
            <button
              type="button"
              onClick={() => jumpToJourneyProgress(0.2)}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#E6D4B0] hover:text-[#D69A36] transition-colors cursor-pointer"
            >
              <span>Follow this egg</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </div>
        </div>
      </div>

      {/* Layer 4: 5-Scene Egg Journey Narrative HUD (fades cleanly in once scroll begins) */}
      <div
        ref={journeyHudRef}
        style={{ opacity: 0 }}
        className="absolute inset-0 z-10 h-full w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-14 pt-20 pb-4 sm:pt-24 sm:pb-12 flex flex-col justify-between pointer-events-none"
      >
        {/* Top Progress Header + Clickable Scene Steps */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] sm:tracking-[0.2em] uppercase whitespace-nowrap transition-colors duration-300 ${
              isLightEnd ? 'text-[#20392D]' : 'text-[#D69A36]'
            }`}
          >
            <span className="sm:hidden">One Egg · 3D Story</span>
            <span className="hidden sm:inline">One Egg, One Journey · 3D Story</span>
          </span>

          <div
            className={`flex items-center gap-1.5 sm:gap-2 ${
              inJourneyHud ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {STORY_CHAPTERS.map((c, idx) => (
              <button
                key={c.code}
                type="button"
                aria-label={`Jump to ${c.title}`}
                onClick={() => jumpToJourneyProgress(c.targetProgress)}
                className="py-1.5 px-0.5 cursor-pointer"
              >
                <div
                  ref={(el) => {
                    progressBarRefs.current[idx] = el;
                  }}
                  style={{
                    width: idx === 0 ? '32px' : '12px',
                    backgroundColor:
                      idx === 0 ? '#D69A36' : 'rgba(245, 242, 233, 0.24)',
                  }}
                  className="h-1.5 transition-[width,background-color] duration-300 rounded-full"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom-Left Story Card (always dark high-contrast plaque) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div
            className={`max-w-[440px] p-4 sm:p-6 rounded-sm backdrop-blur-md border bg-[#181B17]/90 border-[#F5F2E9]/16 text-[#F5F2E9] shadow-2xl ${
              inJourneyHud ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="flex items-center justify-between gap-3 mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D69A36]">
                {chapter.code}
              </span>
              <span
                ref={percentTextRef}
                className="font-mono-code text-[11px] text-[#A4AD91]"
              >
                0%
              </span>
            </div>

            <h2 className="font-editorial text-xl sm:text-3xl leading-[1.12] tracking-[-0.015em] mb-2 text-[#F5F2E9]">
              {chapter.headline}
            </h2>

            <p className="text-xs sm:text-sm leading-relaxed mb-2.5 sm:mb-3.5 text-[#E3DEC9]/92">
              {chapter.body}
            </p>

            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#A4AD91]">
              {chapter.detail}
            </p>

            {activeScene >= 4 && heroEggProduct && featuredPackVariant && packPricing && (
              <div className="mt-3.5 pt-3 border-t border-[#F5F2E9]/16 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#E3DEC9]/75">
                    {featuredPackVariant.label} · Demo Rate
                  </p>
                  <p className="font-ui font-bold text-base sm:text-lg text-[#F5F2E9] tabular-nums">
                    {formatPrice(packPricing.packFinalPrice)}{' '}
                    <span className="text-xs font-normal text-[#E3DEC9]/70">
                      ({formatPrice(packPricing.unitFinalPrice)} / {heroEggProduct.baseUnitLabel})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickAddPack}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D69A36] hover:bg-[#e2a744] text-[#22241F] text-xs font-semibold tracking-[0.1em] uppercase rounded-sm transition-colors cursor-pointer"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Add 6-Pack
                      </>
                    )}
                  </button>
                  <Link
                    to="/shop/eggs"
                    className="inline-flex items-center gap-1 px-3 py-2 border border-[#F5F2E9]/35 hover:bg-[#F5F2E9] hover:text-[#22241F] text-[#F5F2E9] text-xs font-semibold tracking-[0.1em] uppercase rounded-sm transition-colors"
                  >
                    All Eggs
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div
            className={`hidden lg:block text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
              isLightEnd ? 'text-[#20392D]/80' : 'text-[#E3DEC9]/65'
            }`}
          >
            Scroll gently to advance 3D scene ({activeScene + 1} / 5)
          </div>
        </div>
      </div>
    </section>
  );
}
