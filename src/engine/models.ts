import * as THREE from 'three';
import type { SignBoardSpec } from '../data/worldLayout';
import { AnomalyType, FactionUnitKind, MutantType, StalkerPropKind } from '../types/game';
import { createRoadSignBoardTexture, ProceduralTextures } from './textures';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY?: number;
}

// === 1. FIRST-PERSON WEAPON VIEWMODEL ===
export function createWeaponViewModel(
  style: 'pm' | 'toz34' | 'aks74u' | 'ak74m' | 'vss' | 'svd' | 'gauss' | 'axe' | 'chainsaw'
): { group: THREE.Group; muzzle: THREE.Mesh } {
  const group = new THREE.Group();

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x22262a,
    metalness: 0.85,
    roughness: 0.28,
  });
  const gunmetal = new THREE.MeshStandardMaterial({
    color: 0x35393e,
    metalness: 0.75,
    roughness: 0.35,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e26,
    metalness: 0.05,
    roughness: 0.72,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d1e,
    metalness: 0.1,
    roughness: 0.82,
  });
  const bakeliteMat = new THREE.MeshStandardMaterial({
    color: 0x8b4426,
    metalness: 0.1,
    roughness: 0.65,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x1a5a7a,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0x072433,
  });

  if (style === 'pm') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.042, 0.22), darkSteel);
    slide.position.set(0, 0.02, -0.04);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.18), gunmetal);
    frame.position.set(0, -0.01, -0.02);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 0.048), bakeliteMat);
    grip.position.set(0, -0.065, 0.045);
    grip.rotation.x = 0.22;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 10), darkSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.022, -0.16);
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.01, 0.012), gunmetal);
    sight.position.set(0, 0.045, -0.13);
    group.add(slide, frame, grip, barrel, sight);
  } else if (style === 'toz34') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.055, 0.18), gunmetal);
    receiver.position.set(0, 0, 0.02);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.07, 0.24), woodMat);
    stock.position.set(0, -0.03, 0.18);
    stock.rotation.x = 0.15;
    const topBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 12), darkSteel);
    topBarrel.rotation.x = Math.PI / 2;
    topBarrel.position.set(0, 0.018, -0.34);
    const botBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 12), darkSteel);
    botBarrel.rotation.x = Math.PI / 2;
    botBarrel.position.set(0, -0.008, -0.34);
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.038, 0.22), woodMat);
    handguard.position.set(0, -0.016, -0.2);
    group.add(receiver, stock, topBarrel, botBarrel, handguard);
  } else if (style === 'gauss') {
    const gaussBodyMat = new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      metalness: 0.72,
      roughness: 0.32,
    });
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.9,
      metalness: 0.3,
      roughness: 0.2,
    });
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.078, 0.36), gaussBodyMat);
    receiver.position.set(0, 0, 0.02);

    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.54), darkSteel);
    upperRail.position.set(0, 0.024, -0.41);
    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.54), darkSteel);
    lowerRail.position.set(0, -0.004, -0.41);
    const plasmaCore = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.52, 10), coilMat);
    plasmaCore.rotation.x = Math.PI / 2;
    plasmaCore.position.set(0, 0.01, -0.41);

    for (let c = 0; c < 4; c++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 8, 14), coilMat);
      ring.position.set(0, 0.01, -0.22 - c * 0.12);
      group.add(ring);
    }

    const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.085, 0.095), polymerMat);
    batteryPack.position.set(0, -0.068, -0.05);
    const batteryGlow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.022, 0.065), coilMat);
    batteryGlow.position.set(0, -0.065, -0.05);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.1, 0.046), polymerMat);
    grip.position.set(0, -0.065, 0.09);
    grip.rotation.x = 0.22;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.075, 0.24), gaussBodyMat);
    stock.position.set(0, -0.012, 0.25);

    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 12), darkSteel);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.088, 0.02);
    const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 12), coilMat);
    scopeLens.rotation.x = Math.PI / 2;
    scopeLens.position.set(0, 0.088, 0.14);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.1), gunmetal);
    mount.position.set(0, 0.058, 0.02);

    group.add(
      receiver,
      upperRail,
      lowerRail,
      plasmaCore,
      batteryPack,
      batteryGlow,
      grip,
      stock,
      scopeTube,
      scopeLens,
      mount
    );
  } else if (style === 'axe') {
    const ashHandleMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a34,
      roughness: 0.78,
      metalness: 0.04,
    });
    const gripWrapMat = new THREE.MeshStandardMaterial({
      color: 0x231f1d,
      roughness: 0.9,
      metalness: 0.05,
    });
    const ironHeadMat = new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      metalness: 0.82,
      roughness: 0.36,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.94,
      roughness: 0.16,
    });

    const handleLower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.021, 0.34, 10),
      ashHandleMat
    );
    handleLower.position.set(0, -0.04, -0.02);
    handleLower.rotation.x = -0.35;

    const gripWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.022, 0.14, 10),
      gripWrapMat
    );
    gripWrap.position.set(0, -0.14, 0.015);
    gripWrap.rotation.x = -0.35;

    const handleUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.017, 0.24, 10),
      ashHandleMat
    );
    handleUpper.position.set(0, 0.14, -0.1);
    handleUpper.rotation.x = -0.22;

    const eyeCollar = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.068, 0.065),
      ironHeadMat
    );
    eyeCollar.position.set(0, 0.22, -0.13);
    eyeCollar.rotation.x = -0.22;

    const bladeBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.105, 0.11),
      ironHeadMat
    );
    bladeBody.position.set(0, 0.215, -0.205);
    bladeBody.rotation.x = -0.22;

    const bladeEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.118, 0.028),
      edgeMat
    );
    bladeEdge.position.set(0, 0.21, -0.262);
    bladeEdge.rotation.x = -0.22;

    group.add(handleLower, gripWrap, handleUpper, eyeCollar, bladeBody, bladeEdge);
  } else if (style === 'chainsaw') {
    const orangeBodyMat = new THREE.MeshStandardMaterial({
      color: 0xd96b1b,
      roughness: 0.42,
      metalness: 0.22,
    });
    const crankcaseMat = new THREE.MeshStandardMaterial({
      color: 0x26292d,
      roughness: 0.35,
      metalness: 0.78,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x17181a,
      roughness: 0.88,
      metalness: 0.05,
    });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.86,
    });
    const barSteelMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.26,
      metalness: 0.88,
    });
    const chainMat = new THREE.MeshStandardMaterial({
      color: 0x1e2226,
      roughness: 0.3,
      metalness: 0.9,
    });
    const teethMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.94,
    });
    const amberCapMat = new THREE.MeshStandardMaterial({
      color: 0xd4a348,
      roughness: 0.4,
      metalness: 0.5,
    });

    // Main engine shroud & crankcase
    const engineHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.11, 0.19),
      orangeBodyMat
    );
    engineHousing.position.set(0, -0.005, 0.04);

    const topCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.036, 0.15),
      orangeBodyMat
    );
    topCover.position.set(0, 0.062, 0.035);
    topCover.rotation.x = 0.08;

    const crankcase = new THREE.Mesh(
      new THREE.BoxGeometry(0.122, 0.055, 0.16),
      crankcaseMat
    );
    crankcase.position.set(0, -0.055, 0.035);

    const muffler = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.068, 0.075),
      crankcaseMat
    );
    muffler.position.set(-0.068, 0.005, -0.015);

    const starterHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.024, 12),
      crankcaseMat
    );
    starterHousing.rotation.z = Math.PI / 2;
    starterHousing.position.set(-0.062, -0.01, 0.065);

    const starterHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.032, 0.014),
      amberCapMat
    );
    starterHandle.position.set(-0.082, 0.015, 0.075);

    // Front aluminum wrap-around handlebar & safety handguard
    const handleTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.16, 10),
      alloyMat
    );
    handleTop.rotation.z = Math.PI / 2;
    handleTop.position.set(-0.01, 0.118, -0.015);

    const handleSideL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.13, 10),
      alloyMat
    );
    handleSideL.position.set(-0.085, 0.058, -0.015);

    const handleSideR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.11, 10),
      alloyMat
    );
    handleSideR.position.set(0.066, 0.068, -0.015);

    const brakeGuard = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.062, 0.014),
      rubberMat
    );
    brakeGuard.position.set(0, 0.088, -0.062);
    brakeGuard.rotation.x = -0.28;

    // Rear trigger handle
    const rearGripTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.026, 0.11),
      rubberMat
    );
    rearGripTop.position.set(0, 0.015, 0.185);
    const rearGripBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.085, 0.026),
      rubberMat
    );
    rearGripBack.position.set(0, -0.022, 0.232);
    const trigger = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.024, 0.018),
      orangeBodyMat
    );
    trigger.position.set(0, -0.008, 0.18);

    // Guide bar & rounded nose sprocket
    const guideBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.066, 0.42),
      barSteelMat
    );
    guideBar.position.set(0.034, -0.012, -0.245);

    const barNose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.011, 12),
      barSteelMat
    );
    barNose.rotation.z = Math.PI / 2;
    barNose.position.set(0.034, -0.012, -0.455);

    // Saw chain loop + metallic teeth
    const chainTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.011, 0.425),
      chainMat
    );
    chainTop.position.set(0.034, 0.024, -0.245);

    const chainBot = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.011, 0.425),
      chainMat
    );
    chainBot.position.set(0.034, -0.048, -0.245);

    const chainNose = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.006, 6, 14),
      chainMat
    );
    chainNose.rotation.y = Math.PI / 2;
    chainNose.position.set(0.034, -0.012, -0.455);

    for (let tIdx = 0; tIdx < 8; tIdx++) {
      const tz = -0.08 - tIdx * 0.05;
      const toothTop = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.014, 0.018), teethMat);
      toothTop.position.set(0.034, 0.031, tz);
      const toothBot = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.014, 0.018), teethMat);
      toothBot.position.set(0.034, -0.055, tz);
      group.add(toothTop, toothBot);
    }

    group.add(
      engineHousing,
      topCover,
      crankcase,
      muffler,
      starterHousing,
      starterHandle,
      handleTop,
      handleSideL,
      handleSideR,
      brakeGuard,
      rearGripTop,
      rearGripBack,
      trigger,
      guideBar,
      barNose,
      chainTop,
      chainBot,
      chainNose
    );
  } else {
    // Rifle family (AKS-74U, AK-74M, VSS, SVD)
    const isShort = style === 'aks74u';
    const isVss = style === 'vss';
    const isSvd = style === 'svd';

    const recLen = isSvd ? 0.34 : 0.26;
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.065, recLen), gunmetal);
    receiver.position.set(0, 0, 0.02);

    const dustCover = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, recLen - 0.02), darkSteel);
    dustCover.position.set(0, 0.038, 0.02);

    const barrelLen = isShort ? 0.22 : isVss ? 0.34 : isSvd ? 0.54 : 0.38;
    const barrelRadius = isVss ? 0.022 : 0.011;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRadius, barrelRadius, barrelLen, 12),
      darkSteel
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.012, -recLen / 2 - barrelLen / 2 + 0.02);

    const handguard = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.048, isShort ? 0.14 : 0.22),
      style === 'ak74m' ? polymerMat : woodMat
    );
    handguard.position.set(0, 0.002, -0.18);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.1, 0.044), polymerMat);
    grip.position.set(0, -0.065, 0.07);
    grip.rotation.x = 0.25;

    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, isSvd || isVss ? 0.1 : 0.15, 0.055),
      style === 'aks74u' ? bakeliteMat : polymerMat
    );
    mag.position.set(0, -0.08, -0.05);
    mag.rotation.x = isSvd || isVss ? -0.1 : -0.25;

    const stock = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.068, 0.24),
      style === 'ak74m' ? polymerMat : woodMat
    );
    stock.position.set(0, -0.015, 0.23);

    group.add(receiver, dustCover, barrel, handguard, grip, mag, stock);

    if (isVss || isSvd) {
      const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 12), darkSteel);
      scopeTube.rotation.x = Math.PI / 2;
      scopeTube.position.set(0, 0.082, 0.01);
      const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 12), lensMat);
      scopeLens.rotation.x = Math.PI / 2;
      scopeLens.position.set(0, 0.082, 0.12);
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.04, 0.08), gunmetal);
      mount.position.set(-0.01, 0.055, 0.02);
      group.add(scopeTube, scopeLens, mount);
    } else {
      const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.014), darkSteel);
      frontSight.position.set(0, 0.035, -recLen / 2 - barrelLen + 0.05);
      group.add(frontSight);
    }
  }

  // Muzzle flash mesh
  const muzzleMat = new THREE.MeshBasicMaterial({
    color: style === 'gauss' ? 0x67e8f9 : 0xffb347,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const muzzle = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), muzzleMat);
  const muzzleZ =
    style === 'pm'
      ? -0.19
      : style === 'toz34'
      ? -0.64
      : style === 'svd'
      ? -0.68
      : style === 'gauss'
      ? -0.72
      : -0.5;
  muzzle.position.set(0, 0.018, muzzleZ);
  group.add(muzzle);

  return { group, muzzle };
}

