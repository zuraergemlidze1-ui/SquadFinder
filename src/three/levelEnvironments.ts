import * as THREE from 'three';
import {
  ALLOCATION_CATEGORIES,
  DEFAULT_ALLOCATION,
  LEVEL_STATIONS,
  type AllocationKey,
  type ResourceAllocation,
} from '../types/game';
import { createEsportsCharacter } from './esportsCharacter';
import {
  ResourceTracker,
  addFloorGuideLine,
  createExitPortal,
  createFloatingParticles,
  createStationBadgeTexture,
  createThemedFloorTexture,
  driftParticles,
  type ExitPortalRig,
  type LevelEnvironmentRig,
  type LevelNearTarget,
  type LevelStationNode,
} from './levelShared';

function setupBaseStation(
  tracker: ResourceTracker,
  group: THREE.Group,
  item: (typeof LEVEL_STATIONS)[number][number],
  maxAnisotropy: number,
  subtitle?: string,
  markerY = 2.95,
  ringRadius = 1.9
): {
  root: THREE.Group;
  ringMesh: THREE.Mesh;
  markerMesh: THREE.Mesh;
  updateBadge: (completed: boolean) => void;
} {
  const root = new THREE.Group();
  root.position.set(item.position.x, 0, item.position.z);

  const padMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x0b1328,
      metalness: 0.78,
      roughness: 0.34,
    })
  );
  const pad = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(ringRadius - 0.14, ringRadius + 0.1, 0.12, 24)),
    padMat
  );
  pad.position.y = 0.06;
  pad.receiveShadow = true;
  root.add(pad);

  const ringMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: item.accentHex,
      emissive: item.accentHex,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const ringMesh = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(ringRadius, 0.06, 8, 36)),
    ringMat
  );
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.13;
  root.add(ringMesh);

  const badgeTex = tracker.tex(
    createStationBadgeTexture(
      item.label,
      item.accentHex,
      false,
      maxAnisotropy,
      subtitle
    )
  );
  const markerMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      map: badgeTex,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  const markerMesh = new THREE.Mesh(
    tracker.geo(new THREE.PlaneGeometry(3.2, 0.88)),
    markerMat
  );
  markerMesh.position.set(0, markerY, 0);
  root.add(markerMesh);

  group.add(root);

  const updateBadge = (completed: boolean) => {
    const oldMap = markerMat.map;
    const nextTex = createStationBadgeTexture(
      item.label,
      item.accentHex,
      completed,
      maxAnisotropy,
      subtitle
    );
    markerMat.map = nextTex;
    markerMat.needsUpdate = true;
    tracker.textures.push(nextTex);
    if (oldMap) oldMap.dispose();

    if (completed) {
      ringMat.color.set('#A78BFA');
      ringMat.emissive.set('#7C3AED');
      ringMat.emissiveIntensity = 1.9;
    } else {
      ringMat.color.set(item.accentHex);
      ringMat.emissive.set(item.accentHex);
      ringMat.emissiveIntensity = 1.5;
    }
  };

  return { root, ringMesh, markerMesh, updateBadge };
}

function addFloorDisc(
  tracker: ResourceTracker,
  group: THREE.Group,
  baseHex: string,
  primaryLine: string,
  secondaryLine: string,
  maxAnisotropy: number,
  radius = 135,
  repeat = 20
): void {
  const floorTex = tracker.tex(
    createThemedFloorTexture(baseHex, primaryLine, secondaryLine, maxAnisotropy, repeat)
  );
  const floorMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.4,
      metalness: 0.68,
    })
  );
  const floor = new THREE.Mesh(
    tracker.geo(new THREE.CircleGeometry(radius, 64)),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
}

