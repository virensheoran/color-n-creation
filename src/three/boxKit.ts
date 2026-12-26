import * as THREE from 'three';
import { fluteEdgeTexture, kraftTexture, printTexture, type FluteLiner } from './textures';

export type BoxKit = {
  front: THREE.Material;
  back: THREE.Material;
  left: THREE.Material;
  right: THREE.Material;
  kraftOuter: THREE.Material;
  kraftTop: THREE.Material;
  inner: THREE.Material;
  card: THREE.Material;
  flute: Record<FluteLiner, THREE.Material>;
  fold: { kraft: THREE.Material; blue: THREE.Material; red: THREE.Material };
  tapeBlue: THREE.Material;
  tapeKraft: THREE.Material;
  stickerRed: THREE.Material;
  textures: THREE.Texture[];
  dispose: () => void;
};

export type BoxKitOptions = {
  /** Render printed artwork (default true). Plain kits reuse the same materials for kraft-only boxes. */
  anisotropy?: number;
  printed?: boolean;
};

export function createBoxKit(logo: HTMLImageElement | null, opts: BoxKitOptions = {}): BoxKit {
  const aniso = opts.anisotropy ?? 8;
  const printed = opts.printed ?? true;
  const textures: THREE.Texture[] = [];

  const track = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = aniso;
    textures.push(t);
    return t;
  };

  const kraftOuterTex = track(kraftTexture({ seed: 3, ribs: 'horizontal', width: 1024, height: 1024 }));
  const kraftTopTex = track(kraftTexture({ seed: 12, ribs: 'horizontal', base: '#C39B71', deep: '#866440', light: '#E2C49E', width: 1024, height: 1024 }));
  const innerTex = track(kraftTexture({ seed: 19, ribs: 'horizontal', base: '#A9855F', deep: '#6F5337', light: '#C7A37A', vignette: 0.34 }));
  const fluteTex = {
    kraft: track(fluteEdgeTexture('kraft')),
    blue: track(fluteEdgeTexture('blue')),
    red: track(fluteEdgeTexture('red')),
  };

  const frontTex = printed ? track(printTexture('front', logo)) : kraftOuterTex;
  const backTex = printed ? track(printTexture('back', logo)) : kraftOuterTex;
  const leftTex = printed ? track(printTexture('left', null)) : kraftOuterTex;
  const rightTex = printed ? track(printTexture('side', null)) : kraftOuterTex;
  const cardTex = printed ? track(printTexture('card', logo)) : kraftTopTex;

  const printedMat = (map: THREE.Texture) =>
    new THREE.MeshPhysicalMaterial({
      map,
      roughness: 0.44,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.85,
    });

  const kraftMat = (map: THREE.Texture, roughness = 0.88) =>
    new THREE.MeshStandardMaterial({ map, roughness, metalness: 0 });

  const fluteMat = (map: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0 });

  const flat = (color: string, roughness = 0.62) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

  const kit: BoxKit = {
    front: printedMat(frontTex),
    back: printedMat(backTex),
    left: printedMat(leftTex),
    right: printedMat(rightTex),
    kraftOuter: kraftMat(kraftOuterTex),
    kraftTop: kraftMat(kraftTopTex),
    inner: kraftMat(innerTex, 0.94),
    card: printedMat(cardTex),
    flute: {
      kraft: fluteMat(fluteTex.kraft),
      blue: fluteMat(fluteTex.blue),
      red: fluteMat(fluteTex.red),
    },
    fold: {
      kraft: flat('#9a7852', 0.8),
      blue: flat('#222b7c', 0.55),
      red: flat('#c71c25', 0.55),
    },
    tapeBlue: flat('#2b358f', 0.32),
    tapeKraft: flat('#b28c62', 0.62),
    stickerRed: flat('#ee2028', 0.45),
    textures,
    dispose() {
      textures.forEach((t) => t.dispose());
      [
        kit.front,
        kit.back,
        kit.left,
        kit.right,
        kit.kraftOuter,
        kit.kraftTop,
        kit.inner,
        kit.card,
        kit.flute.kraft,
        kit.flute.blue,
        kit.flute.red,
        kit.fold.kraft,
        kit.fold.blue,
        kit.fold.red,
        kit.tapeBlue,
        kit.tapeKraft,
        kit.stickerRed,
      ].forEach((m) => m.dispose());
    },
  };

  return kit;
}