// === 2. EXTRACTION HELICOPTER (MI-8 / MI-24 STYLE) ===
export function createHelicopterModel(): {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
} {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x3b4436,
    roughness: 0.65,
    metalness: 0.35,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e2224,
    roughness: 0.4,
    metalness: 0.8,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ea4bd,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  });

  // Main fuselage
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 7.2), hullMat);
  fuselage.position.set(0, 1.8, 0);
  fuselage.castShadow = true;

  // Nose cockpit
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.8, 1.9), glassMat);
  nose.position.set(0, 1.55, 4.2);

  // Engine nacelle on top
  const engines = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 3.6), darkMetal);
  engines.position.set(0, 3.25, 0.4);

  // Tail boom
  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 6.2), hullMat);
  tailBoom.position.set(0, 2.1, -6.2);

  // Vertical tail fin
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 1.2), hullMat);
  tailFin.position.set(0, 3.1, -9.0);

  // Stub wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.1), hullMat);
  wingL.position.set(-2.3, 2.0, 0.3);
  wingL.rotation.z = -0.12;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.1), hullMat);
  wingR.position.set(2.3, 2.0, 0.3);
  wingR.rotation.z = 0.12;

  // Landing skids
  const skidL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8), darkMetal);
  skidL.rotation.x = Math.PI / 2;
  skidL.position.set(-1.3, 0.2, 0.3);
  const skidR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8), darkMetal);
  skidR.rotation.x = Math.PI / 2;
  skidR.position.set(1.3, 0.2, 0.3);

  // Main rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.9, 0.2);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 10), darkMetal);
  mainRotor.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 6.5), darkMetal);
    blade.position.z = 3.25;
    const arm = new THREE.Group();
    arm.rotation.y = (i * Math.PI) / 2;
    arm.add(blade);
    mainRotor.add(arm);
  }

  // Tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.35, 3.6, -9.0);
  for (let i = 0; i < 3; i++) {
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.4, 0.18), darkMetal);
    tb.rotation.x = (i * Math.PI * 2) / 3;
    tailRotor.add(tb);
  }

  group.add(fuselage, nose, engines, tailBoom, tailFin, wingL, wingR, skidL, skidR, mainRotor, tailRotor);
  return { group, mainRotor, tailRotor };
}

// === 3. HUMANOID / MONOLITH / SIDOROVICH (ANATOMICAL MULTI-PART MODELS) ===
export function createMonolithModel(isExoskeleton = false, hasGauss = false): THREE.Group {
  const group = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({
    color: isExoskeleton ? 0x79828b : 0x6c7278,
    roughness: isExoskeleton ? 0.36 : 0.48,
    metalness: isExoskeleton ? 0.62 : 0.42,
  });
  const camoMat = new THREE.MeshStandardMaterial({
    color: isExoskeleton ? 0x33393d : 0x3b4042,
    roughness: 0.86,
    metalness: 0.1,
  });
  const exoMetalMat = new THREE.MeshStandardMaterial({
    color: 0x454d54,
    metalness: 0.78,
    roughness: 0.32,
  });
  const pistonMat = new THREE.MeshStandardMaterial({
    color: 0xaab4be,
    metalness: 0.9,
    roughness: 0.18,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x191b1c,
    roughness: 0.72,
    metalness: 0.2,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x9ef0ff,
    emissive: 0x38bdf8,
    emissiveIntensity: isExoskeleton ? 1.9 : 1.5,
    roughness: 0.15,
    metalness: 0.3,
  });
  const gunMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d1f,
    metalness: 0.85,
    roughness: 0.28,
  });

  const makeLeg = (side: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * (isExoskeleton ? 0.165 : 0.15), 0.9, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 6, 10), camoMat);
    thigh.position.y = -0.22;
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.125, 0.165), armorMat);
    kneePad.position.set(0, -0.44, 0.03);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 10), camoMat);
    shin.position.y = -0.66;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.14, 0.27), bootMat);
    boot.position.set(0, -0.84, 0.05);
    legPivot.add(thigh, kneePad, shin, boot);

    if (isExoskeleton) {
      const upperStrut = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.075), exoMetalMat);
      upperStrut.position.set(side * 0.105, -0.22, -0.01);
      const kneeServo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.075, 10), pistonMat);
      kneeServo.rotation.z = Math.PI / 2;
      kneeServo.position.set(side * 0.115, -0.44, 0);
      const lowerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.07), exoMetalMat);
      lowerStrut.position.set(side * 0.1, -0.65, -0.01);
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), pistonMat);
      piston.position.set(side * 0.115, -0.32, -0.06);
      const ankleBrace = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), exoMetalMat);
      ankleBrace.position.set(0, -0.78, 0);
      legPivot.add(upperStrut, kneeServo, lowerStrut, piston, ankleBrace);
    }

    return legPivot;
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Pelvis & Tactical Belt
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.22, 10), camoMat);
  pelvis.position.set(0, 0.94, 0);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.085, 0.29), bootMat);
  belt.position.set(0, 1.0, 0);

  // Torso & Ballistic Vest
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.34, 8, 12), camoMat);
  torso.scale.set(1.15, 1, 0.72);
  torso.position.set(0, 1.32, 0);
  torso.castShadow = true;

  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.48 : 0.42, isExoskeleton ? 0.48 : 0.44, isExoskeleton ? 0.35 : 0.31),
    armorMat
  );
  chestPlate.position.set(0, 1.35, 0.02);
  chestPlate.castShadow = true;

  const pauldronL = new THREE.Mesh(
    new THREE.SphereGeometry(isExoskeleton ? 0.16 : 0.13, 10, 8),
    isExoskeleton ? exoMetalMat : armorMat
  );
  pauldronL.scale.set(1, 0.85, 1.12);
  pauldronL.position.set(isExoskeleton ? -0.32 : -0.29, 1.51, 0);
  const pauldronR = pauldronL.clone();
  pauldronR.position.x = isExoskeleton ? 0.32 : 0.29;

  // Backpack + antenna (upgraded to Hydraulic Power Frame when Exoskeleton)
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.42 : 0.34, isExoskeleton ? 0.54 : 0.44, isExoskeleton ? 0.24 : 0.18),
    isExoskeleton ? exoMetalMat : camoMat
  );
  pack.position.set(0, 1.35, isExoskeleton ? -0.25 : -0.22);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.52, 6), gunMat);
  antenna.position.set(-0.14, 1.76, -0.25);

  if (isExoskeleton) {
    // Exoskeleton collar frame + dorsal hydraulic spines + glowing psi power cores
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 8, 14, Math.PI * 1.35), exoMetalMat);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = Math.PI * 0.82;
    collar.position.set(0, 1.58, -0.02);

    const spineL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), pistonMat);
    spineL.position.set(-0.15, 1.35, -0.36);
    const spineR = spineL.clone();
    spineR.position.x = 0.15;

    const powerCellL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 10), visorMat);
    powerCellL.position.set(-0.07, 1.38, -0.37);
    const powerCellR = powerCellL.clone();
    powerCellR.position.x = 0.07;

    group.add(collar, spineL, spineR, powerCellL, powerCellR);
  }

  // Hooded Helmet / Heavy Exo Helmet + Respirator + Glowing Visor
  const hood = new THREE.Mesh(
    isExoskeleton ? new THREE.BoxGeometry(0.32, 0.32, 0.34) : new THREE.SphereGeometry(0.185, 14, 12),
    armorMat
  );
  if (!isExoskeleton) {
    hood.scale.set(0.95, 1.08, 1.05);
  }
  hood.position.set(0, 1.75, 0.01);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.24 : 0.2, isExoskeleton ? 0.085 : 0.065, 0.085),
    visorMat
  );
  visor.position.set(0, 1.77, isExoskeleton ? 0.16 : 0.15);
  const respirator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.12, 8),
    isExoskeleton ? exoMetalMat : bootMat
  );
  respirator.rotation.x = Math.PI / 2;
  respirator.position.set(0, 1.66, isExoskeleton ? 0.17 : 0.15);

  // Articulated Arms + Rifle
  const armL = new THREE.Group();
  armL.position.set(isExoskeleton ? -0.33 : -0.3, 1.48, 0);
  const upperL = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 8), camoMat);
  upperL.position.set(0, -0.14, 0.12);
  upperL.rotation.x = -0.9;
  const foreL = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 6, 8), armorMat);
  foreL.position.set(0.12, -0.22, 0.34);
  foreL.rotation.set(-1.3, 0, -0.5);
  armL.add(upperL, foreL);

  const armR = new THREE.Group();
  armR.position.set(isExoskeleton ? 0.33 : 0.3, 1.48, 0);
  const upperR = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 8), camoMat);
  upperR.position.set(-0.04, -0.14, 0.12);
  upperR.rotation.x = -1.0;
  const foreR = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 6, 8), armorMat);
  foreR.position.set(-0.08, -0.22, 0.32);
  foreR.rotation.x = -1.45;
  armR.add(upperR, foreR);

  if (isExoskeleton) {
    const exoArmL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.065), exoMetalMat);
    exoArmL.position.set(-0.06, -0.13, 0.11);
    exoArmL.rotation.x = -0.9;
    const elbowL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.07, 8), pistonMat);
    elbowL.rotation.z = Math.PI / 2;
    elbowL.position.set(-0.04, -0.22, 0.24);
    armL.add(exoArmL, elbowL);

    const exoArmR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.065), exoMetalMat);
    exoArmR.position.set(0.06, -0.13, 0.11);
    exoArmR.rotation.x = -1.0;
    const elbowR = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.07, 8), pistonMat);
    elbowR.rotation.z = Math.PI / 2;
    elbowR.position.set(0.04, -0.22, 0.24);
    armR.add(exoArmR, elbowR);
  }

  const rifleGroup = new THREE.Group();
  rifleGroup.position.set(0.1, 1.28, 0.36);
  if (hasGauss) {
    const gaussMetal = new THREE.MeshStandardMaterial({
      color: 0x4d5761,
      metalness: 0.72,
      roughness: 0.3,
    });
    const gaussGlowMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.3,
      roughness: 0.15,
      metalness: 0.3,
    });
    const rec = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.5), gaussMetal);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.62), gunMat);
    railTop.position.set(0, 0.032, 0.48);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.62), gunMat);
    railBot.position.set(0, -0.012, 0.48);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8), gaussGlowMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.01, 0.48);
    for (let c = 0; c < 3; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 12), gaussGlowMat);
      coil.position.set(0, 0.01, 0.28 + c * 0.16);
      rifleGroup.add(coil);
    }
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8), gunMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.095, 0.05);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.1), gaussGlowMat);
    cap.position.set(0, -0.09, 0.08);
    rifleGroup.add(rec, railTop, railBot, core, scope, cap);
  } else {
    const rec = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.085, 0.45), gunMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), gunMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, 0.38);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.16, 0.06), gunMat);
    mag.position.set(0, -0.1, 0.1);
    mag.rotation.x = 0.25;
    rifleGroup.add(rec, barrel, mag);
  }

  group.add(
    legL,
    legR,
    pelvis,
    belt,
    torso,
    chestPlate,
    pauldronL,
    pauldronR,
    pack,
    antenna,
    hood,
    visor,
    respirator,
    armL,
    armR,
    rifleGroup
  );
  if (isExoskeleton) {
    group.scale.set(1.09, 1.07, 1.09);
  }
  return group;
}

export function createSidorovichModel(): THREE.Group {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc6967a, roughness: 0.68 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x3b4434, roughness: 0.92 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x624e38, roughness: 0.82 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x5c554e, roughness: 0.95 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.3 });

  // Heavy seated torso & knitted sweater
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.38, 8, 12), sweaterMat);
  torso.scale.set(1.18, 1.0, 0.86);
  torso.position.set(0, 1.02, 0);
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.44), vestMat);
  vest.position.set(0, 1.06, 0.02);

  // Neck & sculpted head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 10), skinMat);
  neck.position.set(0, 1.4, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), skinMat);
  head.scale.set(0.94, 1.06, 1.0);
  head.position.set(0, 1.58, 0.04);

  // Ears, nose, brow, stubble jaw & eyes
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.075, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.57, 0.23);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), beardMat);
  jaw.scale.set(0.95, 0.65, 0.82);
  jaw.position.set(0, 1.49, 0.08);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skinMat);
  earL.position.set(-0.17, 1.58, 0.03);
  const earR = earL.clone();
  earR.position.x = 0.17;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
  eyeL.position.set(-0.065, 1.62, 0.195);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.065;

  // Arms resting toward counter
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 6, 8), sweaterMat);
    upper.position.set(side * 0.38, 1.16, 0.06);
    upper.rotation.set(-0.45, 0, side * -0.18);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.26, 6, 8), sweaterMat);
    fore.position.set(side * 0.34, 1.04, 0.28);
    fore.rotation.x = -1.25;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.set(side * 0.3, 1.04, 0.45);
    arm.add(upper, fore, hand);
    return arm;
  };

  group.add(torso, vest, neck, head, nose, jaw, earL, earR, eyeL, eyeR, makeArm(-1), makeArm(1));
  return group;
}