// ============================================================================
// LEVEL 1 — Gaming Arena (Problem Discovery)
// ============================================================================
function buildLevel1(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 23.5;

  addFloorDisc(
    tracker,
    group,
    '#070D1E',
    'rgba(56, 189, 248, 0.25)',
    'rgba(124, 58, 237, 0.14)',
    maxAnisotropy
  );

  const neonBlue = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 1.5,
    })
  );
  const neonPurple = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.4,
    })
  );
  const metalMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x0c152e, metalness: 0.82, roughness: 0.34 })
  );

  const arenaRing = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(24, 0.14, 10, 72)),
    neonBlue
  );
  arenaRing.rotation.x = Math.PI / 2;
  arenaRing.position.y = 0.08;
  group.add(arenaRing);

  const overheadHalo = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(18.5, 0.16, 10, 64)),
    neonPurple
  );
  overheadHalo.rotation.x = Math.PI / 2;
  overheadHalo.position.y = 12.8;
  group.add(overheadHalo);

  // Center octagon court
  const court = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(3.4, 3.7, 0.08, 8)),
    metalMat
  );
  court.position.set(0, 0.04, 0.5);
  group.add(court);

  // Instanced stadium pillars
  const pillarCount = 16;
  const pillars = new THREE.InstancedMesh(
    tracker.geo(new THREE.BoxGeometry(1.0, 11.0, 1.4)),
    metalMat,
    pillarCount
  );
  const strips = new THREE.InstancedMesh(
    tracker.geo(new THREE.BoxGeometry(0.16, 8.2, 0.16)),
    tracker.mat(new THREE.MeshBasicMaterial({ color: 0xffffff })),
    pillarCount
  );
  const dummy = new THREE.Object3D();
  const cA = new THREE.Color('#2563EB');
  const cB = new THREE.Color('#7C3AED');
  for (let i = 0; i < pillarCount; i++) {
    const a = (i / pillarCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 25.5, 5.5, Math.sin(a) * 25.5);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    dummy.updateMatrix();
    pillars.setMatrixAt(i, dummy.matrix);
    dummy.position.set(Math.cos(a) * 24.7, 4.4, Math.sin(a) * 24.7);
    dummy.updateMatrix();
    strips.setMatrixAt(i, dummy.matrix);
    strips.setColorAt(i, i % 2 === 0 ? cA : cB);
  }
  pillars.instanceMatrix.needsUpdate = true;
  strips.instanceMatrix.needsUpdate = true;
  if (strips.instanceColor) strips.instanceColor.needsUpdate = true;
  group.add(pillars, strips);

  const particles = createFloatingParticles(tracker, 100, 0x7dd3fc, 4, 21, 11);
  group.add(particles.points);

  const gamerPalettes = [
    { armor: 0x102042, trimA: 0x38bdf8, trimAEmissive: 0x0284c7, trimB: 0x60a5fa, trimBEmissive: 0x2563eb, visor: 0x38bdf8, visorEmissive: 0x0ea5e9 },
    { armor: 0x161942, trimA: 0x818cf8, trimAEmissive: 0x4f46e5, trimB: 0x38bdf8, trimBEmissive: 0x2563eb, visor: 0x818cf8, visorEmissive: 0x6366f1 },
    { armor: 0x211442, trimA: 0xa78bfa, trimAEmissive: 0x7c3aed, trimB: 0xc084fc, trimBEmissive: 0x9333ea, visor: 0xc084fc, visorEmissive: 0x7c3aed },
  ];

  const stations: LevelStationNode[] = LEVEL_STATIONS[1].map((item, idx) => {
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, `0${item.index} · E`, 3.1);
    addFloorGuideLine(tracker, group, 0, 0.5, item.position.x, item.position.z, item.accentHex);

    const npc = createEsportsCharacter(gamerPalettes[idx % gamerPalettes.length]);
    npc.root.position.set(0, 0.12, 0);
    npc.root.rotation.y = Math.atan2(item.position.x, item.position.z - 7.5);
    base.root.add(npc.root);
    tracker.onDispose(() => npc.dispose());

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => base.updateBadge(active),
      updateVisual: (elapsed) => {
        npc.updateAnimation(0.016, elapsed + idx * 1.1, 0, false);
      },
    };
  });

  const portal = createExitPortal(tracker, 2, new THREE.Vector3(0, 0, -18.5), maxAnisotropy);
  group.add(portal.group);

  return {
    levelId: 1,
    group,
    bgHex: 0x050914,
    fogDensity: 0.015,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 2,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.5),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.008);
      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 3.1 + Math.sin(elapsed * 2.2 + idx) * 0.09;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 2 — Innovation Lab (Idea: 3 Elements -> Fusion Core)
