import * as THREE from 'three';
import { GAME_LEVELS, type GameLevel } from '../types/game';
import {
  createArenaFloorTexture,
  createPortalSignTexture,
  createPortalVortexTexture,
} from './esportsTextures';

export interface PortalNode {
  level: GameLevel;
  group: THREE.Group;
  position: THREE.Vector3;
  facingAngle: number;
  vortexMesh: THREE.Mesh;
  innerRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  signMesh: THREE.Mesh;
  accentHex: string;
  secondaryHex: string;
  isCompleted: boolean;
}

export interface EsportsArenaRig {
  group: THREE.Group;
  portals: PortalNode[];
  arenaRadius: number;
  updatePortals: (elapsed: number, nearLevelId: number | null) => void;
  setPortalStates: (completedIds: number[], maxUnlockedLevelId: number) => void;
  dispose: () => void;
}

const PORTAL_PALETTES: Array<{ accent: string; secondary: string }> = [
  { accent: '#38BDF8', secondary: '#2563EB' }, // 1. პრობლემა
  { accent: '#60A5FA', secondary: '#4F46E5' }, // 2. იდეა
  { accent: '#3B82F6', secondary: '#7C3AED' }, // 3. პროდუქტი
  { accent: '#818CF8', secondary: '#6D28D9' }, // 4. ბაზარი
  { accent: '#A78BFA', secondary: '#7C3AED' }, // 5. ბაზარზე გასვლის სტრატეგია
  { accent: '#22D3EE', secondary: '#6366F1' }, // 6. ბიზნესმოდელი
  { accent: '#C084FC', secondary: '#38BDF8' }, // 7. გრანტი
];