// === 4. MUTANTS (ANATOMICAL COMPOSITE MULTI-PART MODELS) ===
export function createMutantModel(
  type: MutantType,
  isExoskeleton = false,
  hasGauss = false
): {
  group: THREE.Group;
  limbs: THREE.Object3D[];
} {
  if (type === 'monolith') {
    const g = createMonolithModel(isExoskeleton, hasGauss);
    return { group: g, limbs: [g.children[0], g.children[1]] };
  }

  const group = new THREE.Group();
  const limbs: THREE.Object3D[] = [];

  if (type === 'blind_dog') {
    const furMat = new THREE.MeshStandardMaterial({ color: 0x5c4a3d, roughness: 0.92 });
    const fleshMat = new THREE.MeshStandardMaterial({ color: 0x843b37, roughness: 0.72 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.4 });

    // Ribcage + narrow waist + hindquarters
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 8, 10), furMat);
    chest.rotation.x = Math.PI / 2;
    chest.position.set(0, 0.52, 0.16);
    chest.castShadow = true;

    const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.26, 8, 10), furMat);
    pelvis.rotation.x = Math.PI / 2;
    pelvis.position.set(0, 0.5, -0.24);
    pelvis.castShadow = true;

    // Neck + scarred eyeless skull + muzzle + fangs
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.26, 8), fleshMat);
    neck.rotation.x = 0.75;
    neck.position.set(0, 0.62, 0.42);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), fleshMat);
    head.scale.set(0.95, 0.9, 1.15);
    head.position.set(0, 0.7, 0.56);

    const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.16, 6, 8), furMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.66, 0.74);

    const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.05, 5), toothMat);
    fangL.rotation.x = Math.PI;
    fangL.position.set(-0.04, 0.61, 0.8);
    const fangR = fangL.clone();
    fangR.position.x = 0.04;

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 6), fleshMat);
    earL.position.set(-0.1, 0.8, 0.52);
    earL.rotation.z = 0.45;
    const earR = earL.clone();
    earR.position.x = 0.1;
    earR.rotation.z = -0.45;

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.042, 0.46, 6), furMat);
    tail.position.set(0, 0.56, -0.56);
    tail.rotation.x = -0.85;

    const legCoords = [
      [-0.14, 0.48, 0.26],
      [0.14, 0.48, 0.26],
      [-0.13, 0.48, -0.28],
      [0.13, 0.48, -0.28],
    ];
    legCoords.forEach(([lx, ly, lz]) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, ly, lz);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 8), furMat);
      upper.position.y = -0.14;
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.2, 6, 8), fleshMat);
      lower.position.y = -0.34;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), furMat);
      paw.scale.set(1, 0.6, 1.3);
      paw.position.set(0, -0.45, 0.03);
      legPivot.add(upper, lower, paw);
      limbs.push(legPivot);
      group.add(legPivot);
    });

    group.add(chest, pelvis, neck, head, snout, fangL, fangR, earL, earR, tail);
    return { group, limbs };
  }

  if (type === 'bloodsucker') {
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x573737,
      roughness: 0.62,
      metalness: 0.1,
    });
    const muscleMat = new THREE.MeshStandardMaterial({
      color: 0x733d3c,
      roughness: 0.55,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xef4444,
      emissiveIntensity: 1.8,
    });
    const clawMat = new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.3, metalness: 0.5 });

    const makeLeg = (side: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.18, 0.96, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 6, 10), skinMat);
      thigh.position.set(0, -0.22, 0.05);
      thigh.rotation.x = -0.25;
      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.36, 6, 10), muscleMat);
      calf.position.set(0, -0.62, -0.02);
      calf.rotation.x = 0.25;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.24), clawMat);
      foot.position.set(0, -0.9, 0.08);
      pivot.add(thigh, calf, foot);
      return pivot;
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);
    limbs.push(legL, legR);

    // Hunched muscular torso + spine bumps
    const waist = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 8, 10), skinMat);
    waist.position.set(0, 1.05, 0);
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 8, 12), muscleMat);
    chest.scale.set(1.18, 1, 0.85);
    chest.position.set(0, 1.42, 0.12);
    chest.rotation.x = 0.34;
    chest.castShadow = true;

    // Cranium + glowing red eyes + 5 hanging tentacles
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
    head.scale.set(0.92, 1.12, 1.08);
    head.position.set(0, 1.82, 0.32);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eyeL.position.set(-0.075, 1.87, 0.49);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.075;

    for (let t = -2; t <= 2; t++) {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.34, 6), muscleMat);
      tent.rotation.x = Math.PI - 0.3;
      tent.position.set(t * 0.045, 1.62, 0.46 + (2 - Math.abs(t)) * 0.02);
      group.add(tent);
    }

    // Long clawed predator arms
    const makeArm = (side: number) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.34, 1.56, 0.14);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.36, 6, 8), skinMat);
      upper.position.set(0, -0.2, 0.12);
      upper.rotation.x = -0.6;
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.38, 6, 8), muscleMat);
      fore.position.set(0, -0.48, 0.36);
      fore.rotation.x = -1.05;
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.14, 5), clawMat);
        claw.rotation.x = Math.PI * 0.65;
        claw.position.set(c * 0.03, -0.64, 0.56);
        armPivot.add(claw);
      }
      armPivot.add(upper, fore);
      return armPivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    limbs.push(armL, armR);

    group.add(legL, legR, waist, chest, head, eyeL, eyeR, armL, armR);
    return { group, limbs };
  }

  // Snork (crouched gas-mask mutant with breathing hose)
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x4b5342, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x6f685c, roughness: 0.78 });
  const maskMat = new THREE.MeshStandardMaterial({ color: 0x1e211f, roughness: 0.5, metalness: 0.35 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.92, roughness: 0.08 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 8, 10), suitMat);
  torso.position.set(0, 0.82, 0);
  torso.rotation.x = 0.72;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), maskMat);
  head.position.set(0, 1.08, 0.35);

  const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10), maskMat);
  filterCan.rotation.x = Math.PI / 2;
  filterCan.position.set(0, 1.0, 0.52);

  // Corrugated gas mask hose curving to chest
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.98, 0.56),
    new THREE.Vector3(0.08, 0.76, 0.52),
    new THREE.Vector3(0.04, 0.72, 0.24),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 12, 0.025, 6, false), maskMat);

  const goggleL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10), lensMat);
  goggleL.rotation.x = Math.PI / 2;
  goggleL.position.set(-0.07, 1.13, 0.51);
  const goggleR = goggleL.clone();
  goggleR.position.x = 0.07;

  const makeSnorkLimb = (x: number, y: number, z: number, mat: THREE.Material) => {
    const p = new THREE.Group();
    p.position.set(x, y, z);
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 8), mat);
    seg1.position.y = -0.18;
    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 8), skinMat);
    seg2.position.y = -0.44;
    p.add(seg1, seg2);
    return p;
  };

  const legL = makeSnorkLimb(-0.17, 0.62, -0.14, suitMat);
  const legR = makeSnorkLimb(0.17, 0.62, -0.14, suitMat);
  const armL = makeSnorkLimb(-0.26, 0.88, 0.26, skinMat);
  const armR = makeSnorkLimb(0.26, 0.88, 0.26, skinMat);
  limbs.push(legL, legR, armL, armR);

  group.add(torso, head, filterCan, hose, goggleL, goggleR, legL, legR, armL, armR);
  return { group, limbs };
}

export function createRadiationWarningSign(): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x3b3d3a, metalness: 0.6, roughness: 0.65 });
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xd9a826,
    roughness: 0.5,
    metalness: 0.15,
  });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.7 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.2, 8), postMat);
  post.position.y = 1.1;
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.05), signMat);
  board.position.set(0, 1.95, 0);
  const coreDot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 10), blackMat);
  coreDot.position.set(0, 1.95, 0.03);
  group.add(post, board, coreDot);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.16, 8, 1, (i * Math.PI * 2) / 3, Math.PI / 3), blackMat);
    blade.position.set(0, 1.95, 0.031);
    group.add(blade);
  }
  return group;
}

// === 4B. FRIENDLY STALKER NPCs & CAMPFIRE PROPS ===
export interface StalkerModelHandles {
  group: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  limbs: THREE.Object3D[];
  props: Record<Exclude<StalkerPropKind, 'none'>, THREE.Group>;
}

export function createStalkerModel(options: {
  variant: 'rookie' | 'zarya' | 'bandit_coat';
  sitting?: boolean;
}): StalkerModelHandles {
  const group = new THREE.Group();
  const sitting = Boolean(options.sitting);

  const jacketHex =
    options.variant === 'zarya'
      ? 0x4b5c3e
      : options.variant === 'bandit_coat'
      ? 0x2e2a27
      : 0x6b5842;

  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketHex, roughness: 0.86 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x353b31, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1a1a18, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc2957a, roughness: 0.68 });
  const hoodMat = new THREE.MeshStandardMaterial({
    color: options.variant === 'zarya' ? 0x3e4b34 : 0x322f2b,
    roughness: 0.9,
  });
  const maskMat = new THREE.MeshStandardMaterial({ color: 0x1f2220, roughness: 0.85 });

  const bodyRoot = new THREE.Group();
  // Sitting drops pelvis down to log seat height (~0.48m)
  bodyRoot.position.y = sitting ? -0.42 : 0;
  group.add(bodyRoot);

  const limbs: THREE.Object3D[] = [];
  const makeLeg = (side: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.14, 0.9, 0);
    if (sitting) {
      // Bent knees sitting forward on a log
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.28, 6, 10), pantsMat);
      thigh.rotation.x = Math.PI / 2 - 0.15;
      thigh.position.set(0, -0.05, 0.22);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.28, 6, 10), pantsMat);
      shin.position.set(0, -0.28, 0.42);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.24), bootMat);
      boot.position.set(0, -0.44, 0.47);
      legPivot.add(thigh, shin, boot);
    } else {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.28, 6, 10), pantsMat);
      thigh.position.y = -0.22;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.28, 6, 10), pantsMat);
      shin.position.y = -0.64;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.25), bootMat);
      boot.position.set(0, -0.84, 0.04);
      legPivot.add(thigh, shin, boot);
    }
    return legPivot;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  if (!sitting) limbs.push(legL, legR);

  // Torso, tactical belt & backpack
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 10), pantsMat);
  pelvis.position.set(0, 0.94, 0);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 8, 12), jacketMat);
  torso.scale.set(1.1, 1, 0.74);
  torso.position.set(0, 1.3, 0);
  torso.castShadow = true;

  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.4, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x4c4837, roughness: 0.9 })
  );
  pack.position.set(0, 1.32, -0.21);

  // Head + hood + balaclava
  const head = new THREE.Group();
  head.position.set(0, 1.66, 0.01);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), hoodMat);
  hood.scale.set(0.98, 1.06, 1.08);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), skinMat);
  face.position.set(0, -0.01, 0.045);
  const balaclava = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.14, 10), maskMat);
  balaclava.position.set(0, -0.08, 0.05);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.4 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeL.position.set(-0.052, 0.03, 0.175);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.052;
  head.add(hood, face, balaclava, eyeL, eyeR);

  // Articulated Arms
  const armL = new THREE.Group();
  armL.position.set(-0.27, 1.46, 0);
  const upperL = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.23, 6, 8), jacketMat);
  upperL.position.set(0, -0.14, 0.05);
  upperL.rotation.x = sitting ? -0.55 : -0.15;
  const foreL = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), jacketMat);
  foreL.position.set(0.03, -0.28, sitting ? 0.22 : 0.12);
  foreL.rotation.x = sitting ? -1.1 : -0.35;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
  handL.position.set(0.05, -0.3, sitting ? 0.36 : 0.18);
  armL.add(upperL, foreL, handL);

  const armR = new THREE.Group();
  armR.position.set(0.27, 1.46, 0);
  const upperR = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.23, 6, 8), jacketMat);
  upperR.position.set(0, -0.14, 0.05);
  upperR.rotation.x = sitting ? -0.55 : -0.15;
  const foreR = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), jacketMat);
  foreR.position.set(-0.03, -0.28, sitting ? 0.22 : 0.12);
  foreR.rotation.x = sitting ? -1.15 : -0.35;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
  handR.position.set(-0.05, -0.3, sitting ? 0.36 : 0.18);
  armR.add(upperR, foreR, handR);

  // === POCKET PROPS (Guitar, Sausage, Bread, Vodka) ===
  // 1. Acoustic Guitar across chest
  const guitar = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f5228, roughness: 0.48, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2010, roughness: 0.6 });
  const bodyLower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 14), woodMat);
  bodyLower.rotation.x = Math.PI / 2;
  const bodyUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.09, 14), woodMat);
  bodyUpper.rotation.x = Math.PI / 2;
  bodyUpper.position.set(-0.14, 0.1, 0);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), darkWoodMat);
  hole.position.set(-0.04, 0.03, 0.048);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.035), darkWoodMat);
  neck.position.set(-0.34, 0.22, 0.01);
  neck.rotation.z = -0.45;
  guitar.add(bodyLower, bodyUpper, hole, neck);
  guitar.position.set(0.04, 1.18, 0.28);
  guitar.rotation.set(-0.15, 0.1, 0.22);
  guitar.visible = false;

  // 2. Sausage ("Колбаса") in right hand
  const sausage = new THREE.Group();
  const sausMat = new THREE.MeshStandardMaterial({ color: 0x9c4538, roughness: 0.52 });
  const sausBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 6, 8), sausMat);
  sausBody.rotation.z = 0.4;
  sausage.add(sausBody);
  sausage.position.copy(handR.position);
  sausage.visible = false;
  armR.add(sausage);

  // 3. Bread ("Хлеб") in right hand
  const bread = new THREE.Group();
  const breadMat = new THREE.MeshStandardMaterial({ color: 0xb68142, roughness: 0.85 });
  const loaf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.16), breadMat);
  bread.add(loaf);
  bread.position.copy(handR.position);
  bread.visible = false;
  armR.add(bread);

  // 4. Vodka bottle ("Водка Казаки") in right hand
  const vodka = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xa7d4b4,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.18, 10), glassMat);
  bottleBody.position.y = 0.05;
  const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.025, 0.08, 8), glassMat);
  bottleNeck.position.y = 0.17;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0395, 0.0395, 0.075, 10),
    new THREE.MeshStandardMaterial({ color: 0xe7dfc8, roughness: 0.7 })
  );
  label.position.y = 0.05;
  vodka.add(bottleBody, bottleNeck, label);
  vodka.position.copy(handR.position);
  vodka.visible = false;
  armR.add(vodka);

  bodyRoot.add(legL, legR, pelvis, torso, pack, head, armL, armR, guitar);

  return {
    group,
    head,
    armL,
    armR,
    legL,
    legR,
    limbs,
    props: { guitar, sausage, bread, vodka },
  };
}