// ============================================================================
function buildLevel2(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 23.5;

  addFloorDisc(
    tracker,
    group,
    '#061026',
    'rgba(96, 165, 250, 0.28)',
    'rgba(56, 189, 248, 0.18)',
    maxAnisotropy
  );

  const labArchMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x162447, metalness: 0.72, roughness: 0.28 })
  );
  const cyanGlow = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.55,
    })
  );

  // Futuristic lab overhead ribs (clean curved white-cyan dome arches)
  for (let i = 0; i < 4; i++) {
    const arch = new THREE.Mesh(
      tracker.geo(new THREE.TorusGeometry(22.5, 0.28, 8, 56, Math.PI)),
      labArchMat
    );
    arch.rotation.y = (i / 4) * Math.PI;
    group.add(arch);
  }

  // Central Fusion Core Pedestal
  const coreBase = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(2.6, 3.2, 0.5, 6)),
    labArchMat
  );
  coreBase.position.set(0, 0.25, -1.5);
  group.add(coreBase);

  const coreGemMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 0.9,
      metalness: 0.2,
      roughness: 0.15,
    })
  );
  const coreGem = new THREE.Mesh(
    tracker.geo(new THREE.OctahedronGeometry(1.15, 0)),
    coreGemMat
  );
  coreGem.position.set(0, 2.75, -1.5);
  group.add(coreGem);

  const coreRingA = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(1.85, 0.06, 8, 40)),
    cyanGlow
  );
  coreRingA.position.set(0, 2.75, -1.5);
  group.add(coreRingA);

  const coreRingB = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(2.25, 0.05, 8, 40)),
    tracker.mat(
      new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x7c3aed,
        emissiveIntensity: 1.4,
      })
    )
  );
  coreRingB.position.set(0, 2.75, -1.5);
  group.add(coreRingB);

  const particles = createFloatingParticles(tracker, 120, 0x93c5fd, 3, 21, 13, 0.13);
  group.add(particles.points);

  const beamMats: THREE.MeshBasicMaterial[] = [];

  const stations: LevelStationNode[] = LEVEL_STATIONS[2].map((item, idx) => {
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, 'შეაგროვე (E)', 3.25);

    const beamMat = addFloorGuideLine(
      tracker,
      group,
      0,
      -1.5,
      item.position.x,
      item.position.z,
      item.accentHex,
      0.24,
      0.16
    ).material as THREE.MeshBasicMaterial;
    beamMats.push(beamMat);

    // Distinct floating holographic artifact per element
    const artifactGeo =
      idx === 0
        ? new THREE.OctahedronGeometry(0.75, 0)
        : idx === 1
          ? new THREE.TorusKnotGeometry(0.5, 0.16, 48, 8)
          : new THREE.IcosahedronGeometry(0.72, 0);

    const artifactMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: item.accentHex,
        emissive: item.secondaryHex,
        emissiveIntensity: 1.35,
        metalness: 0.35,
        roughness: 0.2,
      })
    );
    const artifact = new THREE.Mesh(tracker.geo(artifactGeo), artifactMat);
    artifact.position.set(0, 1.85, 0);
    base.root.add(artifact);

    const orbitRing = new THREE.Mesh(
      tracker.geo(new THREE.TorusGeometry(1.1, 0.04, 8, 32)),
      tracker.mat(
        new THREE.MeshBasicMaterial({
          color: item.accentHex,
          transparent: true,
          opacity: 0.75,
        })
      )
    );
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = 1.85;
    base.root.add(orbitRing);

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => {
        base.updateBadge(active);
        artifact.visible = !active;
        orbitRing.visible = !active;
        beamMats[idx].opacity = active ? 0.85 : 0.16;
      },
      updateVisual: (elapsed, active) => {
        if (!active) {
          artifact.rotation.y = elapsed * 1.4 + idx;
          artifact.rotation.x = Math.sin(elapsed * 0.9 + idx) * 0.3;
          artifact.position.y = 1.85 + Math.sin(elapsed * 2.1 + idx) * 0.16;
          orbitRing.rotation.z = elapsed * 1.1;
          orbitRing.position.y = artifact.position.y;
        }
      },
    };
  });

  const portal = createExitPortal(tracker, 3, new THREE.Vector3(0, 0, -18.5), maxAnisotropy);
  group.add(portal.group);

  let collectedCount = 0;

  return {
    levelId: 2,
    group,
    bgHex: 0x061024,
    fogDensity: 0.014,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 3,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.5),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.009);
      const speedMul = 1 + collectedCount * 0.6;
      coreGem.rotation.y = elapsed * 0.9 * speedMul;
      coreGem.rotation.x = Math.sin(elapsed * 0.8) * 0.25;
      coreGem.scale.setScalar(0.9 + collectedCount * 0.18 + Math.sin(elapsed * 2.4) * 0.04);
      coreRingA.rotation.x = elapsed * 0.7 * speedMul;
      coreRingA.rotation.y = elapsed * 0.5;
      coreRingB.rotation.y = -elapsed * 0.85 * speedMul;
      coreRingB.rotation.z = elapsed * 0.4;

      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 3.25 + Math.sin(elapsed * 2.2 + idx) * 0.08;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      collectedCount = ids.length;
      coreGemMat.emissiveIntensity = 0.7 + collectedCount * 0.55;
      coreGemMat.color.set(collectedCount >= 3 ? '#C084FC' : '#38BDF8');
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 3 — Squad Center (Product: Pick 3 Compatible Demo Gamers)
// ============================================================================
function buildLevel3(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 24;

  addFloorDisc(
    tracker,
    group,
    '#071022',
    'rgba(59, 130, 246, 0.25)',
    'rgba(167, 139, 250, 0.18)',
    maxAnisotropy
  );

  const deckMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x101c3a, metalness: 0.78, roughness: 0.3 })
  );
  const accentMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 1.5,
    })
  );

  // Central Squad Hologram Table with 3 filling team slot nodes
  const table = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(3.2, 3.6, 0.85, 24)),
    deckMat
  );
  table.position.set(0, 0.425, -1.5);
  group.add(table);

  const tableRing = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(3.25, 0.08, 8, 48)),
    accentMat
  );
  tableRing.rotation.x = Math.PI / 2;
  tableRing.position.set(0, 0.87, -1.5);
  group.add(tableRing);

  const slotOrbs: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const a = ((i - 1) * Math.PI) / 3 - Math.PI / 2;
    const mat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x0f172a,
        emissiveIntensity: 0.4,
        metalness: 0.3,
        roughness: 0.25,
      })
    );
    slotOrbs.push(mat);
    const orb = new THREE.Mesh(tracker.geo(new THREE.SphereGeometry(0.45, 16, 16)), mat);
    orb.position.set(Math.cos(a) * 1.45, 1.65, -1.5 + Math.sin(a) * 1.45);
    group.add(orb);
  }

  // Twin curved backdrop holographic screens
  const screenMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    })
  );
  for (let s = -1; s <= 1; s += 2) {
    const screen = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(0.25, 6.2, 10.5)),
      screenMat
    );
    screen.position.set(s * 18.5, 4.2, -3);
    screen.rotation.y = s * -0.35;
    group.add(screen);
  }

  const particles = createFloatingParticles(tracker, 95, 0x60a5fa, 4, 21, 10);
  group.add(particles.points);

  const matePalettes = [
    { armor: 0x0f2544, trimA: 0x38bdf8, trimAEmissive: 0x0284c7, trimB: 0x60a5fa, trimBEmissive: 0x2563eb, visor: 0x38bdf8, visorEmissive: 0x0ea5e9 },
    { armor: 0x151e48, trimA: 0x60a5fa, trimAEmissive: 0x2563eb, trimB: 0x818cf8, trimBEmissive: 0x4f46e5, visor: 0x60a5fa, visorEmissive: 0x3b82f6 },
    { armor: 0x211442, trimA: 0xa78bfa, trimAEmissive: 0x7c3aed, trimB: 0x38bdf8, trimBEmissive: 0x2563eb, visor: 0xa78bfa, visorEmissive: 0x7c3aed },
    { armor: 0x2a1d14, trimA: 0xf59e0b, trimAEmissive: 0xd97706, trimB: 0xfbbf24, trimBEmissive: 0xb45309, visor: 0xfbbf24, visorEmissive: 0xd97706 },
  ];

  const stations: LevelStationNode[] = LEVEL_STATIONS[3].map((item, idx) => {
    const base = setupBaseStation(
      tracker,
      group,
      item,
      maxAnisotropy,
      item.compatible ? 'CS2 · საღამო (E)' : 'Fortnite · დილა (E)',
      3.15
    );
    const guide = addFloorGuideLine(
      tracker,
      group,
      0,
      -1.5,
      item.position.x,
      item.position.z,
      item.accentHex,
      0.2,
      item.compatible ? 0.2 : 0.1
    );
    const guideMat = guide.material as THREE.MeshBasicMaterial;

    const npc = createEsportsCharacter(matePalettes[idx % matePalettes.length]);
    npc.root.position.set(0, 0.12, 0);
    npc.root.rotation.y = Math.atan2(item.position.x, item.position.z - 6);
    base.root.add(npc.root);
    tracker.onDispose(() => npc.dispose());

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => {
        base.updateBadge(active);
        guideMat.opacity = active ? 0.85 : item.compatible ? 0.2 : 0.1;
      },
      updateVisual: (elapsed) => {
        npc.updateAnimation(0.016, elapsed + idx * 0.9, 0, false);
      },
    };
  });

  const portal = createExitPortal(tracker, 4, new THREE.Vector3(0, 0, -19), maxAnisotropy);
  group.add(portal.group);

  return {
    levelId: 3,
    group,
    bgHex: 0x050a18,
    fogDensity: 0.0145,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 4,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.8),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.008);
      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 3.15 + Math.sin(elapsed * 2.1 + idx) * 0.08;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      slotOrbs.forEach((orbMat, i) => {
        const filled = i < ids.length;
        orbMat.color.set(filled ? '#38BDF8' : '#1E293B');
        orbMat.emissive.set(filled ? '#7C3AED' : '#0F172A');
        orbMat.emissiveIntensity = filled ? 1.85 : 0.3;
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 4 — Gaming City (Market: 3 Target Audiences)
// ============================================================================
function buildLevel4(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 24;

  addFloorDisc(
    tracker,
    group,
    '#060816',
    'rgba(129, 140, 248, 0.25)',
    'rgba(192, 132, 252, 0.14)',
    maxAnisotropy,
    140,
    24
  );

  // Instanced neon skyscraper skyline encircling the plaza
  const towerCount = 34;
  const towerGeo = tracker.geo(new THREE.BoxGeometry(4.2, 1, 4.2));
  const towerMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x0a1026, metalness: 0.78, roughness: 0.32 })
  );
  const towers = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);

  const windowStripGeo = tracker.geo(new THREE.BoxGeometry(4.32, 0.28, 0.4));
  const windowStripMat = tracker.mat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const windowStrips = new THREE.InstancedMesh(windowStripGeo, windowStripMat, towerCount);

  const dummy = new THREE.Object3D();
  const cityPalette = [
    new THREE.Color('#38BDF8'),
    new THREE.Color('#818CF8'),
    new THREE.Color('#C084FC'),
  ];

  for (let i = 0; i < towerCount; i++) {
    const a = (i / towerCount) * Math.PI * 2;
    const dist = 28 + (i % 4) * 5.5;
    const h = 10 + ((i * 7) % 24);
    const x = Math.cos(a) * dist;
    const z = Math.sin(a) * dist;
    dummy.position.set(x, h * 0.5, z);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    towers.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, h * 0.72, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    windowStrips.setMatrixAt(i, dummy.matrix);
    windowStrips.setColorAt(i, cityPalette[i % cityPalette.length]);
  }
  towers.instanceMatrix.needsUpdate = true;
  windowStrips.instanceMatrix.needsUpdate = true;
  if (windowStrips.instanceColor) windowStrips.instanceColor.needsUpdate = true;
  group.add(towers, windowStrips);

  // Overhead highway light-rings representing urban sky-lanes
  const skyLaneA = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(23, 0.08, 6, 72)),
    tracker.mat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }))
  );
  skyLaneA.rotation.x = Math.PI / 2;
  skyLaneA.position.y = 14.5;
  group.add(skyLaneA);

  const particles = createFloatingParticles(tracker, 130, 0xc084fc, 6, 26, 18, 0.16);
  group.add(particles.points);

  const stations: LevelStationNode[] = LEVEL_STATIONS[4].map((item, idx) => {
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, 'აღმოაჩინე (E)', 4.2, 2.0);
    const beamMat = addFloorGuideLine(
      tracker,
      group,
      0,
      2,
      item.position.x,
      item.position.z,
      item.accentHex,
      0.34,
      0.22
    ).material as THREE.MeshBasicMaterial;

    // Urban district hologram kiosk monument
    const kioskMat = tracker.mat(
      new THREE.MeshStandardMaterial({ color: 0x111a36, metalness: 0.82, roughness: 0.28 })
    );
    const kiosk = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(1.4, 2.6 + idx * 0.25, 1.4)),
      kioskMat
    );
    kiosk.position.y = (2.6 + idx * 0.25) * 0.5;
    base.root.add(kiosk);

    const holoMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: item.accentHex,
        emissive: item.accentHex,
        emissiveIntensity: 1.5,
      })
    );
    const holoCube = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(0.85, 0.85, 0.85)),
      holoMat
    );
    holoCube.position.y = 3.25 + idx * 0.15;
    base.root.add(holoCube);

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => {
        base.updateBadge(active);
        beamMat.opacity = active ? 0.85 : 0.22;
        holoMat.emissive.set(active ? '#A78BFA' : item.accentHex);
      },
      updateVisual: (elapsed) => {
        holoCube.rotation.y = elapsed * 1.1 + idx;
        holoCube.rotation.x = Math.sin(elapsed * 0.8 + idx) * 0.35;
      },
    };
  });

  const portal = createExitPortal(tracker, 5, new THREE.Vector3(0, 0, -19), maxAnisotropy);
  group.add(portal.group);

  return {
    levelId: 4,
    group,
    bgHex: 0x050716,
    fogDensity: 0.014,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 5,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.8),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.011);
      skyLaneA.rotation.z = elapsed * 0.08;
      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 4.35 + Math.sin(elapsed * 2 + idx) * 0.1;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 5 — Marketing Hub (GTM: Activate 3 Broadcast Channels)
