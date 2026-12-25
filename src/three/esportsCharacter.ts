import * as THREE from 'three';
import { createContactShadowTexture } from './esportsTextures';

export interface EsportsCharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  updateAnimation: (delta: number, elapsed: number, moveSpeed: number, isSprinting: boolean) => void;
  dispose: () => void;
}

export interface CharacterColorOverrides {
  armor?: number;
  trimA?: number;
  trimAEmissive?: number;
  trimB?: number;
  trimBEmissive?: number;
  visor?: number;
  visorEmissive?: number;
}

export function createEsportsCharacter(
  colors?: CharacterColorOverrides
): EsportsCharacterRig {
  const root = new THREE.Group();
  root.name = 'SquadFinderStriker';

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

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

  // Distinct PBR materials with >= 0.25 roughness/metalness contrast
  const armorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: colors?.armor ?? 0x0f1a33,
      metalness: 0.72,
      roughness: 0.28,
    })
  );

  const underSuitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x090f20,
      metalness: 0.15,
      roughness: 0.68,
    })
  );

  const trimBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: colors?.trimA ?? 0x38bdf8,
      emissive: colors?.trimAEmissive ?? 0x2563eb,
      emissiveIntensity: 1.4,
      metalness: 0.2,
      roughness: 0.25,
    })
  );

  const trimVioletMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: colors?.trimB ?? 0xa78bfa,
      emissive: colors?.trimBEmissive ?? 0x7c3aed,
      emissiveIntensity: 1.35,
      metalness: 0.2,
      roughness: 0.25,
    })
  );

  const visorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: colors?.visor ?? 0x38bdf8,
      emissive: colors?.visorEmissive ?? 0x0ea5e9,
      emissiveIntensity: 1.15,
      metalness: 0.1,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );

  const bootSoleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16223e,
      metalness: 0.85,
      roughness: 0.2,
    })
  );

  // Soft contact shadow grounded flush under feet (y = 0.025)
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.55, 1.55)),
    shadowMat
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  root.add(shadowPlane);

  // Torso (primary silhouette)
  const waist = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.2, 0.24, 8)),
    underSuitMat
  );
  waist.position.y = 0.96;
  waist.castShadow = true;
  bodyPivot.add(waist);

  const chest = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.64, 0.52, 0.36)),
    armorMat
  );
  chest.position.y = 1.3;
  chest.castShadow = true;
  chest.receiveShadow = true;
  bodyPivot.add(chest);

  // Chest beveled upper plate & glowing core emblem
  const collar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.34, 0.14, 6)),
    armorMat
  );
  collar.position.y = 1.6;
  bodyPivot.add(collar);

  const chestCore = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.1, 0)),
    trimBlueMat
  );
  chestCore.position.set(0, 1.34, -0.19);
  chestCore.scale.set(1, 1.35, 0.45);
  bodyPivot.add(chestCore);

  // Dorsal thruster pack (visible cleanly from third-person camera behind character!)
  const packBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.42, 0.19)),
    bootSoleMat
  );
  packBody.position.set(0, 1.32, 0.25);
  packBody.castShadow = true;
  bodyPivot.add(packBody);

  const packWingLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.36, 0.14)),
    armorMat
  );
  packWingLeft.position.set(-0.26, 1.35, 0.27);
  packWingLeft.rotation.z = 0.18;
  bodyPivot.add(packWingLeft);

  const packWingRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.36, 0.14)),
    armorMat
  );
  packWingRight.position.set(0.26, 1.35, 0.27);
  packWingRight.rotation.z = -0.18;
  bodyPivot.add(packWingRight);

  const thrusterGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.22, 6));
  const thrusterLeft = new THREE.Mesh(thrusterGeo, trimBlueMat);
  thrusterLeft.position.set(-0.14, 1.07, 0.26);
  thrusterLeft.rotation.x = Math.PI + 0.18;
  bodyPivot.add(thrusterLeft);

  const thrusterRight = new THREE.Mesh(thrusterGeo, trimVioletMat);
  thrusterRight.position.set(0.14, 1.07, 0.26);
  thrusterRight.rotation.x = Math.PI + 0.18;
  bodyPivot.add(thrusterRight);

  // Back neon spine chevron
  const spineStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 0.3, 0.04)),
    trimBlueMat
  );
  spineStrip.position.set(0, 1.33, 0.35);
  bodyPivot.add(spineStrip);

  // Head + Helmet + Glowing Visor + Esports Headset
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.83, 0);
  bodyPivot.add(headGroup);

  const helmet = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 16, 14)),
    armorMat
  );
  helmet.scale.set(0.95, 1.02, 1.05);
  helmet.castShadow = true;
  headGroup.add(helmet);

  const crestFin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 0.11, 0.38)),
    trimVioletMat
  );
  crestFin.position.set(0, 0.21, 0.04);
  headGroup.add(crestFin);

  const visor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.11, 0.14)),
    visorMat
  );
  visor.position.set(0, 0.01, -0.2);
  headGroup.add(visor);

  // Over-ear esports headset
  const headband = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.255, 0.025, 8, 20, Math.PI)),
    bootSoleMat
  );
  headband.position.y = 0.02;
  headGroup.add(headband);

  const earGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 12));
  const earRingGeo = trackGeo(new THREE.TorusGeometry(0.07, 0.015, 6, 16));

  const leftEar = new THREE.Mesh(earGeo, bootSoleMat);
  leftEar.rotation.z = Math.PI / 2;
  leftEar.position.set(-0.24, -0.01, 0);
  headGroup.add(leftEar);

  const leftEarRing = new THREE.Mesh(earRingGeo, trimBlueMat);
  leftEarRing.rotation.y = Math.PI / 2;
  leftEarRing.position.set(-0.275, -0.01, 0);
  headGroup.add(leftEarRing);

  const rightEar = new THREE.Mesh(earGeo, bootSoleMat);
  rightEar.rotation.z = Math.PI / 2;
  rightEar.position.set(0.24, -0.01, 0);
  headGroup.add(rightEar);

  const rightEarRing = new THREE.Mesh(earRingGeo, trimVioletMat);
  rightEarRing.rotation.y = Math.PI / 2;
  rightEarRing.position.set(0.275, -0.01, 0);
  headGroup.add(rightEarRing);

  // Articulated Arms
  const makeArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.44, 1.5, 0);

    const pauldron = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.2, 0.3)),
      armorMat
    );
    pauldron.position.set(0, 0.04, 0);
    pauldron.rotation.z = side * -0.2;
    pauldron.castShadow = true;
    pivot.add(pauldron);

    const pauldronTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.25, 0.04, 0.31)),
      side === -1 ? trimBlueMat : trimVioletMat
    );
    pauldronTrim.position.set(0, -0.03, 0);
    pauldronTrim.rotation.z = side * -0.2;
    pivot.add(pauldronTrim);

    const upperArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.085, 0.075, 0.34, 8)),
      underSuitMat
    );
    upperArm.position.y = -0.2;
    pivot.add(upperArm);

    const gauntlet = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 0.32, 0.17)),
      armorMat
    );
    gauntlet.position.y = -0.49;
    gauntlet.castShadow = true;
    pivot.add(gauntlet);

    const cuff = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.175, 0.05, 0.185)),
      side === -1 ? trimBlueMat : trimVioletMat
    );
    cuff.position.y = -0.62;
    pivot.add(cuff);

    bodyPivot.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated Legs grounded bottom-center at y = 0
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.18, 0.86, 0);

    const thigh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.2, 0.38, 0.22)),
      underSuitMat
    );
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    pivot.add(thigh);

    const kneePad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.13, 0.09)),
      armorMat
    );
    kneePad.position.set(0, -0.4, -0.12);
    pivot.add(kneePad);

    const shin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.2, 0.36, 0.23)),
      armorMat
    );
    shin.position.y = -0.58;
    shin.castShadow = true;
    pivot.add(shin);

    const boot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.22, 0.14, 0.34)),
      bootSoleMat
    );
    boot.position.set(0, -0.79, -0.05);
    boot.castShadow = true;
    pivot.add(boot);

    const bootGlow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.23, 0.035, 0.35)),
      side === -1 ? trimBlueMat : trimVioletMat
    );
    bootGlow.position.set(0, -0.84, -0.05);
    pivot.add(bootGlow);

    bodyPivot.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  let walkPhase = 0;

  const updateAnimation = (
    delta: number,
    elapsed: number,
    moveSpeed: number,
    isSprinting: boolean
  ) => {
    const isMoving = moveSpeed > 0.15;
    if (isMoving) {
      const freq = isSprinting ? 11.5 : 8.2;
      walkPhase += delta * freq;
      const swing = isSprinting ? 0.72 : 0.48;

      leftLeg.rotation.x = THREE.MathUtils.damp(
        leftLeg.rotation.x,
        Math.sin(walkPhase) * swing,
        14,
        delta
      );
      rightLeg.rotation.x = THREE.MathUtils.damp(
        rightLeg.rotation.x,
        -Math.sin(walkPhase) * swing,
        14,
        delta
      );
      leftArm.rotation.x = THREE.MathUtils.damp(
        leftArm.rotation.x,
        -Math.sin(walkPhase) * (swing * 0.75),
        14,
        delta
      );
      rightArm.rotation.x = THREE.MathUtils.damp(
        rightArm.rotation.x,
        Math.sin(walkPhase) * (swing * 0.75),
        14,
        delta
      );

      // Subtle forward lean and bounce while running
      bodyPivot.position.y = Math.abs(Math.sin(walkPhase)) * (isSprinting ? 0.075 : 0.045);
      bodyPivot.rotation.x = THREE.MathUtils.damp(
        bodyPivot.rotation.x,
        isSprinting ? -0.14 : -0.06,
        10,
        delta
      );

      const flameScale = isSprinting ? 1.45 + Math.sin(elapsed * 26) * 0.2 : 1.05 + Math.sin(elapsed * 18) * 0.1;
      thrusterLeft.scale.set(1, flameScale, 1);
      thrusterRight.scale.set(1, flameScale, 1);
    } else {
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 10, delta);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 10, delta);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0, 10, delta);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, 0, 10, delta);

      // Calm breathing idle motion
      bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.025;
      bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, 0, 10, delta);
      thrusterLeft.scale.set(0.8, 0.55 + Math.sin(elapsed * 4) * 0.1, 0.8);
      thrusterRight.scale.set(0.8, 0.55 + Math.sin(elapsed * 4 + 1) * 0.1, 0.8);
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    bodyPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    thrusterLeft,
    thrusterRight,
    updateAnimation,
    dispose,
  };
}