export function createCampfireModel(textures: ProceduralTextures): {
  group: THREE.Group;
  light: THREE.PointLight;
  flames: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.concrete, color: 0x56544e, roughness: 0.94 });
  const charMat = new THREE.MeshStandardMaterial({ color: 0x241d18, roughness: 0.96 });
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5511 });
  const logSeatMat = new THREE.MeshStandardMaterial({ map: textures.woodCrate, color: 0x5c4732, roughness: 0.9 });

  // Ash/ember bed
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.07, 14), emberMat);
  embers.position.y = 0.035;
  group.add(embers);

  // Stone ring
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
    stone.scale.set(1.1, 0.7, 1.0);
    stone.position.set(Math.cos(a) * 0.56, 0.07, Math.sin(a) * 0.56);
    stone.rotation.y = a;
    group.add(stone);
  }

  // Crossed burning logs
  for (let l = 0; l < 4; l++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.85, 7), charMat);
    log.rotation.z = Math.PI / 2 - 0.32;
    log.rotation.y = (l * Math.PI) / 2 + 0.3;
    log.position.y = 0.14;
    group.add(log);
  }

  // Animated Flame Cones
  const flames: THREE.Mesh[] = [];
  const flameColors = [0xff7b1c, 0xffaa33, 0xff4d14];
  for (let f = 0; f < 3; f++) {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(0.18 - f * 0.035, 0.52 - f * 0.08, 7),
      new THREE.MeshBasicMaterial({
        color: flameColors[f],
        transparent: true,
        opacity: 0.85,
      })
    );
    fm.position.set((f - 1) * 0.09, 0.28 + f * 0.04, (f % 2 === 0 ? 1 : -1) * 0.05);
    flames.push(fm);
    group.add(fm);
  }

  // 3 Wooden log seats around campfire at radius 1.65m
  const seatAngles = [0.3, 2.4, 4.5];
  seatAngles.forEach((ang) => {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.05, 8), logSeatMat);
    seat.rotation.z = Math.PI / 2;
    seat.rotation.y = -ang + Math.PI / 2;
    seat.position.set(Math.cos(ang) * 1.65, 0.2, Math.sin(ang) * 1.65);
    seat.castShadow = true;
    seat.receiveShadow = true;
    group.add(seat);
  });

  const light = new THREE.PointLight(0xff8c3b, 16, 15, 1.6);
  light.position.set(0, 0.85, 0);
  group.add(light);

  return { group, light, flames };
}

// === 5. WALKABLE ABANDONED HOUSE ===
export function createAbandonedHouse(
  x: number,
  z: number,
  width: number,
  depth: number,
  rotY: number,
  textures: ProceduralTextures,
  ruined = false
): { group: THREE.Group; colliders: AABB[] } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const wallH = 3.6;
  const wallT = 0.36;

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brick,
    roughness: 0.9,
    metalness: 0.05,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    roughness: 0.88,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    roughness: 0.72,
    metalness: 0.35,
  });

  // Interior floor (slightly raised so no z-fighting)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, depth), floorMat);
  floor.position.set(0, 0.07, 0);
  floor.receiveShadow = true;
  group.add(floor);

  const colliders: AABB[] = [];
  const halfW = width / 2;
  const halfD = depth / 2;

  const addLocalWall = (lx: number, ly: number, lz: number, w: number, h: number, d: number, mat = brickMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(lx, ly, lz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Transform local box corners to world AABB
    const corners = [
      new THREE.Vector3(lx - w / 2, 0, lz - d / 2),
      new THREE.Vector3(lx + w / 2, 0, lz - d / 2),
      new THREE.Vector3(lx - w / 2, 0, lz + d / 2),
      new THREE.Vector3(lx + w / 2, 0, lz + d / 2),
    ];
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    corners.forEach((c) => {
      c.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      c.x += x;
      c.z += z;
      minX = Math.min(minX, c.x);
      maxX = Math.max(maxX, c.x);
      minZ = Math.min(minZ, c.z);
      maxZ = Math.max(maxZ, c.z);
    });
    colliders.push({ minX, maxX, minZ, maxZ, maxY: ly + h / 2 });
  };

  // Back wall (solid)
  addLocalWall(0, wallH / 2, -halfD + wallT / 2, width, wallH, wallT);

  // Left wall with window cutout (3 segments)
  const winW = 1.6;
  const sideSeg = (depth - winW) / 2;
  addLocalWall(-halfW + wallT / 2, wallH / 2, -halfD + sideSeg / 2, wallT, wallH, sideSeg);
  addLocalWall(-halfW + wallT / 2, wallH / 2, halfD - sideSeg / 2, wallT, wallH, sideSeg);
  // Window sill (low wall, no full-height collider needed since side segments block, add low sill)
  const sillL = new THREE.Mesh(new THREE.BoxGeometry(wallT, 1.1, winW), brickMat);
  sillL.position.set(-halfW + wallT / 2, 0.55, 0);
  const lintelL = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.9, winW), brickMat);
  lintelL.position.set(-halfW + wallT / 2, wallH - 0.45, 0);
  group.add(sillL, lintelL);
  // Also add collider for window sill so player doesn't walk out through window
  addLocalWall(-halfW + wallT / 2, 0.55, 0, wallT, 1.1, winW);

  // Right wall with window
  addLocalWall(halfW - wallT / 2, wallH / 2, -halfD + sideSeg / 2, wallT, wallH, sideSeg);
  addLocalWall(halfW - wallT / 2, wallH / 2, halfD - sideSeg / 2, wallT, wallH, sideSeg);
  const sillR = new THREE.Mesh(new THREE.BoxGeometry(wallT, 1.1, winW), brickMat);
  sillR.position.set(halfW - wallT / 2, 0.55, 0);
  const lintelR = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.9, winW), brickMat);
  lintelR.position.set(halfW - wallT / 2, wallH - 0.45, 0);
  group.add(sillR, lintelR);
  addLocalWall(halfW - wallT / 2, 0.55, 0, wallT, 1.1, winW);

  // Front wall with open doorway (1.8m wide)
  const doorW = 1.85;
  const frontSeg = (width - doorW) / 2;
  addLocalWall(-halfW + frontSeg / 2, wallH / 2, halfD - wallT / 2, frontSeg, wallH, wallT);
  addLocalWall(halfW - frontSeg / 2, wallH / 2, halfD - wallT / 2, frontSeg, wallH, wallT);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.85, wallT), brickMat);
  doorHeader.position.set(0, wallH - 0.425, halfD - wallT / 2);
  group.add(doorHeader);

  // Sloped/ruined roof
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(width / 2 + 0.5, 0.16, depth + 0.6), roofMat);
  roofLeft.position.set(-width / 4, wallH + 0.55, 0);
  roofLeft.rotation.z = 0.34;
  roofLeft.castShadow = true;
  group.add(roofLeft);

  if (!ruined) {
    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(width / 2 + 0.5, 0.16, depth + 0.6), roofMat);
    roofRight.position.set(width / 4, wallH + 0.55, 0);
    roofRight.rotation.z = -0.34;
    roofRight.castShadow = true;
    group.add(roofRight);
  } else {
    const brokenPanel = new THREE.Mesh(new THREE.BoxGeometry(width / 2, 0.16, depth * 0.45), roofMat);
    brokenPanel.position.set(width / 4, wallH + 0.35, -depth * 0.25);
    brokenPanel.rotation.z = -0.45;
    brokenPanel.rotation.x = 0.2;
    group.add(brokenPanel);
  }

  return { group, colliders };
}

// === 6. RUSTED ARMY TRUCK ===
export function createRustedTruck(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x5c6852,
    roughness: 0.82,
    metalness: 0.45,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1c, roughness: 0.92 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x2a3538, roughness: 0.2, metalness: 0.5 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 6.2), metalMat);
  chassis.position.set(0, 0.7, 0);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 1.9), metalMat);
  cab.position.set(0, 1.65, 1.8);
  cab.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.6, 0.1), glassMat);
  windshield.position.set(0, 1.85, 2.75);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.1, 3.6), metalMat);
  bed.position.set(0, 1.45, -1.1);
  bed.castShadow = true;

  const wheelPositions = [
    [-1.15, 0.5, 1.9],
    [1.15, 0.5, 1.9],
    [-1.15, 0.5, -0.8],
    [1.15, 0.5, -0.8],
    [-1.15, 0.5, -2.0],
    [1.15, 0.5, -2.0],
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 12), tireMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    group.add(w);
  });

  group.add(chassis, cab, windshield, bed);
  return group;
}

export function createWinterCarModel(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b5242,
    roughness: 0.45,
    metalness: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1d2022,
    roughness: 0.72,
    metalness: 0.4,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8cb8cc,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x17181a,
    roughness: 0.92,
    metalness: 0.05,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xe6eff6,
    roughness: 0.94,
    metalness: 0.02,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffd166,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const logMat = new THREE.MeshStandardMaterial({
    map: textures.woodCrate,
    color: 0x7c5333,
    roughness: 0.9,
  });

  // Lower hull + engine hood + upper greenhouse cabin (Niva / UAZ off-roader proportions)
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.72, 4.15), bodyMat);
  lowerHull.position.set(0, 0.76, 0);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.68, 2.15), bodyMat);
  cabin.position.set(0, 1.44, -0.35);
  cabin.castShadow = true;

  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 2.02), snowMat);
  roofSnow.position.set(0, 1.81, -0.35);

  const hoodSnow = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.05, 1.15), snowMat);
  hoodSnow.position.set(0, 1.14, 1.32);

  // Windscreen, rear glass & side windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.54, 0.08), glassMat);
  windshield.position.set(0, 1.42, 0.72);
  windshield.rotation.x = -0.22;

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 0.08), glassMat);
  rearGlass.position.set(0, 1.42, -1.42);
  rearGlass.rotation.x = 0.16;

  const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 1.75), glassMat);
  sideWinL.position.set(-0.87, 1.44, -0.35);
  const sideWinR = sideWinL.clone();
  sideWinR.position.x = 0.87;

  // Front grille, bumpers & lights
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.08), trimMat);
  grille.position.set(0, 0.82, 2.08);
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 0.22), chromeMat);
  frontBumper.position.set(0, 0.48, 2.12);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 0.22), chromeMat);
  rearBumper.position.set(0, 0.48, -2.12);

  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 12), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(lx, 0.86, 2.08);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.07), taillightMat);
    tl.position.set(lx, 0.84, -2.08);
    group.add(hl, tl);
  });

  // Roof firewood rack & strapped pine logs
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.6), trimMat);
  rackFrame.position.set(0, 1.88, -0.35);
  for (let l = -1; l <= 1; l++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.48, 8), logMat);
    log.rotation.x = Math.PI / 2;
    log.position.set(l * 0.28, 1.98, -0.35);
    group.add(log);
  }

  // Rear spare wheel
  const spareWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 14), tireMat);
  spareWheel.rotation.x = Math.PI / 2;
  spareWheel.position.set(0, 0.92, -2.16);

  // 4 off-road wheels with chrome rims
  const wheelCoords: [number, number, number][] = [
    [-0.96, 0.4, 1.32],
    [0.96, 0.4, 1.32],
    [-0.96, 0.4, -1.3],
    [0.96, 0.4, -1.3],
  ];
  wheelCoords.forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.3, 10), chromeMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, wy, wz);
    group.add(tire, rim);
  });

  group.add(
    lowerHull,
    cabin,
    roofSnow,
    hoodSnow,
    windshield,
    rearGlass,
    sideWinL,
    sideWinR,
    grille,
    frontBumper,
    rearBumper,
    rackFrame,
    spareWheel
  );
  return group;
}