export function createEsportsArena(maxAnisotropy: number): EsportsArenaRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };
  const trackTex = <T extends THREE.Texture>(tex: T): T => {
    textures.push(tex);
    return tex;
  };

  const arenaRadius = 31;

  // Vast horizon ground plane extending into fog (never boxed inside walls)
  const floorTex = trackTex(createArenaFloorTexture(maxAnisotropy));
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.65,
    })
  );
  const floor = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(140, 64)),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Central Spawn Hub Platform (elevated >= 0.03 to eliminate Z-fighting)
  const hubMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d152b,
      roughness: 0.35,
      metalness: 0.78,
    })
  );
  const hubTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const hubVioletTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.3,
    })
  );

  const hubDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.4, 4.9, 0.14, 8)),
    hubMetalMat
  );
  hubDisc.position.y = 0.07;
  hubDisc.receiveShadow = true;
  group.add(hubDisc);

  const hubRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.55, 0.06, 8, 48)),
    hubTrimMat
  );
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.y = 0.145;
  group.add(hubRing);

  const hubInnerRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.6, 0.045, 8, 40)),
    hubVioletTrimMat
  );
  hubInnerRing.rotation.x = Math.PI / 2;
  hubInnerRing.position.y = 0.15;
  group.add(hubInnerRing);

  // Overhead Esports Arena Halo Rings
  const halo1 = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(21, 0.18, 10, 72)),
    hubTrimMat
  );
  halo1.rotation.x = Math.PI / 2;
  halo1.position.y = 14.5;
  group.add(halo1);

  const halo2 = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(28.5, 0.14, 10, 72)),
    hubVioletTrimMat
  );
  halo2.rotation.x = Math.PI / 2;
  halo2.position.y = 18.2;
  group.add(halo2);

  // Instanced Perimeter Arena Buttress Pylons (single draw call)
  const pylonCount = 24;
  const pylonGeo = trackGeo(new THREE.BoxGeometry(1.1, 12.5, 1.8));
  const pylonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b1226,
      roughness: 0.38,
      metalness: 0.82,
    })
  );
  const pylonInstances = new THREE.InstancedMesh(pylonGeo, pylonMat, pylonCount);
  pylonInstances.castShadow = false;
  pylonInstances.receiveShadow = true;

  const stripGeo = trackGeo(new THREE.BoxGeometry(0.18, 9.5, 0.18));
  const stripMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const stripInstances = new THREE.InstancedMesh(stripGeo, stripMat, pylonCount);

  const dummy = new THREE.Object3D();
  const colorA = new THREE.Color('#2563EB');
  const colorB = new THREE.Color('#7C3AED');

  for (let i = 0; i < pylonCount; i++) {
    const angle = (i / pylonCount) * Math.PI * 2;
    const dist = 34;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const scaleY = 0.88 + (i % 3) * 0.14;

    dummy.position.set(x, (12.5 * scaleY) / 2, z);
    dummy.rotation.set(0, -angle + Math.PI / 2, 0);
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    pylonInstances.setMatrixAt(i, dummy.matrix);

    const sx = Math.cos(angle) * (dist - 0.95);
    const sz = Math.sin(angle) * (dist - 0.95);
    dummy.position.set(sx, 5.2, sz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stripInstances.setMatrixAt(i, dummy.matrix);
    stripInstances.setColorAt(i, i % 2 === 0 ? colorA : colorB);
  }
  pylonInstances.instanceMatrix.needsUpdate = true;
  pylonInstances.computeBoundingSphere();
  stripInstances.instanceMatrix.needsUpdate = true;
  if (stripInstances.instanceColor) stripInstances.instanceColor.needsUpdate = true;
  stripInstances.computeBoundingSphere();
  group.add(pylonInstances);
  group.add(stripInstances);

  // Ambient floating esports energy particles
  const particleCount = 160;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 6 + Math.random() * 28;
    const a = Math.random() * Math.PI * 2;
    particlePositions[i * 3] = Math.cos(a) * r;
    particlePositions[i * 3 + 1] = 0.6 + Math.random() * 14;
    particlePositions[i * 3 + 2] = Math.sin(a) * r;
  }
  const particleGeo = trackGeo(new THREE.BufferGeometry());
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = trackMat(
    new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.16,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  const particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);

  // 7 Distinct Level Portals arranged in a grand forward arc
  const portals: PortalNode[] = [];
  const portalArcRadius = 21.5;
  const startAngle = -Math.PI * 0.78;
  const endAngle = Math.PI * 0.78;

  const pedestalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0e1730,
      metalness: 0.82,
      roughness: 0.3,
    })
  );
  const pillarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101c3a,
      metalness: 0.86,
      roughness: 0.24,
    })
  );

  // Shared geometries across all 7 portals
  const baseGeo = trackGeo(new THREE.BoxGeometry(5.6, 0.34, 2.2));
  const archPillarGeo = trackGeo(new THREE.BoxGeometry(0.55, 5.4, 0.75));
  const outerRingGeo = trackGeo(new THREE.TorusGeometry(2.35, 0.16, 12, 48));
  const innerRingGeo = trackGeo(new THREE.TorusGeometry(1.92, 0.065, 8, 36));
  const vortexGeo = trackGeo(new THREE.CircleGeometry(1.88, 36));
  const signGeo = trackGeo(new THREE.PlaneGeometry(5.1, 1.28));
  const beaconGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.65, 16, 12, 1, true));

  GAME_LEVELS.forEach((level, idx) => {
    const t = GAME_LEVELS.length > 1 ? idx / (GAME_LEVELS.length - 1) : 0.5;
    // Fan across the forward hemisphere centered at -Z (angle = 0 -> (0, -R))
    const arcAngle = startAngle + (endAngle - startAngle) * t;
    const x = Math.sin(arcAngle) * portalArcRadius;
    const z = -Math.cos(arcAngle) * portalArcRadius;

    const palette = PORTAL_PALETTES[idx % PORTAL_PALETTES.length];
    const pGroup = new THREE.Group();
    pGroup.position.set(x, 0, z);
    // Face directly inward toward the central spawn hub (0, 0, 0)
    const facingAngle = Math.atan2(-x, -z);
    pGroup.rotation.y = facingAngle;

    // Leading-line floor energy pathway connecting spawn hub to portal
    const pathLen = portalArcRadius - 6.4;
    const pathMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: palette.accent,
        transparent: true,
        opacity: 0.34,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const pathMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.26, pathLen)),
      pathMat
    );
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.set(0, 0.04, 1.2 + pathLen / 2);
    pGroup.add(pathMesh);

    // Pedestal base
    const base = new THREE.Mesh(baseGeo, pedestalMat);
    base.position.y = 0.17;
    base.receiveShadow = true;
    base.castShadow = true;
    pGroup.add(base);

    // Left and right architectural pylons
    const leftPillar = new THREE.Mesh(archPillarGeo, pillarMat);
    leftPillar.position.set(-2.35, 2.85, 0);
    leftPillar.castShadow = true;
    pGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(archPillarGeo, pillarMat);
    rightPillar.position.set(2.35, 2.85, 0);
    rightPillar.castShadow = true;
    pGroup.add(rightPillar);

    // Neon outer ring
    const outerRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: palette.accent,
        emissive: palette.accent,
        emissiveIntensity: 1.5,
        metalness: 0.3,
        roughness: 0.2,
      })
    );
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.position.set(0, 2.95, 0);
    pGroup.add(outerRing);

    // Rotating geometric inner ring
    const innerRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: palette.secondary,
        emissive: palette.secondary,
        emissiveIntensity: 1.3,
        metalness: 0.4,
        roughness: 0.25,
      })
    );
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.position.set(0, 2.95, 0.05);
    pGroup.add(innerRing);

    // Energy vortex disc
    const vortexTex = trackTex(
      createPortalVortexTexture(palette.accent, palette.secondary, maxAnisotropy)
    );
    const vortexMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: vortexTex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    vortexMesh.position.set(0, 2.95, 0.02);
    pGroup.add(vortexMesh);

    // Subtle vertical neon beacon pillar
    const beaconMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: palette.accent,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(0, 13.5, 0);
    pGroup.add(beacon);

    // Georgian level nameplate floating above arch
    const signTex = trackTex(
      createPortalSignTexture(level.id, level.title, palette.accent, false, maxAnisotropy)
    );
    const signMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: signTex,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set(0, 6.45, 0);
    pGroup.add(signMesh);

    group.add(pGroup);

    portals.push({
      level,
      group: pGroup,
      position: new THREE.Vector3(x, 0, z),
      facingAngle,
      vortexMesh,
      innerRing,
      outerRing,
      signMesh,
      accentHex: palette.accent,
      secondaryHex: palette.secondary,
      isCompleted: false,
    });
  });

  const portalStateCache = new Map<number, string>();

  const setPortalStates = (completedIds: number[], maxUnlockedLevelId: number) => {
    const completedSet = new Set(completedIds);
    portals.forEach((portal) => {
      const done = completedSet.has(portal.level.id);
      const unlocked = portal.level.id <= maxUnlockedLevelId;
      const cacheKey = `${done ? 1 : 0}-${unlocked ? 1 : 0}`;
      if (portalStateCache.get(portal.level.id) === cacheKey) return;
      portalStateCache.set(portal.level.id, cacheKey);
      portal.isCompleted = done;

      const outerMat = portal.outerRing.material as THREE.MeshStandardMaterial;
      const innerMat = portal.innerRing.material as THREE.MeshStandardMaterial;
      const vortexMat = portal.vortexMesh.material as THREE.MeshBasicMaterial;
      const signMat = portal.signMesh.material as THREE.MeshBasicMaterial;
      const oldMap = signMat.map;

      if (!unlocked) {
        outerMat.color.set(0x334155);
        outerMat.emissive.set(0x1e293b);
        outerMat.emissiveIntensity = 0.35;
        innerMat.color.set(0x475569);
        innerMat.emissive.set(0x1e293b);
        innerMat.emissiveIntensity = 0.25;
        vortexMat.opacity = 0.12;
      } else if (done) {
        outerMat.color.set('#A78BFA');
        outerMat.emissive.set('#A78BFA');
        outerMat.emissiveIntensity = 1.9;
        innerMat.color.set('#38BDF8');
        innerMat.emissive.set('#2563EB');
        innerMat.emissiveIntensity = 1.4;
        vortexMat.opacity = 0.88;
      } else {
        outerMat.color.set(portal.accentHex);
        outerMat.emissive.set(portal.accentHex);
        outerMat.emissiveIntensity = 1.5;
        innerMat.color.set(portal.secondaryHex);
        innerMat.emissive.set(portal.secondaryHex);
        innerMat.emissiveIntensity = 1.3;
        vortexMat.opacity = 0.85;
      }

      const nextTex = createPortalSignTexture(
        portal.level.id,
        unlocked ? portal.level.title : `${portal.level.title} (ჩაკეტილია)`,
        unlocked ? (done ? '#A78BFA' : portal.accentHex) : '#475569',
        done,
        maxAnisotropy
      );
      signMat.map = nextTex;
      signMat.needsUpdate = true;
      textures.push(nextTex);
      if (oldMap) oldMap.dispose();
    });
  };

  const updatePortals = (elapsed: number, nearLevelId: number | null) => {
    // Gentle vertical particle drift
    const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      let y = posAttr.getY(i) + 0.008;
      if (y > 14.5) y = 0.6;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    portals.forEach((portal, idx) => {
      const isNear = nearLevelId === portal.level.id;
      const spinSpeed = isNear ? 1.85 : 0.72 + (idx % 3) * 0.14;
      portal.vortexMesh.rotation.z = elapsed * spinSpeed * (idx % 2 === 0 ? 1 : -1);
      portal.innerRing.rotation.z = -elapsed * (spinSpeed * 0.65);

      const pulse = 1 + Math.sin(elapsed * 2.2 + idx) * 0.025;
      const targetScale = isNear ? 1.07 : pulse;
      portal.outerRing.scale.setScalar(
        THREE.MathUtils.lerp(portal.outerRing.scale.x, targetScale, 0.12)
      );

      portal.signMesh.position.y = 6.45 + Math.sin(elapsed * 1.6 + idx * 0.8) * 0.12;
    });
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    portals,
    arenaRadius,
    updatePortals,
    setPortalStates,
    dispose,
  };
}