export type OpenBoxOptions = {
  width?: number;
  height?: number;
  depth?: number;
  wall?: number;
  /** Flap opening angles in radians. */
  flaps?: { front?: number; back?: number; left?: number; right?: number };
  card?: boolean;
  plain?: boolean;
};

export type BuiltBox = {
  group: THREE.Group;
  geometries: THREE.BufferGeometry[];
  dispose: () => void;
};

function addMesh(
  parent: THREE.Object3D,
  geometries: THREE.BufferGeometry[],
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  position?: [number, number, number],
): THREE.Mesh {
  geometries.push(geometry);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (position) mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

/**
 * Open regular-slotted corrugated box. Each wall is a thin box: the outer face
 * carries the print, the inner face shows brown kraft, the cut top edge shows
 * the fluted medium between two liner skins.
 */
export function buildOpenBox(kit: BoxKit, opts: OpenBoxOptions = {}): BuiltBox {
  const W = opts.width ?? 2.35;
  const H = opts.height ?? 1.35;
  const D = opts.depth ?? 1.7;
  const T = opts.wall ?? 0.052;
  const plain = opts.plain ?? false;

  const front = plain ? kit.kraftOuter : kit.front;
  const back = plain ? kit.kraftOuter : kit.back;
  const left = plain ? kit.kraftOuter : kit.left;
  const right = plain ? kit.kraftOuter : kit.right;
  const flute = plain ? kit.flute.kraft : kit.flute.blue;
  const fold = plain ? kit.fold.kraft : kit.fold.blue;

  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  // BoxGeometry material order: +x, -x, +y, -y, +z, -z
  // Front wall
  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(W, H, T),
    [fold, fold, flute, fold, front, kit.inner],
    [0, 0, D / 2 - T / 2],
  );
  // Back wall
  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(W, H, T),
    [fold, fold, flute, fold, kit.inner, back],
    [0, 0, -D / 2 + T / 2],
  );
  // Left wall
  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(T, H, D - 2 * T),
    [kit.inner, left, flute, fold, fold, fold],
    [-W / 2 + T / 2, 0, 0],
  );
  // Right wall
  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(T, H, D - 2 * T),
    [right, kit.inner, flute, fold, fold, fold],
    [W / 2 - T / 2, 0, 0],
  );
  // Bottom
  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(W, T, D),
    [fold, fold, kit.inner, plain ? kit.kraftOuter : kit.kraftTop, fold, fold],
    [0, -H / 2 + T / 2, 0],
  );

  const Lfb = D * 0.56;
  const Llr = W * 0.5;
  const angles = {
    front: opts.flaps?.front ?? 1.86,
    back: opts.flaps?.back ?? 1.74,
    left: opts.flaps?.left ?? 2.02,
    right: opts.flaps?.right ?? 1.8,
  };

  const flapPrintFront = plain ? kit.kraftOuter : kit.front;
  const flapPrintSide = plain ? kit.kraftOuter : kit.right;

  // Front flap: hinge along X, closed position extends toward -z.
  {
    const pivot = new THREE.Group();
    pivot.position.set(0, H / 2, D / 2 - T / 2);
    pivot.rotation.x = angles.front;
    addMesh(
      pivot,
      geometries,
      new THREE.BoxGeometry(W, T, Lfb),
      [flute, flute, flapPrintFront, kit.inner, flute, fold],
      [0, 0, -Lfb / 2],
    );
    group.add(pivot);
  }
  // Back flap: extends toward +z.
  {
    const pivot = new THREE.Group();
    pivot.position.set(0, H / 2, -D / 2 + T / 2);
    pivot.rotation.x = -angles.back;
    addMesh(
      pivot,
      geometries,
      new THREE.BoxGeometry(W, T, Lfb),
      [flute, flute, flapPrintFront, kit.inner, fold, flute],
      [0, 0, Lfb / 2],
    );
    group.add(pivot);
  }
  // Left flap: extends toward +x, lifts via +z rotation.
  {
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2 + T / 2, H / 2, 0);
    pivot.rotation.z = angles.left;
    addMesh(
      pivot,
      geometries,
      new THREE.BoxGeometry(Llr, T, D - 2 * T),
      [flute, fold, flapPrintSide, kit.inner, flute, flute],
      [Llr / 2, 0, 0],
    );
    group.add(pivot);
  }
  // Right flap: extends toward -x, lifts via -z rotation.
  {
    const pivot = new THREE.Group();
    pivot.position.set(W / 2 - T / 2, H / 2, 0);
    pivot.rotation.z = -angles.right;
    addMesh(
      pivot,
      geometries,
      new THREE.BoxGeometry(Llr, T, D - 2 * T),
      [fold, flute, flapPrintSide, kit.inner, flute, flute],
      [-Llr / 2, 0, 0],
    );
    group.add(pivot);
  }

  if (opts.card !== false) {
    const cw = W - 2 * T - 0.14;
    const cd = D - 2 * T - 0.14;
    addMesh(
      group,
      geometries,
      new THREE.BoxGeometry(cw, 0.02, cd),
      [kit.inner, kit.inner, kit.card, kit.inner, kit.inner, kit.inner],
      [0, -H / 2 + T + 0.03, 0],
    );
  }

  return {
    group,
    geometries,
    dispose() {
      geometries.forEach((g) => g.dispose());
    },
  };
}