// === 7. SECRET STASH CRATE / BACKPACK ===
export function createStashMesh(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({
    map: textures.woodCrate,
    color: 0x69754c,
    roughness: 0.78,
  });
  const latchMat = new THREE.MeshStandardMaterial({
    color: 0xb59c56,
    metalness: 0.85,
    roughness: 0.25,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.48, 0.55), boxMat);
  body.position.set(0, 0.24, 0);
  body.castShadow = true;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.58), boxMat);
  lid.position.set(0, 0.5, 0);
  const latch1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.06), latchMat);
  latch1.position.set(-0.24, 0.45, 0.29);
  const latch2 = latch1.clone();
  latch2.position.x = 0.24;

  group.add(body, lid, latch1, latch2);
  return group;
}

// === 8. ANOMALY & ARTIFACT MODELS ===
export function createAnomalyVisual(type: AnomalyType, radius: number): THREE.Group {
  const group = new THREE.Group();

  const colorMap: Record<AnomalyType, number> = {
    electro: 0x38bdf8,
    burner: 0xf97316,
    vortex: 0xc084fc,
    acid: 0x84cc16,
  };
  const col = colorMap[type];

  const ringMat = new THREE.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.55, radius * 0.95, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  const coreMat = new THREE.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(radius * 0.36, 1), coreMat);
  core.position.y = 1.0;
  group.add(core);

  // Orbiting sparks
  for (let i = 0; i < 6; i++) {
    const spark = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 0),
      new THREE.MeshBasicMaterial({ color: col })
    );
    const angle = (i / 6) * Math.PI * 2;
    spark.position.set(Math.cos(angle) * radius * 0.55, 0.4 + (i % 3) * 0.55, Math.sin(angle) * radius * 0.55);
    group.add(spark);
  }

  return group;
}

export function createArtifactVisual(itemId: string): THREE.Group {
  const group = new THREE.Group();
  let color = 0x38bdf8;
  if (itemId === 'art_fireball') color = 0xf97316;
  else if (itemId === 'art_soul') color = 0x4ade80;
  else if (itemId === 'art_stone_flower') color = 0xa855f7;
  else if (itemId === 'art_medusa') color = 0xeab308;

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.4,
    roughness: 0.15,
    metalness: 0.3,
    clearcoat: 1.0,
  });
  const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat);
  core.position.y = 0.45;
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.03, 8, 20),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 })
  );
  halo.position.y = 0.45;
  halo.rotation.x = Math.PI / 3;

  group.add(core, halo);
  return group;
}

// === 9. FACTION FIGHTER MODELS (DUTY, FREEDOM, BANDITS, MERCENARIES + EXOSKELETONS) ===
export function createFactionFighterModel(
  faction: FactionUnitKind,
  isCommander = false,
  isExoskeleton = false
): { group: THREE.Group; limbs: THREE.Object3D[] } {
  const group = new THREE.Group();
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x1c1e21, metalness: 0.85, roughness: 0.28 });

  // Authentic Bandit appearance: Beige trenchcoat + Black balaclava mask + Beige hood over the mask
  if (faction === 'bandit') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xb89b72, roughness: 0.88, metalness: 0.04 });
    const coatTrimMat = new THREE.MeshStandardMaterial({ color: 0x9c7f57, roughness: 0.9, metalness: 0.04 });
    const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.92 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.9 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x121314, roughness: 0.72, metalness: 0.15 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.92 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xba8d73, roughness: 0.7 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.4 });
    const beltAccentMat = new THREE.MeshStandardMaterial({
      color: isCommander ? 0xd4a348 : 0x3b2f24,
      metalness: isCommander ? 0.7 : 0.2,
      roughness: 0.45,
    });

    const makeBanditLeg = (side: number) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.14, 0.9, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.28, 6, 10), pantsMat);
      thigh.position.y = -0.22;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.28, 6, 10), pantsMat);
      shin.position.y = -0.66;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.13, 0.25), bootMat);
      boot.position.set(0, -0.84, 0.05);
      legPivot.add(thigh, shin, boot);
      return legPivot;
    };

    const legL = makeBanditLeg(-1);
    const legR = makeBanditLeg(1);

    // Dark trousers pelvis + black sweater core under coat
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 10), pantsMat);
    pelvis.position.set(0, 0.94, 0);

    const innerChest = new THREE.Mesh(new THREE.CapsuleGeometry(0.195, 0.34, 8, 10), sweaterMat);
    innerChest.scale.set(1.06, 1, 0.7);
    innerChest.position.set(0, 1.32, 0.02);

    // Beige Long Trenchcoat body (back + left/right panels leaving small V-front for inner sweater)
    const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.56, 0.24), coatMat);
    coatBack.position.set(0, 1.3, -0.05);
    coatBack.castShadow = true;

    const coatLapelL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.54, 0.14), coatTrimMat);
    coatLapelL.position.set(-0.15, 1.3, 0.08);
    coatLapelL.rotation.y = 0.14;
    const coatLapelR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.54, 0.14), coatTrimMat);
    coatLapelR.position.set(0.15, 1.3, 0.08);
    coatLapelR.rotation.y = -0.14;

    // Raised trenchcoat collar framing the hood
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.13, 12, 1, true), coatTrimMat);
    collar.position.set(0, 1.6, -0.01);

    // Trenchcoat belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.07, 0.3), beltAccentMat);
    belt.position.set(0, 1.03, 0);

    // Long flared trenchcoat tails down to knees (open in front so legs step cleanly)
    const skirtBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.08), coatMat);
    skirtBack.position.set(0, 0.75, -0.15);
    skirtBack.rotation.x = 0.08;
    skirtBack.castShadow = true;

    const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.28), coatMat);
    skirtL.position.set(-0.23, 0.76, -0.01);
    skirtL.rotation.z = -0.07;
    const skirtR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.28), coatMat);
    skirtR.position.set(0.23, 0.76, -0.01);
    skirtR.rotation.z = 0.07;

    // Head: Black Balaclava Mask + Narrow Eye Slit + Beige Hood pulled over the mask
    const maskHead = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), maskMat);
    maskHead.scale.set(0.92, 1.06, 0.98);
    maskHead.position.set(0, 1.74, 0.03);

    const eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, 0.04), skinMat);
    eyeSlit.position.set(0, 1.77, 0.155);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), eyeMat);
    eyeL.position.set(-0.042, 1.77, 0.175);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.042;

    // Beige Hood enclosing back, sides & top overhang over the black mask
    const hoodTop = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), coatMat);
    hoodTop.scale.set(1.0, 1.06, 1.12);
    hoodTop.position.set(0, 1.76, -0.02);
    hoodTop.rotation.x = -0.22;

    const hoodBack = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.24, 12, 1, false, Math.PI * 0.65, Math.PI * 1.7), coatTrimMat);
    hoodBack.position.set(0, 1.69, -0.02);

    const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.032, 8, 14), coatTrimMat);
    hoodRim.position.set(0, 1.75, 0.09);
    hoodRim.scale.set(0.95, 1.12, 0.8);

    // Coat sleeves + AKS-74U / carbine
    const armL = new THREE.Group();
    armL.position.set(-0.27, 1.48, 0);
    const upperL = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 8), coatMat);
    upperL.position.set(0, -0.14, 0.12);
    upperL.rotation.x = -0.9;
    const foreL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.23, 6, 8), coatTrimMat);
    foreL.position.set(0.11, -0.22, 0.34);
    foreL.rotation.set(-1.3, 0, -0.5);
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), maskMat);
    handL.position.set(0.18, -0.21, 0.44);
    armL.add(upperL, foreL, handL);

    const armR = new THREE.Group();
    armR.position.set(0.27, 1.48, 0);
    const upperR = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 8), coatMat);
    upperR.position.set(-0.04, -0.14, 0.12);
    upperR.rotation.x = -1.0;
    const foreR = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.23, 6, 8), coatTrimMat);
    foreR.position.set(-0.08, -0.22, 0.32);
    foreR.rotation.x = -1.45;
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), maskMat);
    handR.position.set(-0.12, -0.21, 0.43);
    armR.add(upperR, foreR, handR);

    const rifleGroup = new THREE.Group();
    rifleGroup.position.set(0.1, 1.28, 0.36);
    const rec = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.08, 0.4), gunMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.32, 8), gunMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, 0.32);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.055), gunMat);
    mag.position.set(0, -0.09, 0.08);
    mag.rotation.x = 0.25;
    rifleGroup.add(rec, barrel, mag);

    group.add(
      legL,
      legR,
      pelvis,
      innerChest,
      coatBack,
      coatLapelL,
      coatLapelR,
      collar,
      belt,
      skirtBack,
      skirtL,
      skirtR,
      maskHead,
      eyeSlit,
      eyeL,
      eyeR,
      hoodTop,
      hoodBack,
      hoodRim,
      armL,
      armR,
      rifleGroup
    );
    return { group, limbs: [legL, legR] };
  }

  const palette: Record<
    Exclude<FactionUnitKind, 'bandit'>,
    {
      fabric: number;
      armor: number;
      accent: number;
      visor: number;
      visorEmissive: number;
      hood: number;
    }
  > = {
    duty: {
      fabric: 0x1b1c1f,
      armor: 0x26282c,
      accent: 0x991b1b, // Crimson Duty stripes & chest plate
      visor: 0xef4444,
      visorEmissive: 0x7f1d1d,
      hood: 0x1f2124,
    },
    freedom: {
      fabric: 0x4b6337, // Olive-green Freedom camo
      armor: 0x5c5439, // Khaki tactical vest
      accent: 0x84cc16, // Bright Freedom shoulder patch
      visor: 0xa3e635,
      visorEmissive: 0x3f6212,
      hood: 0x3b4d2b,
    },
    merc: {
      fabric: 0x253b52, // Blue-slate NATO tactical uniform
      armor: 0x1e293b,
      accent: 0x38bdf8,
      visor: 0x7dd3fc,
      visorEmissive: 0x0369a1,
      hood: 0x1b2b3d,
    },
  };

  const p = palette[faction];
  const fabricMat = new THREE.MeshStandardMaterial({ color: p.fabric, roughness: 0.88, metalness: 0.08 });
  const armorMat = new THREE.MeshStandardMaterial({
    color: p.armor,
    roughness: isExoskeleton ? 0.36 : 0.48,
    metalness: isExoskeleton ? 0.64 : 0.42,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: p.accent, roughness: 0.55, metalness: 0.25 });
  const exoMetalMat = new THREE.MeshStandardMaterial({ color: 0x474f57, metalness: 0.8, roughness: 0.3 });
  const pistonMat = new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.9, roughness: 0.18 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x151617, roughness: 0.72, metalness: 0.2 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: p.visor,
    emissive: p.visorEmissive,
    emissiveIntensity: isExoskeleton ? 1.55 : 1.1,
    roughness: 0.18,
    metalness: 0.35,
  });

  const makeLeg = (side: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * (isExoskeleton ? 0.16 : 0.145), 0.9, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.28, 6, 10), fabricMat);
    thigh.position.y = -0.22;
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.115, 0.155), armorMat);
    kneePad.position.set(0, -0.44, 0.03);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.28, 6, 10), fabricMat);
    shin.position.y = -0.66;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.135, 0.26), bootMat);
    boot.position.set(0, -0.84, 0.05);
    legPivot.add(thigh, kneePad, shin, boot);

    if (isExoskeleton) {
      const upperStrut = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.36, 0.07), exoMetalMat);
      upperStrut.position.set(side * 0.105, -0.22, -0.01);
      const kneeJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.075, 10), pistonMat);
      kneeJoint.rotation.z = Math.PI / 2;
      kneeJoint.position.set(side * 0.11, -0.44, 0);
      const lowerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.38, 0.068), exoMetalMat);
      lowerStrut.position.set(side * 0.1, -0.65, -0.01);
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), pistonMat);
      piston.position.set(side * 0.115, -0.32, -0.06);
      legPivot.add(upperStrut, kneeJoint, lowerStrut, piston);
    }

    return legPivot;
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.22, 10), fabricMat);
  pelvis.position.set(0, 0.94, 0);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.085, 0.28), bootMat);
  belt.position.set(0, 1.0, 0);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.34, 8, 12), fabricMat);
  torso.scale.set(1.12, 1, 0.72);
  torso.position.set(0, 1.32, 0);
  torso.castShadow = true;

  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.46 : 0.4, isExoskeleton ? 0.46 : 0.42, isExoskeleton ? 0.34 : 0.3),
    faction === 'duty' ? accentMat : armorMat
  );
  chestPlate.position.set(0, 1.35, 0.02);
  chestPlate.castShadow = true;

  const pauldronL = new THREE.Mesh(
    new THREE.SphereGeometry(isExoskeleton ? 0.155 : 0.125, 10, 8),
    isExoskeleton ? exoMetalMat : armorMat
  );
  pauldronL.scale.set(1, 0.85, 1.1);
  pauldronL.position.set(isExoskeleton ? -0.31 : -0.28, 1.5, 0);
  const pauldronR = pauldronL.clone();
  pauldronR.position.x = isExoskeleton ? 0.31 : 0.28;

  const patchL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.12), accentMat);
  patchL.position.set(isExoskeleton ? -0.36 : -0.33, 1.46, 0.02);
  const patchR = patchL.clone();
  patchR.position.x = isExoskeleton ? 0.36 : 0.33;

  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.4 : 0.32, isExoskeleton ? 0.52 : 0.42, isExoskeleton ? 0.24 : 0.18),
    isExoskeleton ? exoMetalMat : armorMat
  );
  pack.position.set(0, 1.35, isExoskeleton ? -0.25 : -0.22);

  if (isExoskeleton) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.038, 8, 14, Math.PI * 1.35), exoMetalMat);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = Math.PI * 0.82;
    collar.position.set(0, 1.58, -0.02);

    const spineL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.52, 8), pistonMat);
    spineL.position.set(-0.14, 1.35, -0.36);
    const spineR = spineL.clone();
    spineR.position.x = 0.14;

    const cellL = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.22, 8), visorMat);
    cellL.position.set(-0.065, 1.38, -0.37);
    const cellR = cellL.clone();
    cellR.position.x = 0.065;

    group.add(collar, spineL, spineR, cellL, cellR);
  }

  // Head + hood/exo-helmet + visor/mask
  const hoodMat = new THREE.MeshStandardMaterial({
    color: isExoskeleton ? p.armor : p.hood,
    roughness: isExoskeleton ? 0.42 : 0.82,
    metalness: isExoskeleton ? 0.55 : 0.05,
  });
  const head = new THREE.Mesh(
    isExoskeleton ? new THREE.BoxGeometry(0.31, 0.31, 0.33) : new THREE.SphereGeometry(0.18, 14, 12),
    hoodMat
  );
  if (!isExoskeleton) {
    head.scale.set(0.96, 1.06, 1.05);
  }
  head.position.set(0, 1.74, 0.01);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(isExoskeleton ? 0.23 : 0.19, isExoskeleton ? 0.085 : 0.065, 0.08),
    visorMat
  );
  visor.position.set(0, 1.76, isExoskeleton ? 0.155 : 0.15);

  const respirator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 0.11, 8),
    isExoskeleton ? exoMetalMat : bootMat
  );
  respirator.rotation.x = Math.PI / 2;
  respirator.position.set(0, 1.66, isExoskeleton ? 0.165 : 0.15);

  // Commander beret/crest distinction
  if (isCommander) {
    const beret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.18, 0.09, 12),
      accentMat
    );
    beret.position.set(0.02, 1.91, 0.02);
    beret.rotation.z = -0.14;
    group.add(beret);
  }

  // Arms + Rifle
  const armL = new THREE.Group();
  armL.position.set(isExoskeleton ? -0.32 : -0.29, 1.48, 0);
  const upperL = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 6, 8), fabricMat);
  upperL.position.set(0, -0.14, 0.12);
  upperL.rotation.x = -0.9;
  const foreL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.23, 6, 8), armorMat);
  foreL.position.set(0.11, -0.22, 0.34);
  foreL.rotation.set(-1.3, 0, -0.5);
  armL.add(upperL, foreL);

  const armR = new THREE.Group();
  armR.position.set(isExoskeleton ? 0.32 : 0.29, 1.48, 0);
  const upperR = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 6, 8), fabricMat);
  upperR.position.set(-0.04, -0.14, 0.12);
  upperR.rotation.x = -1.0;
  const foreR = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.23, 6, 8), armorMat);
  foreR.position.set(-0.08, -0.22, 0.32);
  foreR.rotation.x = -1.45;
  armR.add(upperR, foreR);

  if (isExoskeleton) {
    const exoArmL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.25, 0.062), exoMetalMat);
    exoArmL.position.set(-0.06, -0.13, 0.11);
    exoArmL.rotation.x = -0.9;
    const elbowL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 8), pistonMat);
    elbowL.rotation.z = Math.PI / 2;
    elbowL.position.set(-0.04, -0.22, 0.24);
    armL.add(exoArmL, elbowL);

    const exoArmR = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.25, 0.062), exoMetalMat);
    exoArmR.position.set(0.06, -0.13, 0.11);
    exoArmR.rotation.x = -1.0;
    const elbowR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 8), pistonMat);
    elbowR.rotation.z = Math.PI / 2;
    elbowR.position.set(0.04, -0.22, 0.24);
    armR.add(exoArmR, elbowR);
  }

  const rifleGroup = new THREE.Group();
  rifleGroup.position.set(0.1, 1.28, 0.36);
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.085, 0.44), gunMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), gunMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, 0.36);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.15, 0.058), gunMat);
  mag.position.set(0, -0.1, 0.1);
  mag.rotation.x = 0.25;
  rifleGroup.add(rec, barrel, mag);

  group.add(
    legL,
    legR,
    pelvis,
    belt,
    torso,
    chestPlate,
    pauldronL,
    pauldronR,
    patchL,
    patchR,
    pack,
    head,
    visor,
    respirator,
    armL,
    armR,
    rifleGroup
  );
  if (isExoskeleton) {
    group.scale.set(1.09, 1.07, 1.09);
  }

  return { group, limbs: [legL, legR] };
}

