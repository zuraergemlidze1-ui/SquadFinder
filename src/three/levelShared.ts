import * as THREE from 'three';
import {
  GAME_LEVELS,
  type LevelStationItem,
  type ResourceAllocation,
} from '../types/game';
import {
  createPortalSignTexture,
  createPortalVortexTexture,
} from './esportsTextures';

export type LevelNearTarget =
  | { type: 'station'; id: string }
  | { type: 'console' } // Central interactive console (Level 7 allocation or Level 2/3 summary)
  | { type: 'portal' }
  | null;

export interface LevelStationNode {
  item: LevelStationItem;
  root: THREE.Group;
  ringMesh: THREE.Mesh;
  markerMesh: THREE.Mesh;
  position: THREE.Vector3;
  isCompleted: boolean;
  updateVisual?: (elapsed: number, active: boolean, isNear: boolean) => void;
  setActive?: (active: boolean) => void;
  disposeExtra?: () => void;
}

export interface LevelEnvironmentRig {
  levelId: number;
  group: THREE.Group;
  bgHex: number;
  fogDensity: number;
  stations: LevelStationNode[];
  consolePosition: THREE.Vector3 | null;
  consoleSignMesh?: THREE.Mesh;
  portalPosition: THREE.Vector3 | null;
  nextLevelId: number | null;
  arenaRadius: number;
  spawnPosition: THREE.Vector3;
  update: (delta: number, elapsed: number, nearTarget: LevelNearTarget) => void;
  setState: (
    completedItemIds: string[],
    nextUnlocked: boolean,
    allocation?: ResourceAllocation,
    level7Confirmed?: boolean
  ) => void;
  dispose: () => void;
}

export class ResourceTracker {
  geometries: THREE.BufferGeometry[] = [];
  materials: THREE.Material[] = [];
  textures: THREE.Texture[] = [];
  extraDisposers: Array<() => void> = [];

  geo<T extends THREE.BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }

  mat<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  tex<T extends THREE.Texture>(t: T): T {
    this.textures.push(t);
    return t;
  }

  onDispose(fn: () => void): void {
    this.extraDisposers.push(fn);
  }

  dispose(): void {
    this.extraDisposers.forEach((fn) => fn());
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}