export type ClosedBoxOptions = {
  width?: number;
  height?: number;
  depth?: number;
  plain?: boolean;
  tape?: 'blue' | 'kraft' | 'none';
  sticker?: boolean;
};

/** Closed, taped carton for product stacks and still-life scenes. */
export function buildClosedBox(kit: BoxKit, opts: ClosedBoxOptions = {}): BuiltBox {
  const W = opts.width ?? 1.8;
  const H = opts.height ?? 1.0;
  const D = opts.depth ?? 1.3;
  const plain = opts.plain ?? false;
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const front = plain ? kit.kraftOuter : kit.front;
  const back = plain ? kit.kraftOuter : kit.back;
  const left = plain ? kit.kraftOuter : kit.left;
  const right = plain ? kit.kraftOuter : kit.right;
  const topMat = plain ? kit.kraftTop : kit.kraftTop;

  addMesh(
    group,
    geometries,
    new THREE.BoxGeometry(W, H, D),
    [right, left, topMat, topMat, front, back],
    [0, 0, 0],
  );

  const tapeMode = opts.tape ?? (plain ? 'kraft' : 'blue');
  if (tapeMode !== 'none') {
    const tape = tapeMode === 'kraft' ? kit.tapeKraft : kit.tapeBlue;
    addMesh(group, geometries, new THREE.BoxGeometry(0.1, 0.006, D * 0.998), tape, [0, H / 2 + 0.004, 0]);
    // Tape folded down over the front edge, sitting flush on the face.
    addMesh(group, geometries, new THREE.BoxGeometry(0.1, 0.34, 0.006), tape, [0, H / 2 - 0.17, D / 2 + 0.004]);
  }

  if (opts.sticker ?? !plain) {
    addMesh(group, geometries, new THREE.BoxGeometry(0.46, 0.17, 0.008), kit.stickerRed, [
      W / 2 - 0.42,
      -H / 2 + 0.3,
      D / 2 + 0.004,
    ]);
    addMesh(group, geometries, new THREE.BoxGeometry(0.46, 0.05, 0.008), kit.tapeBlue, [
      W / 2 - 0.42,
      -H / 2 + 0.42,
      D / 2 + 0.004,
    ]);
  }

  return {
    group,
    geometries,
    dispose() {
      geometries.forEach((g) => g.dispose());
    },
  };
}

/** Soft gradient backdrop texture for still life renders. */
export function backdropTexture(stops: [number, string][], radial?: { x: number; y: number; color: string }): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  if (radial) {
    const rg = ctx.createRadialGradient(radial.x, radial.y, 10, radial.x, radial.y, 420);
    rg.addColorStop(0, radial.color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