// === 10. LARGE FORTIFIED FACTION BASES (WITH WALKABLE BUNKERS) & ЧАЭС (MONOLITH) ===
export type FactionBaseKind = 'duty' | 'freedom' | 'bandit' | 'merc' | 'monolith';

export function createFactionBase(
  kind: FactionBaseKind,
  x: number,
  z: number,
  textures: ProceduralTextures
): {
  group: THREE.Group;
  colliders: AABB[];
  shelterBounds: { x: number; z: number; hw: number; hd: number; rot: number }[];
  beaconLight?: THREE.PointLight;
} {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const colliders: AABB[] = [];
  const shelterBounds: { x: number; z: number; hw: number; hd: number; rot: number }[] = [];

  const isMonolith = kind === 'monolith';
  const half = isMonolith ? 24.0 : kind === 'merc' ? 19.0 : 17.5;
  const wallH = isMonolith ? 4.2 : kind === 'merc' ? 3.5 : 3.2;
  const wallT = isMonolith ? 0.65 : 0.52;
  const gateW = isMonolith ? 6.4 : 5.2;

  const theme: Record<
    FactionBaseKind,
    {
      wallColor: number;
      accentColor: number;
      hqColor: number;
      metalColor: number;
      lightColor: number;
    }
  > = {
    duty: {
      wallColor: 0x5c5c58,
      accentColor: 0x991b1b,
      hqColor: 0x454745,
      metalColor: 0x2c2f33,
      lightColor: 0xff9f68,
    },
    freedom: {
      wallColor: 0x625a46,
      accentColor: 0x65a30d,
      hqColor: 0x4a5538,
      metalColor: 0x3b4432,
      lightColor: 0xffba6b,
    },
    bandit: {
      wallColor: 0x544438,
      accentColor: 0xd97706,
      hqColor: 0x473930,
      metalColor: 0x3f2e24,
      lightColor: 0xff7b29,
    },
    merc: {
      wallColor: 0x384554,
      accentColor: 0x0284c7,
      hqColor: 0x2a3644,
      metalColor: 0x1e293b,
      lightColor: 0x7dd3fc,
    },
    monolith: {
      wallColor: 0x45494e,
      accentColor: 0x38bdf8,
      hqColor: 0x32373c,
      metalColor: 0x1e2226,
      lightColor: 0x38bdf8,
    },
  };

  const t = theme[kind];
  const wallMat = new THREE.MeshStandardMaterial({
    map: kind === 'bandit' ? textures.brick : textures.concrete,
    color: t.wallColor,
    roughness: 0.9,
    metalness: 0.08,
  });
  const concreteBunkerMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    color: 0x696d65,
    roughness: 0.92,
    metalness: 0.06,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: t.metalColor,
    roughness: 0.58,
    metalness: 0.52,
  });
  const hqMat = new THREE.MeshStandardMaterial({
    map: kind === 'freedom' || kind === 'bandit' ? textures.woodCrate : textures.concrete,
    color: t.hqColor,
    roughness: 0.85,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: t.accentColor,
    roughness: 0.55,
    metalness: 0.25,
    emissive: isMonolith ? 0x0ea5e9 : 0x000000,
    emissiveIntensity: isMonolith ? 0.7 : 0,
  });
  const sandbagMat = new THREE.MeshStandardMaterial({
    map: textures.woodCrate,
    color: 0x766c54,
    roughness: 0.95,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    map: textures.woodCrate,
    color: 0x6c5a3f,
    roughness: 0.84,
  });

  const addBox = (
    lx: number,
    ly: number,
    lz: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    withCollider = true
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(lx, ly, lz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (withCollider) {
      colliders.push({
        minX: x + lx - w / 2,
        maxX: x + lx + w / 2,
        minZ: z + lz - d / 2,
        maxZ: z + lz + d / 2,
        maxY: ly + h / 2,
      });
    }
    return mesh;
  };

  // Helper: Enterable Reinforced Concrete Bunker (WITHOUT Sidorovich!) facing East (+X) into the courtyard
  const addWalkableBunker = (bx: number, bz: number) => {
    const bw = 6.8;
    const bd = 7.6;
    const bh = 3.1;
    const bt = 0.45;
    const doorW = 2.4;
    const frontSeg = (bd - doorW) / 2;

    // Concrete floor slab
    addBox(bx, 0.08, bz, bw + 0.4, 0.16, bd + 0.4, concreteBunkerMat, false);
    // North, South, West solid concrete walls
    addBox(bx, bh / 2, bz - bd / 2 + bt / 2, bw, bh, bt, concreteBunkerMat);
    addBox(bx, bh / 2, bz + bd / 2 - bt / 2, bw, bh, bt, concreteBunkerMat);
    addBox(bx - bw / 2 + bt / 2, bh / 2, bz, bt, bh, bd, concreteBunkerMat);

    // East wall facing courtyard (+X) with wide open blast doorway
    addBox(bx + bw / 2 - bt / 2, bh / 2, bz - bd / 2 + frontSeg / 2, bt, bh, frontSeg, concreteBunkerMat);
    addBox(bx + bw / 2 - bt / 2, bh / 2, bz + bd / 2 - frontSeg / 2, bt, bh, frontSeg, concreteBunkerMat);
    addBox(bx + bw / 2 - bt / 2, bh - 0.35, bz, bt, 0.7, doorW, concreteBunkerMat, false);

    // Heavy open steel blast door leaf swung open next to entrance
    const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 1.35), metalMat);
    blastDoor.position.set(bx + bw / 2 + 0.65, 1.18, bz - doorW / 2 - 0.25);
    blastDoor.rotation.y = 0.7;
    blastDoor.castShadow = true;
    group.add(blastDoor);

    // Reinforced stepped bunker roof + earthen/concrete blast cap
    addBox(bx, bh + 0.22, bz, bw + 1.0, 0.44, bd + 1.0, concreteBunkerMat, false);
    addBox(bx, bh + 0.56, bz, bw - 0.4, 0.28, bd - 0.4, wallMat, false);

    // Interior furniture: metal bunks & supply crates (NO Sidorovich!)
    addBox(bx - 1.9, 0.35, bz - 2.0, 1.8, 0.7, 0.95, metalMat);
    addBox(bx - 2.0, 0.42, bz + 2.1, 1.2, 0.84, 1.1, crateMat);
    addBox(bx - 0.3, 0.45, bz - 2.5, 1.4, 0.9, 0.8, metalMat);

    // Bunker ceiling lamp + warm/faction emergency fill light
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 8),
      new THREE.MeshBasicMaterial({ color: t.lightColor })
    );
    bulb.position.set(bx, bh - 0.15, bz);
    const bLight = new THREE.PointLight(t.lightColor, 10, 11, 1.5);
    bLight.position.set(bx, bh - 0.35, bz);
    group.add(bulb, bLight);

    // Register interior as Emission (Выброс) shelter
    shelterBounds.push({
      x: x + bx,
      z: z + bz,
      hw: bw / 2 - 0.35,
      hd: bd / 2 - 0.35,
      rot: 0,
    });
  };

  // Paved compound courtyard pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(half * 2, 0.08, half * 2),
    new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      color: isMonolith ? 0x45494c : 0x525652,
      roughness: 0.94,
    })
  );
  pad.position.set(0, 0.04, 0);
  pad.receiveShadow = true;
  group.add(pad);

  // Perimeter Walls with wide South (+Z) main gate
  const segLen = half - gateW / 2;
  addBox(-half + segLen / 2, wallH / 2, half, segLen, wallH, wallT, wallMat);
  addBox(half - segLen / 2, wallH / 2, half, segLen, wallH, wallT, wallMat);
  // Gate pillars & crossbeam
  addBox(-gateW / 2 - 0.3, (wallH + 0.7) / 2, half, 0.65, wallH + 0.7, wallT + 0.25, metalMat, false);
  addBox(gateW / 2 + 0.3, (wallH + 0.7) / 2, half, 0.65, wallH + 0.7, wallT + 0.25, metalMat, false);
  addBox(0, wallH + 0.5, half, gateW + 1.0, 0.5, wallT + 0.18, accentMat, false);

  // North wall (rear gate on non-monolith, reinforced solid perimeter behind ChNPP)
  if (isMonolith) {
    addBox(0, wallH / 2, -half, half * 2, wallH, wallT, wallMat);
  } else {
    addBox(-half + segLen / 2, wallH / 2, -half, segLen, wallH, wallT, wallMat);
    addBox(half - segLen / 2, wallH / 2, -half, segLen, wallH, wallT, wallMat);
  }

  // West & East perimeter walls (West flanking gate)
  addBox(-half, wallH / 2, -half + segLen / 2, wallT, wallH, segLen, wallMat);
  addBox(-half, wallH / 2, half - segLen / 2, wallT, wallH, segLen, wallMat);
  addBox(half, wallH / 2, 0, wallT, wallH, half * 2, wallMat);

  // Guard Watchtower(s)
  const addWatchtower = (tx: number, tz: number, towerScale = 1) => {
    const legOffsets: [number, number][] = [
      [-0.95, -0.95],
      [0.95, -0.95],
      [-0.95, 0.95],
      [0.95, 0.95],
    ];
    const hBase = 4.0 * towerScale;
    legOffsets.forEach(([ox, oz]) => {
      addBox(tx + ox, hBase / 2, tz + oz, 0.2, hBase, 0.2, metalMat, false);
    });
    addBox(tx, hBase + 0.1, tz, 2.5, 0.2, 2.5, metalMat, false);
    addBox(tx, hBase + 0.65, tz + 1.15, 2.4, 1.0, 0.16, wallMat, false);
    addBox(tx, hBase + 0.65, tz - 1.15, 2.4, 1.0, 0.16, wallMat, false);
    addBox(tx - 1.15, hBase + 0.65, tz, 0.16, 1.0, 2.4, wallMat, false);
    addBox(tx + 1.15, hBase + 0.65, tz, 0.16, 1.0, 2.4, wallMat, false);
    addBox(tx, hBase + 2.25, tz, 2.7, 0.18, 2.7, metalMat, false);
    colliders.push({
      minX: x + tx - 1.25,
      maxX: x + tx + 1.25,
      minZ: z + tz - 1.25,
      maxZ: z + tz + 1.25,
    });
  };

  let beaconLight: THREE.PointLight | undefined;

  if (isMonolith) {
    // === ЧАЭС (CHERNOBYL NUCLEAR POWER PLANT — BLOCK 4 SARCOPHAGUS & VENT CHIMNEY) ===
    addWatchtower(-half + 2.4, half - 2.4, 1.15);
    addWatchtower(half - 2.4, half - 2.4, 1.15);

    // 1. Walkable ChNPP Sarcophagus Reactor Hall (Блок №4) in Northern Sector
    const sarW = 24.0;
    const sarD = 14.0;
    const sarZ = -11.5;
    const sarH = 7.4;
    const sarDoorW = 5.2;
    const sarFrontSeg = (sarW - sarDoorW) / 2;

    addBox(0, sarH / 2, sarZ - sarD / 2, sarW, sarH, 0.6, wallMat);
    addBox(-sarW / 2, sarH / 2, sarZ, 0.6, sarH, sarD, wallMat);
    addBox(sarW / 2, sarH / 2, sarZ, 0.6, sarH, sarD, wallMat);
    addBox(-sarW / 2 + sarFrontSeg / 2, sarH / 2, sarZ + sarD / 2, sarFrontSeg, sarH, 0.6, wallMat);
    addBox(sarW / 2 - sarFrontSeg / 2, sarH / 2, sarZ + sarD / 2, sarFrontSeg, sarH, 0.6, wallMat);
    addBox(0, sarH - 1.3, sarZ + sarD / 2, sarDoorW, 2.6, 0.6, metalMat, false);

    // Stepped Sarcophagus upper concrete roof + steel cascade shields
    addBox(0, sarH + 0.35, sarZ, sarW + 1.2, 0.7, sarD + 1.2, metalMat, false);
    addBox(0, sarH + 1.9, sarZ - 1.5, 17.5, 2.4, 9.5, wallMat, false);
    addBox(0, sarH + 3.6, sarZ - 2.0, 11.5, 1.6, 6.5, metalMat, false);

    // Iconic Sarcophagus diagonal concrete buttress ribs on the front facade
    for (let r = -2; r <= 2; r++) {
      if (r === 0) continue; // Keep Reactor Hall entrance completely open
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.6, 1.6), concreteBunkerMat);
      rib.position.set(r * 4.4, 3.6, sarZ + sarD / 2 + 0.65);
      rib.rotation.x = -0.22;
      rib.castShadow = true;
      rib.receiveShadow = true;
      group.add(rib);
    }

    // Ruined overhead reactor crane beam atop Block 4
    addBox(-4.5, sarH + 4.9, sarZ - 1.2, 14.0, 0.55, 0.9, accentMat, false);

    // Tall Red-and-White ЧАЭС Ventilation Chimney Stack (Венттруба ВТ-2)
    const chimX = 11.5;
    const chimZ = -17.5;
    const whiteBandMat = new THREE.MeshStandardMaterial({ color: 0xd6d9dc, roughness: 0.85 });
    const redBandMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 });
    const chimSegs = 8;
    const segH = 3.2;
    for (let s = 0; s < chimSegs; s++) {
      const rBot = 2.05 - s * 0.11;
      const rTop = 2.05 - (s + 1) * 0.11;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, segH, 16),
        s % 2 === 0 ? whiteBandMat : redBandMat
      );
      seg.position.set(chimX, s * segH + segH / 2, chimZ);
      seg.castShadow = true;
      group.add(seg);
    }
    const chimPlatform = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.25, 16), metalMat);
    chimPlatform.position.set(chimX, chimSegs * segH - 1.2, chimZ);
    group.add(chimPlatform);
    colliders.push({
      minX: x + chimX - 2.1,
      maxX: x + chimX + 2.1,
      minZ: z + chimZ - 2.1,
      maxZ: z + chimZ + 2.1,
    });

    // 2. East Turbine Hall Wing (Машинный зал ЧАЭС)
    addBox(16.2, 3.2, 1.5, 7.2, 6.4, 15.0, wallMat);
    addBox(16.2, 6.65, 1.5, 7.6, 0.5, 15.4, metalMat, false);

    // 3. Walkable ChNPP Shelter Bunker on West Courtyard (NO Sidorovich!)
    addWalkableBunker(-14.0, 5.5);

    // 4. Glowing Monolith Reactor Core & Psi-Crystal inside Sarcophagus Hall
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 2.0,
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1.0,
    });
    const altarBase = addBox(0, 0.55, sarZ - 0.8, 2.6, 1.1, 2.6, metalMat);
    altarBase.castShadow = true;
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), crystalMat);
    crystal.scale.set(0.75, 1.9, 0.75);
    crystal.position.set(0, 2.7, sarZ - 0.8);
    group.add(crystal);

    for (let a = -1; a <= 1; a += 2) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 4.2, 8), metalMat);
      mast.position.set(a * 5.2, sarH + 4.4, sarZ - 1.5);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), crystalMat);
      orb.position.set(a * 5.2, sarH + 6.55, sarZ - 1.5);
      group.add(mast, orb);
    }

    beaconLight = new THREE.PointLight(0x38bdf8, 30, 42, 1.35);
    beaconLight.position.set(0, 3.6, sarZ + 1.5);
    group.add(beaconLight);

    // Courtyard Industrial Concrete Blocks & Sandbag Positions (central avenue X in [-4, 4] left wide open!)
    addBox(-5.6, 0.65, 14.5, 3.4, 1.3, 0.9, sandbagMat);
    addBox(5.6, 0.65, 14.5, 3.4, 1.3, 0.9, sandbagMat);
    addBox(-7.0, 0.9, 4.5, 2.2, 1.8, 2.2, concreteBunkerMat);
    addBox(7.2, 0.9, 4.5, 2.2, 1.8, 2.2, concreteBunkerMat);
    addBox(-6.5, 0.6, -1.5, 2.4, 1.2, 1.0, sandbagMat);
    addBox(6.5, 0.6, -1.5, 2.4, 1.2, 1.0, sandbagMat);
  } else {
    // === LARGE FACTION COMPOUNDS (DUTY, FREEDOM, BANDITS, MERCS) ===
    addWatchtower(half - 2.0, half - 2.0);
    addWatchtower(-half + 2.0, -half + 2.0);

    // 1. Walkable HQ / Barracks in the Northern Sector (centered at x=0, z=-9.5)
    const hqW = kind === 'merc' ? 11.4 : 10.2;
    const hqD = 6.2;
    const hqZ = -9.5;
    const hqH = 3.5;
    const hqDoorW = 3.2;
    const hqFrontSeg = (hqW - hqDoorW) / 2;

    addBox(0, hqH / 2, hqZ - hqD / 2, hqW, hqH, 0.4, hqMat);
    addBox(-hqW / 2, hqH / 2, hqZ, 0.4, hqH, hqD, hqMat);
    addBox(hqW / 2, hqH / 2, hqZ, 0.4, hqH, hqD, hqMat);
    addBox(-hqW / 2 + hqFrontSeg / 2, hqH / 2, hqZ + hqD / 2, hqFrontSeg, hqH, 0.4, hqMat);
    addBox(hqW / 2 - hqFrontSeg / 2, hqH / 2, hqZ + hqD / 2, hqFrontSeg, hqH, 0.4, hqMat);
    addBox(0, hqH - 0.4, hqZ + hqD / 2, hqDoorW, 0.8, 0.4, hqMat, false);
    addBox(0, hqH + 0.14, hqZ, hqW + 0.7, 0.28, hqD + 0.7, metalMat, false);
    addBox(0, hqH + 0.36, hqZ + hqD / 2, hqW, 0.18, 0.2, accentMat, false);

    // 2. Enterable Concrete Bunker (NO Sidorovich!) on West Side of Compound
    addWalkableBunker(-half + 7.2, 2.5);

    // 3. Storage Shed / Container & Supply Crates on East Side
    addBox(half - 5.2, 1.35, -1.5, 3.2, 2.7, 6.2, metalMat);
    addBox(half - 6.8, 0.55, 6.5, 1.6, 1.1, 1.6, crateMat);
    addBox(half - 8.5, 0.45, 7.2, 1.3, 0.9, 1.3, crateMat);

    // 4. Flagpole + Faction Banner
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.2, 8), metalMat);
    pole.position.set(5.4, 3.1, 3.4);
    const banner = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.06), accentMat);
    banner.position.set(6.45, 5.4, 3.4);
    group.add(pole, banner);

    // 5. Sandbag Firing Positions (leaving central path X in [-4, 4] clear)
    addBox(-5.2, 0.6, 10.5, 3.0, 1.2, 0.8, sandbagMat);
    addBox(5.2, 0.6, 10.5, 3.0, 1.2, 0.8, sandbagMat);
    addBox(-4.5, 0.5, -2.5, 1.6, 1.0, 1.4, sandbagMat);
    addBox(5.5, 0.5, -4.5, 1.8, 1.0, 1.4, sandbagMat);

    // 6. Campfire Barrel + Overhead Base Floodlight
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 1.1, 12), metalMat);
    barrel.position.set(4.5, 0.55, 1.2);
    barrel.castShadow = true;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.7, 7),
      new THREE.MeshBasicMaterial({ color: t.lightColor })
    );
    flame.position.set(4.5, 1.3, 1.2);
    group.add(barrel, flame);
    colliders.push({
      minX: x + 3.95,
      maxX: x + 5.05,
      minZ: z + 0.65,
      maxZ: z + 1.75,
      maxY: 1.1,
    });

    beaconLight = new THREE.PointLight(t.lightColor, 18, 28, 1.45);
    beaconLight.position.set(0, hqH - 0.2, hqZ + hqD / 2 + 2.0);
    group.add(beaconLight);
  }

  return { group, colliders, shelterBounds, beaconLight };
}