export function createThemedFloorTexture(
  baseHex: string,
  primaryLine: string,
  secondaryLine: string,
  maxAnisotropy: number,
  repeat = 20
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
  for (let i = 0; i < size; i += 4) {
    ctx.fillRect(0, i, size, 1);
  }

  ctx.strokeStyle = primaryLine;
  ctx.lineWidth = 2;
  const step = size / 4;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  ctx.strokeStyle = secondaryLine;
  ctx.lineWidth = 1;
  const subStep = step / 2;
  for (let x = subStep; x < size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = subStep; y < size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  ctx.fillStyle = primaryLine;
  for (let x = 0; x <= size; x += step) {
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createStationBadgeTexture(
  title: string,
  accentHex: string,
  completed: boolean,
  maxAnisotropy: number,
  subtitle?: string
): THREE.CanvasTexture {
  const width = 384;
  const height = 104;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(7, 13, 29, 0.94)';
  ctx.beginPath();
  ctx.roundRect(6, 6, width - 12, height - 12, 18);
  ctx.fill();

  ctx.strokeStyle = completed ? '#A78BFA' : accentHex;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = completed ? '#C4B5FD' : accentHex;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const topLine = completed
    ? '✓ დასრულებულია'
    : subtitle ?? 'E · ინტერაქცია';
  ctx.fillText(topLine, width / 2, 34, width - 36);

  ctx.fillStyle = '#F8FAFC';
  const fontSize = title.length > 20 ? 22 : title.length > 14 ? 25 : 29;
  ctx.font = `700 ${fontSize}px "Noto Sans Georgian", system-ui, sans-serif`;
  ctx.fillText(title, width / 2, 70, width - 36);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export interface ExitPortalRig {
  group: THREE.Group;
  position: THREE.Vector3;
  setUnlocked: (unlocked: boolean) => void;
  update: (elapsed: number, isNear: boolean) => void;
}

export function createExitPortal(
  tracker: ResourceTracker,
  nextLevelId: number,
  position: THREE.Vector3,
  maxAnisotropy: number
): ExitPortalRig {
  const nextLevel = GAME_LEVELS.find((l) => l.id === nextLevelId);
  const title = nextLevel ? nextLevel.title : `ლეველი 0${nextLevelId}`;
  const accentHex = nextLevel ? nextLevel.accentHex : '#60A5FA';
  const secondaryHex = nextLevel ? nextLevel.secondaryHex : '#7C3AED';

  const group = new THREE.Group();
  group.position.copy(position);

  const baseMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x0b1328,
      metalness: 0.8,
      roughness: 0.34,
    })
  );
  const pillarMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x101c3a,
      metalness: 0.86,
      roughness: 0.24,
    })
  );

  const base = new THREE.Mesh(
    tracker.geo(new THREE.BoxGeometry(5.8, 0.34, 2.2)),
    baseMat
  );
  base.position.y = 0.17;
  base.receiveShadow = true;
  group.add(base);

  const pGeo = tracker.geo(new THREE.BoxGeometry(0.55, 5.4, 0.75));
  const leftP = new THREE.Mesh(pGeo, pillarMat);
  leftP.position.set(-2.4, 2.85, 0);
  group.add(leftP);

  const rightP = new THREE.Mesh(pGeo, pillarMat);
  rightP.position.set(2.4, 2.85, 0);
  group.add(rightP);

  const outerMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x1e293b,
      emissiveIntensity: 0.4,
      metalness: 0.6,
      roughness: 0.32,
    })
  );
  const outerRing = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(2.35, 0.16, 12, 48)),
    outerMat
  );
  outerRing.position.set(0, 2.95, 0);
  group.add(outerRing);

  const innerMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      emissive: 0x1e293b,
      emissiveIntensity: 0.3,
      metalness: 0.5,
      roughness: 0.3,
    })
  );
  const innerRing = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(1.9, 0.065, 8, 36)),
    innerMat
  );
  innerRing.position.set(0, 2.95, 0.05);
  group.add(innerRing);

  const vortexTex = tracker.tex(
    createPortalVortexTexture(accentHex, secondaryHex, maxAnisotropy)
  );
  const vortexMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      map: vortexTex,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const vortex = new THREE.Mesh(
    tracker.geo(new THREE.CircleGeometry(1.88, 36)),
    vortexMat
  );
  vortex.position.set(0, 2.95, 0.02);
  group.add(vortex);

  const beaconMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const beacon = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.32, 0.72, 16, 12, 1, true)),
    beaconMat
  );
  beacon.position.set(0, 13.5, 0);
  group.add(beacon);

  const initialSign = tracker.tex(
    createPortalSignTexture(
      nextLevelId,
      `${title} (ჩაკეტილია)`,
      '#475569',
      false,
      maxAnisotropy
    )
  );
  const signMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      map: initialSign,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  const signMesh = new THREE.Mesh(
    tracker.geo(new THREE.PlaneGeometry(5.2, 1.3)),
    signMat
  );
  signMesh.position.set(0, 6.45, 0);
  group.add(signMesh);

  let isUnlocked = false;

  const setUnlocked = (unlocked: boolean) => {
    if (unlocked === isUnlocked) return;
    isUnlocked = unlocked;

    const oldMap = signMat.map;
    const nextTex = createPortalSignTexture(
      nextLevelId,
      unlocked ? title : `${title} (ჩაკეტილია)`,
      unlocked ? accentHex : '#475569',
      false,
      maxAnisotropy
    );
    signMat.map = nextTex;
    signMat.needsUpdate = true;
    tracker.textures.push(nextTex);
    if (oldMap) oldMap.dispose();

    if (unlocked) {
      outerMat.color.set(accentHex);
      outerMat.emissive.set(accentHex);
      outerMat.emissiveIntensity = 1.85;
      innerMat.color.set(secondaryHex);
      innerMat.emissive.set(secondaryHex);
      innerMat.emissiveIntensity = 1.5;
      vortexMat.opacity = 0.88;
      beaconMat.opacity = 0.13;
    } else {
      outerMat.color.set(0x334155);
      outerMat.emissive.set(0x1e293b);
      outerMat.emissiveIntensity = 0.4;
      innerMat.color.set(0x475569);
      innerMat.emissive.set(0x1e293b);
      innerMat.emissiveIntensity = 0.3;
      vortexMat.opacity = 0.1;
      beaconMat.opacity = 0.0;
    }
  };

  const update = (elapsed: number, isNear: boolean) => {
    const spin = isUnlocked ? (isNear ? 2.1 : 1.05) : 0.15;
    vortex.rotation.z = elapsed * spin;
    innerRing.rotation.z = -elapsed * spin * 0.65;
    signMesh.position.y = 6.45 + Math.sin(elapsed * 1.8) * 0.1;
  };

  return { group, position: position.clone(), setUnlocked, update };
}

export function createFloatingParticles(
  tracker: ResourceTracker,
  count: number,
  colorHex: number,
  minR: number,
  maxR: number,
  maxY: number,
  size = 0.15
): { points: THREE.Points; geo: THREE.BufferGeometry; maxY: number } {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = minR + Math.random() * (maxR - minR);
    const a = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = 0.6 + Math.random() * maxY;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  const geo = tracker.geo(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = tracker.mat(
    new THREE.PointsMaterial({
      color: colorHex,
      size,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  return { points: new THREE.Points(geo, mat), geo, maxY };
}

export function driftParticles(
  geo: THREE.BufferGeometry,
  maxY: number,
  speed = 0.01
): void {
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    let y = posAttr.getY(i) + speed;
    if (y > maxY) y = 0.6;
    posAttr.setY(i, y);
  }
  posAttr.needsUpdate = true;
}

export function addFloorGuideLine(
  tracker: ResourceTracker,
  parent: THREE.Group,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  colorHex: string,
  width = 0.2,
  opacity = 0.3
): THREE.Mesh {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const len = Math.max(0.5, Math.hypot(dx, dz) - 2.6);
  const angle = Math.atan2(dx, dz);
  const mat = tracker.mat(
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const mesh = new THREE.Mesh(
    tracker.geo(new THREE.PlaneGeometry(width, len)),
    mat
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = -angle;
  mesh.position.set((fromX + toX) * 0.5, 0.035, (fromZ + toZ) * 0.5);
  parent.add(mesh);
  return mesh;
}