// ============================================================================
function buildLevel5(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 23.5;

  addFloorDisc(
    tracker,
    group,
    '#08071c',
    'rgba(167, 139, 250, 0.28)',
    'rgba(56, 189, 248, 0.14)',
    maxAnisotropy
  );

  // Central Signal Relay Spire
  const spireMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x16143a, metalness: 0.85, roughness: 0.24 })
  );
  const spire = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.35, 1.35, 9.5, 8)),
    spireMat
  );
  spire.position.set(0, 4.75, -1.5);
  group.add(spire);

  const pulseRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      tracker.geo(new THREE.TorusGeometry(1.4, 0.06, 8, 36)),
      tracker.mat(
        new THREE.MeshBasicMaterial({
          color: 0xa78bfa,
          transparent: true,
          opacity: 0.55,
        })
      )
    );
    r.rotation.x = Math.PI / 2;
    r.position.set(0, 8.8, -1.5);
    group.add(r);
    pulseRings.push(r);
  }

  const particles = createFloatingParticles(tracker, 100, 0xa78bfa, 4, 21, 13);
  group.add(particles.points);

  const stations: LevelStationNode[] = LEVEL_STATIONS[5].map((item, idx) => {
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, 'გაააქტიურე (E)', 4.1);
    const guideMat = addFloorGuideLine(
      tracker,
      group,
      0,
      -1.5,
      item.position.x,
      item.position.z,
      item.accentHex,
      0.24,
      0.16
    ).material as THREE.MeshBasicMaterial;

    // Broadcast transmitter tower + rotating dish
    const tower = new THREE.Mesh(
      tracker.geo(new THREE.CylinderGeometry(0.3, 0.75, 2.7, 6)),
      spireMat
    );
    tower.position.y = 1.35;
    base.root.add(tower);

    const dishMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x1e293b,
        emissiveIntensity: 0.35,
        metalness: 0.65,
        roughness: 0.25,
      })
    );
    const dish = new THREE.Mesh(
      tracker.geo(new THREE.ConeGeometry(0.95, 0.75, 16, 1, true)),
      dishMat
    );
    dish.position.y = 2.95;
    dish.rotation.x = Math.PI * 0.35;
    base.root.add(dish);

    // Overhead signal laser connecting tower -> central spire when activated
    const dx = -item.position.x;
    const dz = -1.5 - item.position.z;
    const dist = Math.hypot(dx, dz);
    const beamMat = tracker.mat(
      new THREE.MeshBasicMaterial({
        color: item.accentHex,
        transparent: true,
        opacity: 0.06,
      })
    );
    const laser = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(0.12, 0.12, dist)),
      beamMat
    );
    laser.position.set(item.position.x * 0.5, 5.2, (item.position.z - 1.5) * 0.5);
    laser.lookAt(0, 8.2, -1.5);
    group.add(laser);

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => {
        base.updateBadge(active);
        guideMat.opacity = active ? 0.85 : 0.16;
        beamMat.opacity = active ? 0.9 : 0.06;
        dishMat.color.set(active ? item.accentHex : '#334155');
        dishMat.emissive.set(active ? item.accentHex : '#1E293B');
        dishMat.emissiveIntensity = active ? 1.8 : 0.35;
      },
      updateVisual: (elapsed, active) => {
        dish.rotation.z = elapsed * (active ? 2.2 : 0.35) + idx;
      },
    };
  });

  const portal = createExitPortal(tracker, 6, new THREE.Vector3(0, 0, -18.5), maxAnisotropy);
  group.add(portal.group);

  let activeCount = 0;

  return {
    levelId: 5,
    group,
    bgHex: 0x07061a,
    fogDensity: 0.0145,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 6,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.6),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.009);
      pulseRings.forEach((r, idx) => {
        const phase = (elapsed * (0.45 + activeCount * 0.25) + idx / 3) % 1;
        const scale = 0.8 + phase * (3.5 + activeCount * 1.4);
        r.scale.setScalar(scale);
        (r.material as THREE.MeshBasicMaterial).opacity =
          (1 - phase) * (0.25 + activeCount * 0.2);
      });
      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 4.1 + Math.sin(elapsed * 2 + idx) * 0.09;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      activeCount = ids.length;
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 6 — Business Center (Business Model: 3 Revenue Sources)
// ============================================================================
function buildLevel6(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 23.5;

  addFloorDisc(
    tracker,
    group,
    '#05101a',
    'rgba(34, 211, 238, 0.26)',
    'rgba(99, 102, 241, 0.16)',
    maxAnisotropy
  );

  const atriumMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x0e1d30, metalness: 0.85, roughness: 0.22 })
  );

  // Atrium colonnade ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(1.1, 13.5, 1.1)),
      atriumMat
    );
    col.position.set(Math.cos(a) * 23, 6.75, Math.sin(a) * 23);
    group.add(col);
  }

  // Central Geometric Value Core
  const coreMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      metalness: 0.45,
      roughness: 0.18,
    })
  );
  const coreCube = new THREE.Mesh(
    tracker.geo(new THREE.DodecahedronGeometry(1.35, 0)),
    coreMat
  );
  coreCube.position.set(0, 2.8, -1.5);
  group.add(coreCube);

  const coreBase = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(2.3, 2.8, 0.42, 6)),
    atriumMat
  );
  coreBase.position.set(0, 0.21, -1.5);
  group.add(coreBase);

  const particles = createFloatingParticles(tracker, 105, 0x22d3ee, 4, 21, 12);
  group.add(particles.points);

  const stations: LevelStationNode[] = LEVEL_STATIONS[6].map((item, idx) => {
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, 'დააკავშირე (E)', 4.15);
    const guideMat = addFloorGuideLine(
      tracker,
      group,
      0,
      -1.5,
      item.position.x,
      item.position.z,
      item.accentHex,
      0.32,
      0.16
    ).material as THREE.MeshBasicMaterial;

    // Sleek monolithic revenue vault
    const vaultMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: 0x10243d,
        metalness: 0.86,
        roughness: 0.2,
      })
    );
    const vault = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(1.6, 3.2, 0.9)),
      vaultMat
    );
    vault.position.y = 1.6;
    base.root.add(vault);

    const trimMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: item.accentHex,
        emissive: item.secondaryHex,
        emissiveIntensity: 0.65,
      })
    );
    const trim = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(1.72, 0.24, 1.0)),
      trimMat
    );
    trim.position.y = 2.85;
    base.root.add(trim);

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
      setActive: (active) => {
        base.updateBadge(active);
        guideMat.opacity = active ? 0.9 : 0.16;
        trimMat.emissiveIntensity = active ? 2.1 : 0.65;
      },
      updateVisual: (elapsed, active) => {
        trim.position.y = 2.6 + Math.sin(elapsed * (active ? 2.8 : 1.1) + idx) * 0.22;
      },
    };
  });

  const portal = createExitPortal(tracker, 7, new THREE.Vector3(0, 0, -18.5), maxAnisotropy);
  group.add(portal.group);

  let connectedCount = 0;

  return {
    levelId: 6,
    group,
    bgHex: 0x050e18,
    fogDensity: 0.014,
    stations,
    consolePosition: null,
    portalPosition: portal.position,
    nextLevelId: 7,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 7.6),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, 0.009);
      coreCube.rotation.y = elapsed * (0.65 + connectedCount * 0.4);
      coreCube.rotation.x = Math.sin(elapsed * 0.7) * 0.25;
      coreCube.position.y = 2.8 + Math.sin(elapsed * 1.8) * 0.16;
      stations.forEach((s, idx) => {
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.markerMesh.position.y = 4.15 + Math.sin(elapsed * 2 + idx) * 0.09;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
        s.updateVisual?.(elapsed, s.isCompleted, near);
      });
      portal.update(elapsed, nearTarget?.type === 'portal');
    },
    setState: (ids, unlocked) => {
      const set = new Set(ids);
      connectedCount = ids.length;
      coreMat.emissiveIntensity = 0.75 + connectedCount * 0.55;
      coreMat.color.set(connectedCount >= 3 ? '#C084FC' : '#22D3EE');
      stations.forEach((s) => {
        const active = set.has(s.item.id);
        if (active !== s.isCompleted) {
          s.isCompleted = active;
          s.setActive?.(active);
        }
      });
      portal.setUnlocked(unlocked);
    },
    dispose: () => tracker.dispose(),
  };
}