// === 11. SECRET BUNKER PAINTING & LOCKED FREEDOM EXOSKELETON LOCKER ===
export function createBunkerPainting(paintingTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x4a311e,
    roughness: 0.78,
    metalness: 0.1,
  });
  const canvasMat = new THREE.MeshStandardMaterial({
    map: paintingTex,
    roughness: 0.65,
  });

  // Outer carved wooden frame
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.05), frameMat);
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.74), canvasMat);
  canvas.position.z = 0.028;

  // Small brass plaque underneath
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.07, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xb08a38, metalness: 0.75, roughness: 0.3 })
  );
  plaque.position.set(0, -0.49, 0.02);

  group.add(frameBack, canvas, plaque);
  return group;
}

export function createBunkerLocker(textures: ProceduralTextures): {
  group: THREE.Group;
  doorPivot: THREE.Group;
  padlock: THREE.Group;
  exoPreview: THREE.Group;
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x3b483b,
    roughness: 0.58,
    metalness: 0.55,
  });
  const darkInnerMat = new THREE.MeshStandardMaterial({
    color: 0x161a16,
    roughness: 0.85,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x465645,
    roughness: 0.5,
    metalness: 0.6,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a348,
    metalness: 0.82,
    roughness: 0.25,
  });

  // Hollow locker cabinet facing +Z in local coordinates (group rotated when placed against east wall)
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.05, 0.06), bodyMat);
  back.position.set(0, 1.025, -0.42);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.9), bodyMat);
  left.position.set(-0.43, 1.025, 0);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.9), bodyMat);
  right.position.set(0.43, 1.025, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.9), bodyMat);
  top.position.set(0, 2.02, 0);
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.9), bodyMat);
  bottom.position.set(0, 0.04, 0);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.78), darkInnerMat);
  shelf.position.set(0, 1.45, -0.04);
  const interior = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.9, 0.04), darkInnerMat);
  interior.position.set(0, 1.02, -0.37);
  group.add(back, left, right, top, bottom, shelf, interior);

  // Hinged locker door (pivots around left front edge x=-0.42, z=0.44)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.42, 1.025, 0.44);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.94, 0.05), doorMat);
  doorPanel.position.set(0.42, 0, 0);
  // Freedom stencil stripe on door
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.14, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.7 })
  );
  stripe.position.set(0.42, 0.52, 0.03);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.05), brassMat);
  handle.position.set(0.76, 0.02, 0.04);
  doorPivot.add(doorPanel, stripe, handle);
  group.add(doorPivot);

  // Brass padlock on door latch
  const padlock = new THREE.Group();
  padlock.position.set(0.74, -0.06, 0.06);
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), brassMat);
  const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 12, Math.PI), brassMat);
  lockShackle.position.y = 0.06;
  padlock.add(lockBody, lockShackle);
  doorPivot.add(padlock);

  // Freedom Exoskeleton preview inside locker
  const exoPreview = new THREE.Group();
  const exoGreen = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 });
  const servoMetal = new THREE.MeshStandardMaterial({ color: 0x3f464d, metalness: 0.75, roughness: 0.35 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.5,
  });
  const exoChest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.28), exoGreen);
  exoChest.position.set(0, 0.92, -0.08);
  const exoFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.1), servoMetal);
  exoFrameL.position.set(-0.3, 0.75, -0.05);
  const exoFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.1), servoMetal);
  exoFrameR.position.set(0.3, 0.75, -0.05);
  const exoHelmet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), exoGreen);
  exoHelmet.position.set(0, 1.63, -0.05);
  const exoVisor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.04), visorMat);
  exoVisor.position.set(0, 1.64, 0.09);
  exoPreview.add(exoChest, exoFrameL, exoFrameR, exoHelmet, exoVisor);
  group.add(exoPreview);

  return { group, doorPivot, padlock, exoPreview };
}

