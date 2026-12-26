/**
 * Browser entry for the procedural studio stills. Bundled by scripts/render-stills.mjs
 * and driven through Playwright; exposes window.__renderStill(name, w, h).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { backdropTexture, buildClosedBox, buildOpenBox, createBoxKit, type BoxKit } from '../../src/three/boxKit';

declare global {
  interface Window {
    __renderStill: (name: string, w: number, h: number) => Promise<string>;
    __logoDataUrl?: string;
  }
}

type Vec3 = [number, number, number];

type StudioOpts = {
  bg: [number, string][];
  radial?: { x: number; y: number; color: string; size?: number };
  key: { color: number; intensity: number; pos: Vec3 };
  rim: { color: number; intensity: number; pos: Vec3 };
  ambient?: number;
  env?: number;
  exposure?: number;
  groundY: number;
  shadowOpacity?: number;
  shadowColor?: number;
  fov?: number;
  cam: Vec3;
  look: Vec3;
};

function makeStudio(w: number, h: number, o: StudioOpts) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.exposure ?? 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = backdropTexture(o.bg, o.radial);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = o.env ?? 0.6;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(o.key.color, o.key.intensity);
  key.position.set(...o.key.pos);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  scene.add(key.target);

  const rim = new THREE.DirectionalLight(o.rim.color, o.rim.intensity);
  rim.position.set(...o.rim.pos);
  scene.add(rim);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x2a2a3a, o.ambient ?? 0.35);
  scene.add(hemi);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: o.shadowOpacity ?? 0.4, color: o.shadowColor ?? 0x000000 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = o.groundY;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(o.fov ?? 28, w / h, 0.1, 100);
  camera.position.set(...o.cam);
  camera.lookAt(new THREE.Vector3(...o.look));

  return { renderer, scene, camera, envTex, ground };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function settle(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): Promise<string> {
  renderer.render(scene, camera);
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
}

function track<T extends { dispose: () => void }>(list: T[], item: T): T {
  list.push(item);
  return item;
}

async function sceneHero(w: number, h: number, kit: BoxKit): Promise<string> {
  const s = makeStudio(w, h, {
    bg: [
      [0, '#0c1230'],
      [0.55, '#101838'],
      [1, '#070b1b'],
    ],
    radial: { x: 400, y: 110, color: 'rgba(92,112,224,0.55)', size: 470 },
    key: { color: 0xffe7c6, intensity: 3.1, pos: [5, 7, 5.2] },
    rim: { color: 0x7d92ff, intensity: 2.6, pos: [-6, 3.4, -4] },
    ambient: 0.28,
    env: 0.6,
    exposure: 1.1,
    groundY: -1.35,
    shadowOpacity: 0.5,
    cam: [4.42, 3.52, 7.02],
    look: [0.02, 0.2, 0.02],
    fov: 27,
  });
  const disposables: { dispose: () => void }[] = [];
  const box = buildOpenBox(kit, { card: true });
  box.group.position.set(0, -0.32, 0);
  box.group.rotation.y = -0.3;
  s.scene.add(box.group);
  track(disposables, box);
  const data = await settle(s.renderer, s.scene, s.camera);
  box.dispose();
  s.ground.geometry.dispose();
  (s.ground.material as THREE.Material).dispose();
  s.envTex.dispose();
  return data;
}

async function scenePrinted(w: number, h: number, printedKit: BoxKit, plainKit: BoxKit): Promise<string> {
  const s = makeStudio(w, h, {
    bg: [
      [0, '#f8f2e5'],
      [0.6, '#efe2ca'],
      [1, '#dcc8a6'],
    ],
    radial: { x: 110, y: 90, color: 'rgba(255,250,236,0.95)', size: 460 },
    key: { color: 0xfff0d8, intensity: 2.9, pos: [-4.6, 6.4, 5.2] },
    rim: { color: 0xbccbff, intensity: 0.9, pos: [5, 3.2, -2.5] },
    ambient: 0.5,
    env: 0.72,
    exposure: 1.0,
    groundY: -1.62,
    shadowOpacity: 0.3,
    shadowColor: 0x2f2010,
    cam: [4.0, 3.3, 7.7],
    look: [0.1, -0.48, 0.05],
    fov: 28,
  });
  const disposables: { dispose: () => void }[] = [];

  const plinthGeo = track(disposables, new THREE.BoxGeometry(4.7, 0.55, 3.4));
  const plinth = new THREE.Mesh(plinthGeo, plainKit.kraftOuter);
  plinth.position.set(0, -1.35, 0);
  plinth.rotation.y = -0.12;
  plinth.castShadow = plinth.receiveShadow = true;
  s.scene.add(plinth);

  const top = -1.35 + 0.275;
  const a = buildClosedBox(printedKit, { width: 2.35, height: 1.25, depth: 1.65, sticker: true });
  a.group.position.set(-0.5, top + 0.625, -0.05);
  a.group.rotation.y = -0.22;
  s.scene.add(a.group);
  track(disposables, a);

  const b = buildClosedBox(printedKit, { width: 1.55, height: 0.8, depth: 1.15, sticker: false });
  b.group.position.set(-0.62, top + 1.25 + 0.4, -0.08);
  b.group.rotation.y = -0.46;
  s.scene.add(b.group);
  track(disposables, b);

  const c = buildClosedBox(printedKit, { width: 1.18, height: 0.74, depth: 0.95, sticker: true });
  c.group.position.set(1.12, top + 0.37, 0.82);
  c.group.rotation.y = 0.3;
  s.scene.add(c.group);
  track(disposables, c);

  const data = await settle(s.renderer, s.scene, s.camera);
  disposables.forEach((d) => d.dispose());
  s.ground.geometry.dispose();
  (s.ground.material as THREE.Material).dispose();
  s.envTex.dispose();
  return data;
}

async function sceneCloseup(w: number, h: number, kit: BoxKit): Promise<string> {
  const s = makeStudio(w, h, {
    bg: [
      [0, '#f5ecda'],
      [0.6, '#ead8ba'],
      [1, '#d2b88f'],
    ],
    radial: { x: 360, y: 120, color: 'rgba(255,248,232,0.9)', size: 420 },
    key: { color: 0xfff0d6, intensity: 3.4, pos: [4.4, 3.4, 2.2] },
    rim: { color: 0x9fb2ff, intensity: 1.4, pos: [-3.5, 2.4, 2.6] },
    ambient: 0.5,
    env: 0.95,
    exposure: 1.05,
    groundY: -0.7,
    shadowOpacity: 0.28,
    shadowColor: 0x33220f,
    cam: [2.95, 1.95, 3.15],
    look: [0.78, 0.5, 0.62],
    fov: 24,
  });
  const box = buildOpenBox(kit, {
    card: true,
    flaps: { front: 1.5, back: 1.62, left: 2.08, right: 1.92 },
  });
  box.group.position.set(0, 0, 0);
  box.group.rotation.y = -0.3;
  s.scene.add(box.group);
  const data = await settle(s.renderer, s.scene, s.camera);
  box.dispose();
  s.ground.geometry.dispose();
  (s.ground.material as THREE.Material).dispose();
  s.envTex.dispose();
  return data;
}

async function scenePlain(w: number, h: number, kit: BoxKit): Promise<string> {
  const s = makeStudio(w, h, {
    bg: [
      [0, '#0d1433'],
      [0.55, '#0b1029'],
      [1, '#060917'],
    ],
    radial: { x: 440, y: 130, color: 'rgba(255,166,84,0.34)', size: 420 },
    key: { color: 0xffd6a0, intensity: 3.5, pos: [5.6, 6.2, 3.6] },
    rim: { color: 0x7088ff, intensity: 2.0, pos: [-5.4, 3.2, -3] },
    ambient: 0.24,
    env: 0.5,
    exposure: 1.08,
    groundY: -1.5,
    shadowOpacity: 0.52,
    cam: [4.85, 3.65, 8.45],
    look: [0, -0.42, 0.1],
    fov: 27,
  });
  const disposables: { dispose: () => void }[] = [];
  const add = (
    boxOpts: { width: number; height: number; depth: number },
    pos: Vec3,
    rotY: number,
  ) => {
    const b = buildClosedBox(kit, { ...boxOpts, plain: true, tape: 'kraft', sticker: false });
    b.group.position.set(...pos);
    b.group.rotation.y = rotY;
    s.scene.add(b.group);
    track(disposables, b);
  };
  const g = -1.5;
  add({ width: 2.55, height: 1.35, depth: 1.85 }, [-0.25, g + 0.675, -0.15], -0.24);
  add({ width: 1.8, height: 0.95, depth: 1.3 }, [-0.48, g + 1.35 + 0.475, -0.08], 0.14);
  add({ width: 1.06, height: 0.62, depth: 0.86 }, [-0.56, g + 1.35 + 0.95 + 0.31, 0.0], -0.36);
  add({ width: 1.52, height: 0.86, depth: 1.16 }, [1.5, g + 0.43, 0.95], 0.34);
  add({ width: 1.04, height: 0.62, depth: 0.84 }, [-1.82, g + 0.31, 0.86], -0.52);

  const data = await settle(s.renderer, s.scene, s.camera);
  disposables.forEach((d) => d.dispose());
  s.ground.geometry.dispose();
  (s.ground.material as THREE.Material).dispose();
  s.envTex.dispose();
  return data;
}

async function sceneSheets(w: number, h: number, kit: BoxKit): Promise<string> {
  const s = makeStudio(w, h, {
    bg: [
      [0, '#0e1536'],
      [0.6, '#0c112b'],
      [1, '#070a19'],
    ],
    radial: { x: 120, y: 140, color: 'rgba(110,130,235,0.4)', size: 430 },
    key: { color: 0xffe0b4, intensity: 3.4, pos: [4.8, 4.6, 4.8] },
    rim: { color: 0x7d92ff, intensity: 2.2, pos: [-5.2, 3.2, -2.4] },
    ambient: 0.25,
    env: 0.55,
    exposure: 1.06,
    groundY: -0.52,
    shadowOpacity: 0.5,
    cam: [4.4, 3.2, 6.2],
    look: [0.05, -0.05, 0.25],
    fov: 27,
  });
  const disposables: { dispose: () => void }[] = [];
  const sheetW = 3.3;
  const sheetH = 0.11;
  const sheetD = 2.3;
  const count = 7;
  const fan = new THREE.Group();
  fan.position.set(0, -0.2, 0.3);
  fan.rotation.y = -0.5;

  for (let i = 0; i < count; i++) {
    const geo = track(disposables, new THREE.BoxGeometry(sheetW, sheetH, sheetD));
    const mat = [
      kit.fold.kraft,
      kit.fold.kraft,
      i % 2 === 0 ? kit.kraftTop : kit.kraftOuter,
      kit.kraftOuter,
      kit.flute.kraft,
      kit.flute.kraft,
    ];
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    const hinge = new THREE.Group();
    hinge.position.set(0, i * 0.132, -sheetD / 2);
    hinge.rotation.y = (i - (count - 1) / 2) * 0.085;
    mesh.position.set(0, 0, sheetD / 2);
    hinge.add(mesh);
    fan.add(hinge);
    if (i === count - 1) {
      // Lift the top sheet slightly as if being turned.
      hinge.rotation.x = -0.1;
      hinge.position.y += 0.1;
    }
  }
  s.scene.add(fan);

  const data = await settle(s.renderer, s.scene, s.camera);
  disposables.forEach((d) => d.dispose());
  s.ground.geometry.dispose();
  (s.ground.material as THREE.Material).dispose();
  s.envTex.dispose();
  return data;
}

window.__renderStill = async (name, w, h) => {
  const logo = await loadImage(window.__logoDataUrl ?? '');
  const probe = document.createElement('canvas');
  const maxAniso = probe.getContext('webgl2')?.getParameter(0x84ff) ?? 8;
  const printedKit = createBoxKit(logo, { anisotropy: Math.min(Number(maxAniso) || 8, 16), printed: true });
  const plainKit = createBoxKit(null, { anisotropy: 8, printed: false });
  try {
    if (name === 'hero') return await sceneHero(w, h, printedKit);
    if (name === 'printed') return await scenePrinted(w, h, printedKit, plainKit);
    if (name === 'closeup') return await sceneCloseup(w, h, printedKit);
    if (name === 'plain') return await scenePlain(w, h, plainKit);
    if (name === 'sheets') return await sceneSheets(w, h, plainKit);
    throw new Error(`unknown still: ${name}`);
  } finally {
    printedKit.dispose();
    plainKit.dispose();
  }
};