// ============================================================================
// LEVEL 7 — Final Arena (Grant: Virtual Resource Allocation + Victory Crown)
// ============================================================================
function buildLevel7(maxAnisotropy: number): LevelEnvironmentRig {
  const tracker = new ResourceTracker();
  const group = new THREE.Group();
  const arenaRadius = 24;

  addFloorDisc(
    tracker,
    group,
    '#08071a',
    'rgba(192, 132, 252, 0.3)',
    'rgba(56, 189, 248, 0.18)',
    maxAnisotropy
  );

  // Grand Championship Arches framing the final arena
  const archMat = tracker.mat(
    new THREE.MeshStandardMaterial({ color: 0x16143a, metalness: 0.85, roughness: 0.25 })
  );
  for (let i = 0; i < 3; i++) {
    const a = new THREE.Mesh(
      tracker.geo(new THREE.TorusGeometry(21 + i * 2.1, 0.28, 10, 64, Math.PI)),
      archMat
    );
    a.position.z = -5 - i * 2.2;
    group.add(a);
  }

  // Central Allocation Console & Trophy Crown
  const consolePosition = new THREE.Vector3(0, 0, -1.5);
  const consolePedestal = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(2.3, 2.75, 0.9, 8)),
    archMat
  );
  consolePedestal.position.set(0, 0.45, -1.5);
  group.add(consolePedestal);

  const consoleRingMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.75,
    })
  );
  const consoleRing = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(2.6, 0.08, 8, 48)),
    consoleRingMat
  );
  consoleRing.rotation.x = Math.PI / 2;
  consoleRing.position.set(0, 0.92, -1.5);
  group.add(consoleRing);

  const crownMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xc084fc,
      emissiveIntensity: 0.85,
      metalness: 0.82,
      roughness: 0.18,
    })
  );
  const crown = new THREE.Mesh(
    tracker.geo(new THREE.TorusKnotGeometry(0.92, 0.22, 64, 10)),
    crownMat
  );
  crown.position.set(0, 2.8, -1.5);
  group.add(crown);

  const consoleSignTex = tracker.tex(
    createStationBadgeTexture('განაწილების პულტი', '#C084FC', false, maxAnisotropy, 'E · გადანაწილება')
  );
  const consoleSignMat = tracker.mat(
    new THREE.MeshBasicMaterial({ map: consoleSignTex, transparent: true, side: THREE.DoubleSide })
  );
  const consoleSign = new THREE.Mesh(
    tracker.geo(new THREE.PlaneGeometry(3.4, 0.92)),
    consoleSignMat
  );
  consoleSign.position.set(0, 4.65, -1.5);
  group.add(consoleSign);

  const particles = createFloatingParticles(tracker, 150, 0xe879f9, 3, 22, 16, 0.17);
  group.add(particles.points);

  const pillarMeshes: Record<AllocationKey, THREE.Mesh> = {} as Record<AllocationKey, THREE.Mesh>;
  const badgeUpdaters: Array<(done: boolean) => void> = [];

  const stations: LevelStationNode[] = LEVEL_STATIONS[7].map((item, idx) => {
    const key = ALLOCATION_CATEGORIES[idx].key;
    const base = setupBaseStation(tracker, group, item, maxAnisotropy, 'E · პარამეტრი', 5.4, 1.9);
    addFloorGuideLine(tracker, group, 0, -1.5, item.position.x, item.position.z, item.accentHex, 0.24, 0.35);

    const pillarMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: item.accentHex,
        emissive: item.secondaryHex,
        emissiveIntensity: 1.3,
        metalness: 0.3,
        roughness: 0.2,
      })
    );
    const pillar = new THREE.Mesh(
      tracker.geo(new THREE.BoxGeometry(1.5, 1, 1.5)),
      pillarMat
    );
    pillar.position.y = 0.5;
    base.root.add(pillar);
    pillarMeshes[key] = pillar;
    badgeUpdaters.push(base.updateBadge);

    return {
      item,
      root: base.root,
      ringMesh: base.ringMesh,
      markerMesh: base.markerMesh,
      position: new THREE.Vector3(item.position.x, 0, item.position.z),
      isCompleted: false,
    };
  });

  let currentAlloc: ResourceAllocation = { ...DEFAULT_ALLOCATION };
  let isConfirmed = false;

  const applyAllocationHeights = () => {
    ALLOCATION_CATEGORIES.forEach((cat) => {
      const value = currentAlloc[cat.key];
      const h = Math.max(0.5, (value / 100) * 9.5 + 0.6);
      const mesh = pillarMeshes[cat.key];
      mesh.scale.y = h;
      mesh.position.y = h * 0.5 + 0.12;
    });
  };
  applyAllocationHeights();

  return {
    levelId: 7,
    group,
    bgHex: 0x060618,
    fogDensity: 0.0135,
    stations,
    consolePosition,
    consoleSignMesh: consoleSign,
    portalPosition: null,
    nextLevelId: null,
    arenaRadius,
    spawnPosition: new THREE.Vector3(0, 0, 8.2),
    update: (_delta, elapsed, nearTarget) => {
      driftParticles(particles.geo, particles.maxY, isConfirmed ? 0.032 : 0.01);
      crown.rotation.y = elapsed * (isConfirmed ? 2.1 : 0.85);
      crown.position.y = 2.85 + Math.sin(elapsed * 2.2) * 0.18;
      consoleSign.position.y = 4.65 + Math.sin(elapsed * 2.0) * 0.09;
      consoleRing.scale.setScalar(
        THREE.MathUtils.lerp(
          consoleRing.scale.x,
          nearTarget?.type === 'console' ? 1.09 : 1.0,
          0.14
        )
      );
      stations.forEach((s, idx) => {
        const key = ALLOCATION_CATEGORIES[idx].key;
        const h = Math.max(0.5, (currentAlloc[key] / 100) * 9.5 + 0.6);
        s.markerMesh.position.y = h + 1.2 + Math.sin(elapsed * 2.0 + idx) * 0.09;
        const near = nearTarget?.type === 'station' && nearTarget.id === s.item.id;
        s.ringMesh.scale.setScalar(THREE.MathUtils.lerp(s.ringMesh.scale.x, near ? 1.1 : 1.0, 0.14));
      });
    },
    setState: (_ids, _unlocked, allocation, confirmed) => {
      if (allocation) {
        currentAlloc = { ...allocation };
        applyAllocationHeights();
      }
      const nextConfirmed = Boolean(confirmed);
      if (nextConfirmed !== isConfirmed) {
        isConfirmed = nextConfirmed;
        crownMat.emissiveIntensity = isConfirmed ? 2.0 : 0.85;
        badgeUpdaters.forEach((fn) => fn(isConfirmed));

        const oldSign = consoleSignMat.map;
        const nextTex = createStationBadgeTexture(
          'განაწილების პულტი',
          isConfirmed ? '#FDE047' : '#C084FC',
          isConfirmed,
          maxAnisotropy,
          'E · გადანაწილება'
        );
        consoleSignMat.map = nextTex;
        consoleSignMat.needsUpdate = true;
        tracker.textures.push(nextTex);
        if (oldSign) oldSign.dispose();
      }
    },
    dispose: () => tracker.dispose(),
  };
}

export function buildLevelEnvironment(
  levelId: number,
  maxAnisotropy: number
): LevelEnvironmentRig {
  switch (levelId) {
    case 1:
      return buildLevel1(maxAnisotropy);
    case 2:
      return buildLevel2(maxAnisotropy);
    case 3:
      return buildLevel3(maxAnisotropy);
    case 4:
      return buildLevel4(maxAnisotropy);
    case 5:
      return buildLevel5(maxAnisotropy);
    case 6:
      return buildLevel6(maxAnisotropy);
    case 7:
      return buildLevel7(maxAnisotropy);
    default:
      return buildLevel1(maxAnisotropy);
  }
}
