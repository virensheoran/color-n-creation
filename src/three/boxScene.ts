import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildOpenBox, createBoxKit, type BoxKit, type BuiltBox } from './boxKit';

export type BoxSceneCallbacks = {
  /** Fires once the first live frame is on the canvas. */
  onReady?: () => void;
  /** Fires if the browser takes the GL context away (GPU reset, driver eviction). */
  onContextLost?: () => void;
};

const LOOK_AT = new THREE.Vector3(0.02, 0.24, 0.02);
const CAM_OFFSET = new THREE.Vector3(4.42, 3.52, 7.02).sub(LOOK_AT);
const BASE_ASPECT = 4 / 3;
const BASE_PULLBACK = 1.03;
const GROUND_Y = -1.08;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Boots the live procedural corrugated box inside `canvas`.
 * Resolves with an idempotent teardown function; rejects when a GL context
 * cannot be created so the caller can keep the poster instead.
 */
export async function initBoxScene(
  canvas: HTMLCanvasElement,
  callbacks: BoxSceneCallbacks = {},
): Promise<() => void> {
  const host = canvas.parentElement ?? canvas;

  // Fonts and the brand mark are baked into the print textures; never block on them.
  const fontsReady = document.fonts?.ready
    ? document.fonts.ready.catch(() => undefined)
    : Promise.resolve();
  const [logo] = await Promise.all([
    loadImage(`${import.meta.env.BASE_URL}logo/logo-mark.png`),
    fontsReady,
  ]);
  if (!canvas.isConnected) {
    throw new Error('BoxScene canvas left the document before WebGL started');
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });

  let kitRef: BoxKit | null = null;
  let boxRef: BuiltBox | null = null;

  try {
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.environment = envTex;
    scene.environmentIntensity = 0.62;

    const key = new THREE.DirectionalLight(0xffe7c6, 3.1);
    key.position.set(5, 7, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key, key.target);

    const rim = new THREE.DirectionalLight(0x7d92ff, 2.6);
    rim.position.set(-6, 3.4, -4);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xfff1dc, 0.5);
    fill.position.set(-2.5, 1.8, 6);
    scene.add(fill);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x2a2a3a, 0.3);
    scene.add(hemi);

    const kit = createBoxKit(logo, {
      anisotropy: Math.min(renderer.capabilities.getMaxAnisotropy() || 8, 8),
    });
    kitRef = kit;

    const box = buildOpenBox(kit, { card: true });
    boxRef = box;

    const rig = new THREE.Group();
    box.group.position.set(0, -0.32, 0);
    rig.add(box.group);
    scene.add(rig);

    const groundGeo = new THREE.PlaneGeometry(40, 40);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.5, color: 0x030616 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND_Y;
    ground.receiveShadow = true;
    scene.add(ground);

    const camera = new THREE.PerspectiveCamera(27, BASE_ASPECT, 0.1, 100);

    const resize = () => {
      const width = Math.max(1, Math.round(host.clientWidth || 640));
      const height = Math.max(1, Math.round(host.clientHeight || 480));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      const aspect = width / height;
      camera.aspect = aspect;
      // Narrow stages pull the camera back a little so the open flaps stay in frame.
      const fit = aspect < BASE_ASPECT ? Math.min(1.32, BASE_ASPECT / Math.max(aspect, 0.82)) : 1;
      camera.position.copy(LOOK_AT).addScaledVector(CAM_OFFSET, BASE_PULLBACK * fit);
      camera.lookAt(LOOK_AT);
      camera.updateProjectionMatrix();
    };

    const pointerTarget = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const readScroll = () => clamp(window.scrollY / Math.max(1, window.innerHeight), 0, 1);
    let scrollGoal = readScroll();
    let scrollPos = scrollGoal;

    let raf = 0;
    let running = false;
    let last = 0;
    let elapsed = 0;
    let disposed = false;
    let contextLost = false;
    let visible = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      elapsed += dt;

      const damp = 1 - Math.exp(-dt * 6);
      const slowDamp = 1 - Math.exp(-dt * 3.5);
      pointer.x += (pointerTarget.x - pointer.x) * damp;
      pointer.y += (pointerTarget.y - pointer.y) * damp;
      scrollPos += (scrollGoal - scrollPos) * slowDamp;

      const t = elapsed;
      rig.rotation.y = -0.3 + Math.sin(t * 0.28) * 0.22 + pointer.x * 0.38 + scrollPos * 0.55;
      rig.rotation.x = -0.06 + pointer.y * 0.1 + Math.sin(t * 0.34) * 0.02 - scrollPos * 0.04;
      rig.position.y = Math.sin(t * 0.6) * 0.045 + scrollPos * 0.12;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || disposed || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerTarget.x = clamp((event.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
      pointerTarget.y = clamp(-((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1), -1, 1);
    };

    const handleScroll = () => {
      scrollGoal = readScroll();
    };

    const handleResize = () => {
      resize();
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stop();
      callbacks.onContextLost?.();
      // Idempotent: if the caller unmounts us this is already done; if not, GPU memory is still freed.
      dispose();
    };

    function dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      resizeObserver = null;
      intersectionObserver?.disconnect();
      intersectionObserver = null;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      box.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      kit.dispose();
      if (scene.environment === envTex) scene.environment = null;
      envTex.dispose();
      renderer.dispose();
      if (!contextLost) renderer.forceContextLoss();
    }

    resize();
    rig.rotation.y = -0.3;
    rig.rotation.x = -0.06;
    // Paint one frame synchronously so the canvas already holds the scene before it fades in.
    renderer.render(scene, camera);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(host);
    }
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        },
        { threshold: 0.02 },
      );
      intersectionObserver.observe(canvas);
    }

    callbacks.onReady?.();
    start();

    return dispose;
  } catch (error) {
    boxRef?.dispose();
    kitRef?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
}