// === 12. ROADSIDE DIRECTIONAL SIGNPOST («ТАБЛИЧКА-УКАЗАТЕЛЬ») ===
export function createRoadSignpost(
  x: number,
  z: number,
  rotY: number,
  boards: SignBoardSpec[],
  textures: ProceduralTextures,
  maxAnisotropy = 4
): { group: THREE.Group; collider: AABB } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const postHeight = 1.2 + boards.length * 0.62;
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x3f3326,
    roughness: 0.92,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x3b4042,
    metalness: 0.65,
    roughness: 0.52,
  });
  const footMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    roughness: 0.92,
  });

  // Concrete footing + vertical timber post + angled brace
  const footing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.55), footMat);
  footing.position.y = 0.14;
  footing.castShadow = true;
  footing.receiveShadow = true;

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, postHeight, 0.18), postMat);
  post.position.y = postHeight / 2;
  post.castShadow = true;
  post.receiveShadow = true;

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), ironMat);
  cap.position.y = postHeight + 0.04;

  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), postMat);
  brace.position.set(0.24, 0.58, 0);
  brace.rotation.z = 0.65;
  brace.castShadow = true;

  group.add(footing, post, cap, brace);

  // Stacked readable plank boards mounted on the post (+Z face toward oncoming travelers)
  const plankBackMat = new THREE.MeshStandardMaterial({
    color: 0x2d2720,
    roughness: 0.9,
  });

  boards.forEach((b, idx) => {
    const boardW = 2.65;
    const boardH = 0.56;
    const boardY = postHeight - 0.34 - idx * 0.62;

    const plankGroup = new THREE.Group();
    plankGroup.position.set(0, boardY, 0.12);
    plankGroup.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.018;

    const plankCore = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.06), plankBackMat);
    plankCore.castShadow = true;
    plankCore.receiveShadow = true;

    const tex = createRoadSignBoardTexture(b, maxAnisotropy);
    textures.signTextures.push(tex);
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.04, boardH - 0.04), faceMat);
    facePlane.position.z = 0.032;

    // Iron clamp straps around post
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.24), ironMat);
    strap.position.set(0, 0, -0.1);

    plankGroup.add(plankCore, facePlane, strap);
    group.add(plankGroup);
  });

  const collider: AABB = {
    minX: x - 0.42,
    maxX: x + 0.42,
    minZ: z - 0.42,
    maxZ: z + 0.42,
    maxY: postHeight,
  };

  return { group, collider };
}

// === BUNKER BRICK FIREPLACE (WINTER) ===
export function createBunkerFireplace(textures: ProceduralTextures): {
  group: THREE.Group;
  flames: THREE.Mesh[];
  light: THREE.PointLight;
  emberMat: THREE.MeshStandardMaterial;
  firewoodPile: THREE.Group;
} {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    color: 0x626660,
    roughness: 0.92,
    metalness: 0.06,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brick,
    color: 0xa45d46,
    roughness: 0.88,
    metalness: 0.04,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x26292c,
    roughness: 0.45,
    metalness: 0.78,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c22,
    roughness: 0.88,
  });
  const birchBarkMat = new THREE.MeshStandardMaterial({
    color: 0xd8d3c8,
    roughness: 0.92,
  });

  // 1. Stone hearth slab
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.85), stoneMat);
  hearth.position.set(0.18, 0.07, 0);
  hearth.receiveShadow = true;

  // 2. Brick side cheeks & back wall & lintel
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.38, 1.56), brickMat);
  backWall.position.set(-0.34, 0.78, 0);
  const leftCheek = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.24, 0.28), brickMat);
  leftCheek.position.set(0.05, 0.72, -0.64);
  const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.24, 0.28), brickMat);
  rightCheek.position.set(0.05, 0.72, 0.64);
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 1.66), stoneMat);
  mantle.position.set(0.06, 1.44, 0);

  // 3. Tapered iron hood & stovepipe chimney up to ceiling (y=3.45)
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.62, 0.72, 4), ironMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(-0.08, 1.88, 0);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 12), ironMat);
  pipe.position.set(-0.08, 2.82, 0);

  // 4. Iron firebox grate bars
  for (let b = -2; b <= 2; b++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), ironMat);
    bar.position.set(0.36, 0.32, b * 0.18);
    group.add(bar);
  }

  // 5. Glowing ember bed & burning logs inside
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0x3b1208,
    emissive: 0xff4500,
    emissiveIntensity: 1.5,
    roughness: 0.9,
  });
  const emberBed = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.84), emberMat);
  emberBed.position.set(0.04, 0.18, 0);

  for (let l = 0; l < 3; l++) {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 0.68, 8),
      l === 1 ? birchBarkMat : woodMat
    );
    log.rotation.x = Math.PI / 2 + (l - 1) * 0.22;
    log.rotation.z = (l - 1) * 0.18;
    log.position.set(0.06 + (l % 2) * 0.04, 0.25 + l * 0.04, (l - 1) * 0.14);
    group.add(log);
  }

  // 6. Animated flames
  const flames: THREE.Mesh[] = [];
  const flameColors = [0xff6a00, 0xffaa1d, 0xff3b00];
  for (let f = 0; f < 3; f++) {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.11 - f * 0.018, 0.42 + f * 0.08, 7),
      new THREE.MeshBasicMaterial({
        color: flameColors[f],
        transparent: true,
        opacity: 0.85,
      })
    );
    flame.position.set(0.06, 0.42, (f - 1) * 0.16);
    flames.push(flame);
    group.add(flame);
  }

  // 7. Warm fireplace light
  const light = new THREE.PointLight(0xff8433, 14, 11, 1.5);
  light.position.set(0.55, 0.65, 0);

  // 8. Stacked firewood basket beside the hearth
  const firewoodPile = new THREE.Group();
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.56), ironMat);
  rackFrame.position.y = 0.03;
  firewoodPile.add(rackFrame);
  for (let r = 0; r < 5; r++) {
    const row = Math.floor(r / 3);
    const col = r % 3;
    const pLog = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.48, 8),
      r % 2 === 0 ? birchBarkMat : woodMat
    );
    pLog.rotation.z = Math.PI / 2;
    pLog.position.set(0, 0.11 + row * 0.12, -0.16 + col * 0.16 + row * 0.08);
    firewoodPile.add(pLog);
  }
  firewoodPile.position.set(0.12, 0, -1.12);

  group.add(hearth, backWall, leftCheek, rightCheek, mantle, hood, pipe, emberBed, light, firewoodPile);
  return { group, flames, light, emberMat, firewoodPile };
}

// === WOODCUTTER AXE PICKUP ON CHOPPING STUMP (BUNKER) ===
export function createAxePickupModel(): THREE.Group {
  const group = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3827, roughness: 0.94 });
  const cutTopMat = new THREE.MeshStandardMaterial({ color: 0xba9563, roughness: 0.82 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, metalness: 0.82, roughness: 0.34 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.94, roughness: 0.16 });

  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.56, 10), barkMat);
  stump.position.y = 0.28;
  const cutTop = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.02, 10), cutTopMat);
  cutTop.position.y = 0.565;

  // Axe embedded slightly into top of stump
  const axe = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 8), handleMat);
  handle.position.set(0, 0.28, 0);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.07, 0.07), ironMat);
  collar.position.set(0, 0.04, 0);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.12), ironMat);
  blade.position.set(0, 0.02, -0.075);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.13, 0.025), edgeMat);
  edge.position.set(0, 0.015, -0.14);
  axe.add(handle, collar, blade, edge);
  axe.position.set(0, 0.56, 0.04);
  axe.rotation.set(-0.42, 0.25, 0.12);

  group.add(stump, cutTop, axe);
  return group;
}

// === INTERACTIVE CHOPPABLE TREE (STUMP + FALLING CANOPY + WINTER SNOW CAPS) ===
export function createChoppableTreeModel(scale = 1): {
  group: THREE.Group;
  fallPivot: THREE.Group;
  foliageMats: THREE.MeshStandardMaterial[];
  snowCaps: THREE.Mesh[];
} {
  const group = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.96 });
  const cutWoodMat = new THREE.MeshStandardMaterial({ color: 0xb7905b, roughness: 0.85 });

  // Stump remains rooted in the ground when felled
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.72, 7), barkMat);
  stump.position.y = 0.36;
  stump.castShadow = true;
  stump.receiveShadow = true;
  const stumpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 7), cutWoodMat);
  stumpCore.position.y = 0.72;
  group.add(stump, stumpCore);

  // Upper trunk & tiered branches pivot at y = 0.72 for realistic felling animation
  const fallPivot = new THREE.Group();
  fallPivot.position.y = 0.72;

  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 4.9, 7), barkMat);
  upperTrunk.position.y = 2.45;
  upperTrunk.castShadow = true;
  fallPivot.add(upperTrunk);

  const foliageMats: THREE.MeshStandardMaterial[] = [];
  const snowCaps: THREE.Mesh[] = [];
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeaf2f8, roughness: 0.86 });

  const tiers: [number, number, number][] = [
    [1.75, 2.5, 2.35],
    [1.38, 2.1, 3.65],
    [0.98, 1.75, 4.85],
  ];
  tiers.forEach(([rad, h, yPos]) => {
    const fMat = new THREE.MeshStandardMaterial({ color: 0x2e4526, roughness: 0.9 });
    foliageMats.push(fMat);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), fMat);
    cone.position.y = yPos;
    cone.castShadow = true;
    fallPivot.add(cone);

    // Snow cap perched on top of each conifer tier (shown in winter)
    const sCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.78, h * 0.56, 7), snowMat);
    sCap.position.y = yPos + h * 0.23;
    sCap.visible = false;
    snowCaps.push(sCap);
    fallPivot.add(sCap);
  });

  group.scale.setScalar(scale);
  group.add(fallPivot);
  return { group, fallPivot, foliageMats, snowCaps };
}


