import * as THREE from 'three';
import {
  AABB,
  createAbandonedHouse,
  createAnomalyVisual,
  createArtifactVisual,
  createAxePickupModel,
  createBunkerFireplace,
  createBunkerLocker,
  createBunkerPainting,
  createCampfireModel,
  createChoppableTreeModel,
  createFactionBase,
  createFactionFighterModel,
  createHelicopterModel,
  createMonolithModel,
  createMutantModel,
  createRadiationWarningSign,
  createRoadSignpost,
  createRustedTruck,
  createSidorovichModel,
  createStalkerModel,
  createStashMesh,
  createWinterCarModel,
  StalkerModelHandles,
} from './models';
import { ProceduralTextures } from './textures';
import { CAMPFIRE_POS, STALKER_NPCS } from '../data/stalkers';
import {
  FACTION_BASES,
  HOUSE_LOCATIONS,
  RADIATION_POCKET_ZONES,
  ROAD_SEGMENTS,
  ROAD_SIGNPOSTS,
  ZONE_BOUNDS,
} from '../data/worldLayout';
import {
  AnomalyType,
  FactionUnitKind,
  InventoryEntry,
  MutantType,
  StalkerNpcDef,
  StalkerPropKind,
  StashDef,
} from '../types/game';

export interface RadiationZoneDef {
  id: string;
  label: string;
  x: number;
  z: number;
  radius: number;
}

export interface ActiveAnomaly {
  id: string;
  type: AnomalyType;
  x: number;
  y: number;
  z: number;
  radius: number;
  damage: number;
  mesh: THREE.Group;
  cooldown: number;
}

export interface ActiveArtifact {
  id: string;
  itemId: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  mesh: THREE.Group;
}

export interface ActiveStash {
  def: StashDef;
  mesh: THREE.Group;
}

export type ShelterState = 'at_post' | 'going_to_bunker' | 'in_bunker' | 'returning';

export interface WaypointXZ {
  x: number;
  z: number;
}

export interface ActiveMutant {
  id: string;
  type: MutantType;
  isExoskeleton?: boolean;
  hasGauss?: boolean;
  isRoofSniper?: boolean;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackRange: number;
  aggroRange: number;
  homeX: number;
  homeY: number;
  homeZ: number;
  patrolAngle: number;
  attackCooldown: number;
  dead: boolean;
  deathTimer: number;
  shelterState: ShelterState;
  shelterWaypoints: WaypointXZ[];
  returnWaypoints: WaypointXZ[];
  shelterStep: number;
  shelterExitDelay: number;
  group: THREE.Group;
  limbs: THREE.Object3D[];
  hitMeshes: THREE.Object3D[];
  loot: InventoryEntry[];
}

export interface CutsceneActor {
  group: THREE.Group;
  hp: number;
  dead: boolean;
  fireCooldown: number;
}

export interface ActiveStalkerNpc {
  def: StalkerNpcDef;
  model: StalkerModelHandles;
  walkModel: StalkerModelHandles;
  bunkerModel: StalkerModelHandles;
  bunkerPos: { x: number; z: number };
  shelterState: ShelterState;
  campAvoidDone: boolean;
  returnStage: 0 | 1;
  exitDelay: number;
  activeProp: StalkerPropKind;
  laughTimer: number;
  baseYaw: number;
  hp: number;
  maxHp: number;
  dead: boolean;
  hitMeshes: THREE.Object3D[];
  loot: InventoryEntry[];
}

export interface CampfireState {
  pos: THREE.Vector3;
  light: THREE.PointLight;
  flames: THREE.Mesh[];
  timer: number;
  mode: 'idle' | 'joke' | 'guitar' | 'snack';
  jokeIdx: number;
  jokeStage: 0 | 1 | 2 | 3; // 0=setup, 1=punchline, 2=react1, 3=react2
  guitarChordIdx: number;
  guitarTimer: number;
  activeLine: string | null;
}

export interface ActiveFactionUnit {
  id: string;
  name: string;
  role: string;
  faction: FactionUnitKind;
  isCommander: boolean;
  isExoskeleton?: boolean;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackRange: number;
  aggroRange: number;
  homeX: number;
  homeZ: number;
  patrolAngle: number;
  attackCooldown: number;
  dead: boolean;
  deathTimer: number;
  shelterState: ShelterState;
  shelterWaypoints: WaypointXZ[];
  returnWaypoints: WaypointXZ[];
  shelterStep: number;
  shelterExitDelay: number;
  group: THREE.Group;
  limbs: THREE.Object3D[];
  hitMeshes: THREE.Object3D[];
  loot: InventoryEntry[];
}

export interface ActiveChoppableTree {
  id: string;
  x: number;
  z: number;
  scale: number;
  chopsRemaining: number;
  maxChops: number;
  felled: boolean;
  fallProgress: number;
  fallAngle: number;
  hitWobble: number;
  respawnTimer: number;
  group: THREE.Group;
  fallPivot: THREE.Group;
  foliageMats: THREE.MeshStandardMaterial[];
  snowCaps: THREE.Mesh[];
}

export interface WorldHandles {
  cutsceneGroup: THREE.Group;
  bunkerGroup: THREE.Group;
  zoneGroup: THREE.Group;

  // Cutscene refs
  heli: { group: THREE.Group; mainRotor: THREE.Group; tailRotor: THREE.Group };
  cutsceneEnemies: CutsceneActor[];
  cutsceneMissile: THREE.Mesh;
  cutsceneExplosionLight: THREE.PointLight;

  // Bunker refs
  bunkerLampPivot: THREE.Group;
  sidorovichPos: THREE.Vector3;
  bunkerExitPos: THREE.Vector3;
  bunkerBedPos: THREE.Vector3;
  bunkerPaintingPos: THREE.Vector3;
  bunkerLockerPos: THREE.Vector3;
  bunkerLockerDoorPivot: THREE.Group;
  bunkerLockerPadlock: THREE.Group;
  bunkerLockerExoPreview: THREE.Group;
  bunkerLockerOpened: boolean;
  bunkerFireplace: {
    group: THREE.Group;
    flames: THREE.Mesh[];
    light: THREE.PointLight;
    emberMat: THREE.MeshStandardMaterial;
    firewoodPile: THREE.Group;
  };
  bunkerFireplacePos: THREE.Vector3;
  bunkerFireplaceCollider: AABB;
  bunkerAxeGroup: THREE.Group;
  bunkerAxePos: THREE.Vector3;
  bunkerColliders: AABB[];

  // Zone refs
  zoneGroundMat: THREE.MeshStandardMaterial;
  hillMat: THREE.MeshStandardMaterial;
  bunkerMoundMat: THREE.MeshStandardMaterial;
  treeCanopyInst: THREE.InstancedMesh;
  treeCount: number;
  choppableTrees: ActiveChoppableTree[];
  seasonalParticles: THREE.Points;
  zoneReturnBunkerPos: THREE.Vector3;
  zoneCampSleepPos: THREE.Vector3;
  zoneForestCar: THREE.Group;
  zoneForestCarPos: THREE.Vector3;
  zoneForestCarCollider: AABB;
  zoneForestSign: THREE.Group;
  zoneForestSignCollider: AABB;
  zoneColliders: AABB[];

  // Winter Forest refs
  forestGroup: THREE.Group;
  forestReturnCar: THREE.Group;
  forestReturnCarPos: THREE.Vector3;
  forestFireLight: THREE.PointLight;
  forestFireFlames: THREE.Mesh[];
  forestColliders: AABB[];
  forestChoppableTrees: ActiveChoppableTree[];
  intactHouseBounds: { x: number; z: number; hw: number; hd: number; rot: number }[];
  secretPaintingStash: {
    x: number;
    z: number;
    looted: boolean;
    mesh: THREE.Group;
  };
  anomalies: ActiveAnomaly[];
  artifacts: ActiveArtifact[];
  stashes: ActiveStash[];
  radiationZones: RadiationZoneDef[];
  campfire: CampfireState;
  stalkers: ActiveStalkerNpc[];
  mutants: ActiveMutant[];
  mutantsRoot: THREE.Group;
  factionUnits: ActiveFactionUnit[];
  factionUnitsRoot: THREE.Group;
}

export function buildGameWorlds(
  scene: THREE.Scene,
  textures: ProceduralTextures,
  stashesData: StashDef[],
  maxAnisotropy = 4
): WorldHandles {
  // =========================================================
  // 1. INTRO CUTSCENE WORLD
  // =========================================================
  const cutsceneGroup = new THREE.Group();
  scene.add(cutsceneGroup);

  const csGround = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ map: textures.terrain, roughness: 0.95 })
  );
  csGround.rotation.x = -Math.PI / 2;
  csGround.receiveShadow = true;
  cutsceneGroup.add(csGround);

  // Concrete barricades & ruined walls for battle
  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.concrete, roughness: 0.88 });
  const barricadeCoords = [
    [-4, 0.7, -5, 4, 1.4, 0.8],
    [4.5, 0.7, -6, 3.5, 1.4, 0.8],
    [-10, 1.5, -18, 6, 3, 1.2],
    [11, 1.8, -22, 5, 3.6, 1.2],
    [0, 1.1, -28, 7, 2.2, 1.0],
  ];
  barricadeCoords.forEach(([bx, by, bz, bw, bh, bd]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), concreteMat);
    b.position.set(bx, by, bz);
    b.castShadow = true;
    b.receiveShadow = true;
    cutsceneGroup.add(b);
  });

  // Monolith fighters in cutscene
  const cutsceneEnemies: CutsceneActor[] = [];
  const monoPositions = [
    [-8, -16],
    [7, -19],
    [-2, -24],
    [12, -26],
    [-12, -27],
    [2, -32],
  ];
  monoPositions.forEach(([mx, mz], idx) => {
    const m = createMonolithModel();
    m.position.set(mx, 0, mz);
    m.lookAt(0, 0, 0);
    m.userData.cutsceneEnemyIndex = idx;
    m.traverse((c) => {
      c.userData.cutsceneEnemyIndex = idx;
    });
    cutsceneGroup.add(m);
    cutsceneEnemies.push({
      group: m,
      hp: 60,
      dead: false,
      fireCooldown: 0.6 + Math.random() * 1.4,
    });
  });

  // Helicopter
  const heli = createHelicopterModel();
  heli.group.position.set(0, 26, -34);
  cutsceneGroup.add(heli.group);

  // Incoming RPG missile
  const cutsceneMissile = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.9, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7722 })
  );
  cutsceneMissile.rotation.x = Math.PI / 2;
  cutsceneMissile.visible = false;
  cutsceneGroup.add(cutsceneMissile);

  const cutsceneExplosionLight = new THREE.PointLight(0xff6622, 0, 45);
  cutsceneGroup.add(cutsceneExplosionLight);

  // =========================================================
  // 2. SIDOROVICH'S BUNKER
  // =========================================================
  const bunkerGroup = new THREE.Group();
  bunkerGroup.visible = false;
  scene.add(bunkerGroup);

  const bFloorMat = new THREE.MeshStandardMaterial({ map: textures.bunkerFloor, roughness: 0.9 });
  const bWallMat = new THREE.MeshStandardMaterial({ map: textures.concrete, color: 0x8d8f86, roughness: 0.92 });
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x4b504e,
    metalness: 0.6,
    roughness: 0.5,
  });
  const crateMat = new THREE.MeshStandardMaterial({ map: textures.woodCrate, roughness: 0.8 });

  // Bunker dimensions: X in [-4.5, 4.5], Z in [-5, 5], Y in [0, 3.4]
  const bFloor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.2, 10.2), bFloorMat);
  bFloor.position.set(0, -0.1, 0);
  bFloor.receiveShadow = true;
  const bCeiling = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 10.2), bWallMat);
  bCeiling.position.set(0, 3.45, 0);
  bunkerGroup.add(bFloor, bCeiling);

  // 4 Walls
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.5, 0.3), bWallMat);
  wallN.position.set(0, 1.75, -5.0);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.5, 0.3), bWallMat);
  wallS.position.set(0, 1.75, 5.0);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 10.2), bWallMat);
  wallW.position.set(-4.5, 1.75, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 10.2), bWallMat);
  wallE.position.set(4.5, 1.75, 0);
  bunkerGroup.add(wallN, wallS, wallW, wallE);

  // Sidorovich's Counter & Protective Grille at Z = -2.4
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 0.9), bWallMat);
  counterBase.position.set(0, 0.525, -2.35);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.05), steelMat);
  counterTop.position.set(0, 1.08, -2.35);
  bunkerGroup.add(counterBase, counterTop);

  // Metal grille bars above counter
  for (let gx = -1.9; gx <= 1.9; gx += 0.48) {
    if (Math.abs(gx) < 0.45) continue; // opening in middle for talking/trading
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8), steelMat);
    bar.position.set(gx, 2.2, -2.35);
    bunkerGroup.add(bar);
  }

  // Sidorovich behind counter
  const sidModel = createSidorovichModel();
  sidModel.position.set(0, 0, -3.35);
  bunkerGroup.add(sidModel);

  // Desk lamp & CRT monitor on counter
  const crtBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.38), steelMat);
  crtBox.position.set(1.4, 1.3, -2.4);
  const crtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.24),
    new THREE.MeshBasicMaterial({ color: 0x387846 })
  );
  crtScreen.position.set(1.4, 1.32, -2.2);
  bunkerGroup.add(crtBox, crtScreen);

  // Player cot on the left wall
  const cotFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 2.1), steelMat);
  cotFrame.position.set(-3.6, 0.21, 1.2);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.14, 1.96),
    new THREE.MeshStandardMaterial({ color: 0x4b533e, roughness: 0.95 })
  );
  mattress.position.set(-3.6, 0.48, 1.2);
  bunkerGroup.add(cotFrame, mattress);

  // Storage crates
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), crateMat);
  crate1.position.set(3.6, 0.35, -0.5);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.6, 0.75), crateMat);
  crate2.position.set(3.55, 1.0, -0.45);
  crate2.rotation.y = 0.25;
  const crate3 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.8), crateMat);
  crate3.position.set(-3.4, 0.4, -3.8);
  bunkerGroup.add(crate1, crate2, crate3);

  // Heavy Steel Exit Door at Z = +4.82 (with steps)
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.18), steelMat);
  exitDoor.position.set(0, 1.18, 4.82);
  const doorWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.035, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x8f3428, roughness: 0.5, metalness: 0.6 })
  );
  doorWheel.position.set(0.35, 1.25, 4.71);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.22, 0.05),
    new THREE.MeshBasicMaterial({ color: 0x5ca84c })
  );
  exitSign.position.set(0, 2.55, 4.8);
  bunkerGroup.add(exitDoor, doorWheel, exitSign);

  // Swaying hanging lamp
  const bunkerLampPivot = new THREE.Group();
  bunkerLampPivot.position.set(0, 3.32, -0.8);
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6),
    new THREE.MeshBasicMaterial({ color: 0x111111 })
  );
  cord.position.y = -0.35;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 12, 1, true), steelMat);
  shade.position.y = -0.72;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffdfa8 })
  );
  bulb.position.y = -0.78;
  const bunkerLight = new THREE.PointLight(0xffcc88, 22, 14, 1.6);
  bunkerLight.position.set(0, -0.85, 0);
  bunkerLampPivot.add(cord, shade, bulb, bunkerLight);
  bunkerGroup.add(bunkerLampPivot);

  // Subtle green fill inside bunker
  const bunkerAmbient = new THREE.PointLight(0x8aa882, 4.5, 12, 1.4);
  bunkerAmbient.position.set(0, 2.2, 2.5);
  bunkerGroup.add(bunkerAmbient);

  // Secret Clue Painting on the West bunker wall (between counter & cot)
  const painting = createBunkerPainting(textures.paintingClue);
  painting.position.set(-4.33, 1.65, -0.95);
  painting.rotation.y = Math.PI / 2;
  bunkerGroup.add(painting);

  // Locked Military Locker on the East bunker wall holding the Freedom Exoskeleton
  const locker = createBunkerLocker(textures);
  locker.group.position.set(3.95, 0, 1.9);
  locker.group.rotation.y = -Math.PI / 2;
  bunkerGroup.add(locker.group);

  // Winter Fireplace & Woodcutter Axe Stump in SW corner of Sidorovich's Bunker
  const bunkerFireplace = createBunkerFireplace(textures);
  bunkerFireplace.group.position.set(-3.85, 0, 3.65);
  bunkerFireplace.group.visible = false;
  bunkerGroup.add(bunkerFireplace.group);

  const bunkerAxeGroup = createAxePickupModel();
  bunkerAxeGroup.position.set(-2.32, 0, 4.18);
  bunkerAxeGroup.visible = false;
  bunkerGroup.add(bunkerAxeGroup);

  const bunkerFireplaceCollider: AABB = {
    minX: -4.5,
    maxX: -2.95,
    minZ: 2.35,
    maxZ: 4.5,
  };

  const bunkerColliders: AABB[] = [
    { minX: -4.6, maxX: 4.6, minZ: -5.2, maxZ: -1.85 }, // counter & north wall
    { minX: -4.6, maxX: 4.6, minZ: 4.7, maxZ: 5.2 }, // south wall
    { minX: -4.7, maxX: -4.2, minZ: -5.2, maxZ: 5.2 }, // west wall
    { minX: 4.2, maxX: 4.7, minZ: -5.2, maxZ: 5.2 }, // east wall
    { minX: -4.2, maxX: -3.0, minZ: 0.15, maxZ: 2.25 }, // cot
    { minX: 3.05, maxX: 4.2, minZ: -1.1, maxZ: 0.1 }, // crates
    { minX: 3.45, maxX: 4.5, minZ: 1.35, maxZ: 2.45 }, // locked Freedom Exo locker
  ];

  // =========================================================
  // 3. THE ZONE (OPEN WORLD)
  // =========================================================
  const zoneGroup = new THREE.Group();
  zoneGroup.visible = false;
  scene.add(zoneGroup);

  // Vast ground terrain extending well past the expanded Forbidden Zone perimeter and ChNPP
  const zoneGroundMat = new THREE.MeshStandardMaterial({
    map: textures.terrain,
    roughness: 0.96,
    metalness: 0.02,
  });
  const zoneGround = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), zoneGroundMat);
  zoneGround.rotation.x = -Math.PI / 2;
  zoneGround.position.set(0, 0, -145);
  zoneGround.receiveShadow = true;
  zoneGroup.add(zoneGround);

  // Connected Asphalt Road Network leading to Duty, Freedom, Bandits, Mercs & Monolith bases
  ROAD_SEGMENTS.forEach((seg) => {
    const dx = Math.abs(seg.x2 - seg.x1);
    const dz = Math.abs(seg.z2 - seg.z1);
    const isHorizontal = dx > dz;
    const len = Math.max(dx, dz) + (seg.kind === 'branch' ? seg.width * 0.5 : 0);

    const roadTex = textures.asphalt.clone();
    roadTex.repeat.set(1, Math.max(1, Math.round(len / 12)));
    roadTex.needsUpdate = true;
    textures.signTextures.push(roadTex);

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(seg.width, len),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 })
    );
    mesh.rotation.x = -Math.PI / 2;
    if (isHorizontal) {
      mesh.rotation.z = Math.PI / 2;
    }
    mesh.position.set(
      (seg.x1 + seg.x2) * 0.5,
      seg.kind === 'trunk' ? 0.025 : 0.02,
      (seg.z1 + seg.z2) * 0.5
    );
    mesh.receiveShadow = true;
    zoneGroup.add(mesh);
  });

  const zoneColliders: AABB[] = [];

  // Roadside Directional Signposts («Таблички») at village exit, junctions & base gates
  ROAD_SIGNPOSTS.forEach((sp) => {
    const sign = createRoadSignpost(sp.x, sp.z, sp.rotY, sp.boards, textures, maxAnisotropy);
    zoneGroup.add(sign.group);
    zoneColliders.push(sign.collider);
  });

  // Winter-only Forest Signpost («В ЛЕС») & Parked Off-Road Car in Rookie Village
  const zoneForestSignBuilt = createRoadSignpost(
    10.6,
    -1.2,
    -0.55,
    [
      { arrow: 'right', text: 'В ЗИМНИЙ ЛЕС (ЛЕСОСЕКА)', accent: '#38bdf8' },
      { arrow: 'down', text: 'САДИСЬ В МАШИНУ РЯДОМ [E]', accent: '#eab308' },
    ],
    textures,
    maxAnisotropy
  );
  zoneForestSignBuilt.group.visible = false;
  zoneGroup.add(zoneForestSignBuilt.group);

  const zoneForestCar = createWinterCarModel(textures);
  zoneForestCar.position.set(14.2, 0, -5.2);
  zoneForestCar.rotation.y = 0.35;
  zoneForestCar.visible = false;
  zoneGroup.add(zoneForestCar);
  const zoneForestCarPos = new THREE.Vector3(14.2, 0, -5.2);
  const zoneForestCarCollider: AABB = {
    minX: 12.6,
    maxX: 15.8,
    minZ: -7.4,
    maxZ: -3.0,
    maxY: 2.2,
  };

  // Sidorovich Bunker Surface Entrance Mound (at x=0, z=6)
  const bunkerMoundMat = new THREE.MeshStandardMaterial({ map: textures.concrete, roughness: 0.88 });
  const bunkerMound = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 5.2), bunkerMoundMat);
  bunkerMound.position.set(0, 1.1, 8.2);
  bunkerMound.castShadow = true;
  bunkerMound.receiveShadow = true;
  const bunkerDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 0.4), steelMat);
  bunkerDoorFrame.position.set(0, 1.1, 5.55);
  const bunkerLampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffaa44 })
  );
  bunkerLampGlow.position.set(0, 2.35, 5.45);
  const bunkerEntryLight = new THREE.PointLight(0xffaa44, 10, 12);
  bunkerEntryLight.position.set(0, 2.35, 5.1);
  zoneGroup.add(bunkerMound, bunkerDoorFrame, bunkerLampGlow, bunkerEntryLight);
  zoneColliders.push({ minX: -3.25, maxX: 3.25, minZ: 5.5, maxZ: 10.85, maxY: 2.2 });

  // Abandoned Houses (Walkable!)
  const intactHouseBounds: { x: number; z: number; hw: number; hd: number; rot: number }[] = [];
  HOUSE_LOCATIONS.forEach((h) => {
    const house = createAbandonedHouse(h.x, h.z, h.w, h.d, h.rot, textures, h.ruined);
    zoneGroup.add(house.group);
    zoneColliders.push(...house.colliders);
    if (!h.ruined) {
      intactHouseBounds.push({ x: h.x, z: h.z, hw: h.w / 2, hd: h.d / 2, rot: h.rot });
    }
  });

  // Rusted Army Trucks
  const truckSpecs: [number, number, number][] = [
    [38, -42, 0.8],
    [-8, -72, -0.35], // Keep at (-8, -72) along Northern Highway to match bunker painting!
    [18, -162, 1.15],
  ];
  truckSpecs.forEach(([tx, tz, rot]) => {
    const t = createRustedTruck(textures);
    t.position.set(tx, 0, tz);
    t.rotation.y = rot;
    zoneGroup.add(t);
    zoneColliders.push({ minX: tx - 2.4, maxX: tx + 2.4, minZ: tz - 2.4, maxZ: tz + 2.4, maxY: 2.3 });
  });

  // Landmark for the Unmarked Secret Stash shown on Sidorovich's painting:
  // Crooked dead pine + mossy boulder next to the Ural truck at (-8, -72)
  const clueLandmark = new THREE.Group();
  const clueTrunkMat = new THREE.MeshStandardMaterial({ color: 0x2f261d, roughness: 0.96 });
  const cluePineTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 5.4, 7), clueTrunkMat);
  cluePineTrunk.position.set(-12.6, 2.65, -71.2);
  cluePineTrunk.rotation.z = -0.16;
  cluePineTrunk.castShadow = true;
  const clueBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.2, 6), clueTrunkMat);
  clueBranch.position.set(-13.3, 3.6, -71.2);
  clueBranch.rotation.z = 1.05;
  const clueBoulder = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({ map: textures.concrete, color: 0x52574d, roughness: 0.95 })
  );
  clueBoulder.scale.set(1.25, 0.75, 1.0);
  clueBoulder.position.set(-12.2, 0.45, -73.6);
  clueBoulder.castShadow = true;
  clueLandmark.add(cluePineTrunk, clueBranch, clueBoulder);
  zoneGroup.add(clueLandmark);
  zoneColliders.push({ minX: -13.1, maxX: -11.3, minZ: -74.4, maxZ: -72.8, maxY: 0.95 });

  // Unmarked Secret Stash (NOT registered in PDA!) containing Key to Sidorovich's Locker
  const secretStashMesh = createStashMesh(textures);
  secretStashMesh.position.set(-11.1, 0.14, -73.3);
  zoneGroup.add(secretStashMesh);
  const secretPaintingStash = {
    x: -11.1,
    z: -73.3,
    looted: false,
    mesh: secretStashMesh,
  };

  // Helper to keep interior dead trees off roads, bases, houses, and Rookie Village core
  const isClearForTree = (tx: number, tz: number): boolean => {
    if (Math.abs(tx) < 28 && tz > -36) return false;
    for (const seg of ROAD_SEGMENTS) {
      const minX = Math.min(seg.x1, seg.x2) - seg.width * 0.5 - 3.5;
      const maxX = Math.max(seg.x1, seg.x2) + seg.width * 0.5 + 3.5;
      const minZ = Math.min(seg.z1, seg.z2) - seg.width * 0.5 - 3.5;
      const maxZ = Math.max(seg.z1, seg.z2) + seg.width * 0.5 + 3.5;
      if (tx >= minX && tx <= maxX && tz >= minZ && tz <= maxZ) return false;
    }
    for (const b of Object.values(FACTION_BASES)) {
      if (Math.hypot(tx - b.x, tz - b.z) < b.half + 9) return false;
    }
    for (const h of HOUSE_LOCATIONS) {
      if (Math.hypot(tx - h.x, tz - h.z) < 11) return false;
    }
    return true;
  };

  // Natural Perimeter: Hills / Berms + InstancedMesh Dead Trees (NO boxy room walls!)
  const treeCount = 340;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 6.5, 6);
  trunkGeo.translate(0, 3.25, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b332a, roughness: 0.95 });
  const canopyGeo = new THREE.ConeGeometry(2.1, 5.2, 6);
  canopyGeo.translate(0, 6.2, 0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x353f29, roughness: 0.9 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    let tx = 0;
    let tz = 0;
    if (i < 200) {
      // Dense perimeter forest ring around expanded playable Zone & ChNPP
      const angle = (i / 200) * Math.PI * 2;
      const rx = 186 + Math.random() * 52;
      const rz = 186 + Math.random() * 54;
      tx = Math.cos(angle) * rx;
      tz = -145 + Math.sin(angle) * rz;
    } else {
      // Scattered dead trees inside the Zone avoiding roads & bases
      for (let attempt = 0; attempt < 12; attempt++) {
        const candX = (Math.random() - 0.5) * 300;
        const candZ = -18 - Math.random() * 265;
        if (isClearForTree(candX, candZ)) {
          tx = candX;
          tz = candZ;
          break;
        }
        tx = 148;
        tz = -245;
      }
    }
    const scale = 0.78 + Math.random() * 0.55;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set((Math.random() - 0.5) * 0.08, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.08);
    dummy.scale.set(scale, scale * (0.9 + Math.random() * 0.25), scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    canopyInst.setMatrixAt(i, dummy.matrix);

    color.setHSL(0.24 + (Math.random() - 0.5) * 0.06, 0.22, 0.2 + Math.random() * 0.08);
    canopyInst.setColorAt(i, color);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  zoneGroup.add(trunkInst, canopyInst);

  // Perimeter earthen hills around expanded Zone
  const hillGeo = new THREE.ConeGeometry(34, 20, 7);
  const hillMat = new THREE.MeshStandardMaterial({ map: textures.terrain, color: 0x3b402c, roughness: 0.96 });
  for (let h = 0; h < 26; h++) {
    const a = (h / 26) * Math.PI * 2;
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(Math.cos(a) * 240, 8, -145 + Math.sin(a) * 238);
    hill.scale.set(1.4, 0.85 + (h % 3) * 0.3, 1.4);
    zoneGroup.add(hill);
  }

  // Interactive Choppable Conifer Trees around Rookie Village outskirts & Zone roads
  const choppableCoords: [number, number][] = [
    [-28, -2], [-33, -12], [-25, -24], [-38, -26], [-18, -32],
    [26, -3], [32, -14], [25, -25], [38, -28], [18, -34],
    [-19, 14], [21, 14], [-34, 8], [35, 9],
    [-22, -55], [-36, -62], [-44, -48], [-17, -64],
    [22, -56], [36, -64], [48, -56], [19, -86],
    [-24, -92], [-36, -104], [-18, -118], [26, -114],
    [38, -124], [-22, -138], [24, -142], [-42, -148],
    [42, -158], [-20, -172], [22, -178], [-34, -196],
    [34, -198], [-16, -214], [18, -218], [-48, -228],
    [46, -230], [-64, -74], [-72, -102], [64, -76],
    [72, -106], [-62, -162], [62, -168], [-82, -132],
    [82, -136], [-28, 18], [28, 17], [-44, 2],
    [44, 1], [-16, -42], [16, -42], [-56, -36], [56, -38],
  ];
  const choppableTrees: ActiveChoppableTree[] = [];
  choppableCoords.forEach(([cx, cz], idx) => {
    if (!isClearForTree(cx, cz)) return;
    const scale = 0.92 + (idx % 4) * 0.08;
    const visual = createChoppableTreeModel(scale);
    visual.group.position.set(cx, 0, cz);
    visual.group.rotation.y = (idx * 1.37) % (Math.PI * 2);
    zoneGroup.add(visual.group);
    zoneColliders.push({
      minX: cx - 0.36,
      maxX: cx + 0.36,
      minZ: cz - 0.36,
      maxZ: cz + 0.36,
      maxY: 3.0,
    });
    choppableTrees.push({
      id: `chop_tree_${idx}`,
      x: cx,
      z: cz,
      scale,
      chopsRemaining: 3,
      maxChops: 3,
      felled: false,
      fallProgress: 0,
      fallAngle: ((idx % 2 === 0 ? 1 : -1) * Math.PI) / 2.05,
      hitWobble: 0,
      respawnTimer: 0,
      group: visual.group,
      fallPivot: visual.fallPivot,
      foliageMats: visual.foliageMats,
      snowCaps: visual.snowCaps,
    });
  });

  // Seasonal Outdoor Particles (Snowflakes / Falling Autumn Leaves / Spring Pollen)
  const particleCount = 480;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 68;
    particlePositions[i * 3 + 1] = Math.random() * 20;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 68;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.17,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const seasonalParticles = new THREE.Points(particleGeo, particleMat);
  seasonalParticles.frustumCulled = false;
  seasonalParticles.visible = false;
  scene.add(seasonalParticles);

  // Anomalies (outside Rookie Village & clear of roads)
  const anomalyConfigs: [string, AnomalyType, number, number, number, number][] = [
    ['anom_1', 'electro', -18, -46, 3.2, 24],
    ['anom_2', 'vortex', 28, -44, 3.6, 28],
    ['anom_3', 'burner', -36, -42, 3.4, 30],
    ['anom_4', 'acid', 46, -34, 3.8, 22],
    ['anom_5', 'electro', 62, -22, 3.6, 28],
    ['anom_6', 'burner', 71, -28, 3.5, 32],
    ['anom_7', 'vortex', -48, -72, 3.6, 30],
    ['anom_8', 'electro', -24, -116, 3.8, 28],
    ['anom_9', 'acid', 36, -112, 3.6, 26],
    ['anom_10', 'burner', -26, -158, 3.8, 34],
    ['anom_11', 'vortex', 34, -166, 3.8, 32],
    ['anom_12', 'electro', -38, -212, 3.8, 32],
    ['anom_13', 'burner', 42, -222, 3.8, 34],
  ];

  const anomalies: ActiveAnomaly[] = anomalyConfigs.map(([id, type, ax, az, radius, damage]) => {
    const mesh = createAnomalyVisual(type, radius);
    mesh.position.set(ax, 0, az);
    zoneGroup.add(mesh);
    return { id, type, x: ax, y: 0, z: az, radius, damage, mesh, cooldown: 0 };
  });

  // Artifacts spawning around anomalies
  const artifactConfigs: [string, string, number, number][] = [
    ['world_art_1', 'art_medusa', -21, -45.5],
    ['world_art_2', 'art_stone_flower', 31.5, -43.5],
    ['world_art_3', 'art_fireball', -38.5, -40.5],
    ['world_art_4', 'art_flash', 67.5, -26.5],
    ['world_art_5', 'art_soul', 39, -114.5],
    ['world_art_6', 'art_moonlight', -29, -156],
    ['world_art_7', 'art_soul', 45, -220],
  ];

  const artifacts: ActiveArtifact[] = artifactConfigs.map(([id, itemId, ax, az]) => {
    const mesh = createArtifactVisual(itemId);
    mesh.position.set(ax, 0, az);
    zoneGroup.add(mesh);
    return { id, itemId, x: ax, y: 0, z: az, collected: false, mesh };
  });

  // Secret Stashes
  const stashes: ActiveStash[] = stashesData.map((def) => {
    const mesh = createStashMesh(textures);
    mesh.position.set(def.x, 0.14, def.z);
    zoneGroup.add(mesh);
    return { def: { ...def }, mesh };
  });

  // Forbidden Zone Internal Hotspots & Perimeter Warning Signs
  const radiationZones: RadiationZoneDef[] = RADIATION_POCKET_ZONES;

  // Visual rusted barrel clusters + trefoil radiation warning posts at internal hotspots
  radiationZones.forEach((rz) => {
    const barrelMat = new THREE.MeshStandardMaterial({
      map: textures.rustMetal,
      color: 0x6b4728,
      roughness: 0.78,
      metalness: 0.4,
    });
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + 0.4;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 1.05, 12), barrelMat);
      barrel.position.set(rz.x + Math.cos(ang) * 2.2, 0.52, rz.z + Math.sin(ang) * 2.2);
      barrel.rotation.z = b % 2 === 0 ? 0.14 : -0.08;
      barrel.castShadow = true;
      zoneGroup.add(barrel);
    }
    const radGlow = new THREE.Mesh(
      new THREE.CircleGeometry(rz.radius, 24),
      new THREE.MeshBasicMaterial({
        color: 0x84cc16,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      })
    );
    radGlow.rotation.x = -Math.PI / 2;
    radGlow.position.set(rz.x, 0.04, rz.z);
    zoneGroup.add(radGlow);

    for (let s = 0; s < 3; s++) {
      const sa = (s / 3) * Math.PI * 2;
      const sign = createRadiationWarningSign();
      sign.position.set(rz.x + Math.cos(sa) * (rz.radius + 0.5), 0, rz.z + Math.sin(sa) * (rz.radius + 0.5));
      sign.lookAt(rz.x + Math.cos(sa) * (rz.radius + 8), 0, rz.z + Math.sin(sa) * (rz.radius + 8));
      zoneGroup.add(sign);
    }
  });

  // Perimeter Forbidden Zone Warning Signs along expanded outer borders
  const fx = ZONE_BOUNDS.forbiddenX;
  const fnz = ZONE_BOUNDS.forbiddenNorthZ;
  const fsz = ZONE_BOUNDS.forbiddenSouthZ;
  const perimeterSignSpots: [number, number, number][] = [
    [-110, fnz, 0],
    [-45, fnz, 0],
    [6, fnz, 0],
    [65, fnz, 0],
    [115, fnz, 0],
    [fx, -30, -Math.PI / 2],
    [fx, -90, -Math.PI / 2],
    [fx, -155, -Math.PI / 2],
    [fx, -220, -Math.PI / 2],
    [-fx, -30, Math.PI / 2],
    [-fx, -90, Math.PI / 2],
    [-fx, -155, Math.PI / 2],
    [-fx, -220, Math.PI / 2],
    [-45, fsz, Math.PI],
    [45, fsz, Math.PI],
  ];
  perimeterSignSpots.forEach(([sx, sz, ry]) => {
    const sign = createRadiationWarningSign();
    sign.position.set(sx, 0, sz);
    sign.rotation.y = ry;
    zoneGroup.add(sign);
  });

  // Campfire Camp & Friendly Rookie Village Stalkers
  const campVisual = createCampfireModel(textures);
  campVisual.group.position.set(CAMPFIRE_POS.x, 0, CAMPFIRE_POS.z);
  zoneGroup.add(campVisual.group);
  zoneColliders.push({
    minX: CAMPFIRE_POS.x - 0.85,
    maxX: CAMPFIRE_POS.x + 0.85,
    minZ: CAMPFIRE_POS.z - 0.85,
    maxZ: CAMPFIRE_POS.z + 0.85,
  });

  // Sleeping roll next to the Rookie Campfire so player can sleep day <-> night outside too
  const sleepRoll = new THREE.Group();
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x3f4c36, roughness: 0.92 })
  );
  matMesh.position.y = 0.04;
  const pillowMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.14, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x5c5346, roughness: 0.9 })
  );
  pillowMesh.position.set(0, 0.09, -0.7);
  sleepRoll.add(matMesh, pillowMesh);
  sleepRoll.position.set(CAMPFIRE_POS.x - 2.6, 0, CAMPFIRE_POS.z + 1.0);
  sleepRoll.rotation.y = 0.4;
  zoneGroup.add(sleepRoll);

  const bunkerShelterSpots: { x: number; z: number; lookX: number; lookZ: number }[] = [
    { x: -2.5, z: -1.0, lookX: -0.2, lookZ: -2.5 },
    { x: -2.2, z: 0.5, lookX: 0, lookZ: 0 },
    { x: 2.2, z: -1.1, lookX: 0, lookZ: -2.5 },
    { x: 2.3, z: 0.7, lookX: 0, lookZ: 0 },
    { x: -2.2, z: 2.8, lookX: 0, lookZ: 1.5 },
    { x: 2.3, z: 3.0, lookX: 0, lookZ: 1.5 },
  ];

  const stalkers: ActiveStalkerNpc[] = STALKER_NPCS.map((def, sIdx) => {
    const model = createStalkerModel({
      variant: def.variant,
      sitting: def.isCampfire,
    });
    model.group.position.set(def.x, 0, def.z);
    if (def.isCampfire) {
      model.group.lookAt(CAMPFIRE_POS.x, 0, CAMPFIRE_POS.z);
    } else {
      model.group.lookAt(0, 0, -2);
    }
    const hitMeshes: THREE.Object3D[] = [];
    model.group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.stalkerId = def.id;
        hitMeshes.push(child);
      }
    });
    zoneGroup.add(model.group);

    // Standing walking model for campfire stalkers evacuating during Emission
    const walkModel = def.isCampfire
      ? createStalkerModel({ variant: def.variant, sitting: false })
      : model;
    if (def.isCampfire) {
      walkModel.group.position.set(def.x, 0, def.z);
      walkModel.group.visible = false;
      walkModel.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.stalkerId = def.id;
          hitMeshes.push(child);
        }
      });
      zoneGroup.add(walkModel.group);
    }

    // Bunker shelter twin inside Sidorovich's bunker (shown when NPC takes shelter during Emission)
    const spot = bunkerShelterSpots[sIdx % bunkerShelterSpots.length];
    const bunkerModel = createStalkerModel({ variant: def.variant, sitting: false });
    bunkerModel.group.position.set(spot.x, 0, spot.z);
    bunkerModel.group.lookAt(spot.lookX, 0, spot.lookZ);
    bunkerModel.group.visible = false;
    bunkerGroup.add(bunkerModel.group);

    return {
      def,
      model,
      walkModel,
      bunkerModel,
      bunkerPos: { x: spot.x, z: spot.z },
      shelterState: 'at_post',
      campAvoidDone: true,
      returnStage: 0,
      exitDelay: 0,
      activeProp: 'none',
      laughTimer: 0,
      baseYaw: model.group.rotation.y,
      hp: 100,
      maxHp: 100,
      dead: false,
      hitMeshes,
      loot: def.loot.map((l) => ({ itemId: l.itemId, quantity: l.quantity })),
    };
  });

  const campfire: CampfireState = {
    pos: new THREE.Vector3(CAMPFIRE_POS.x, 0, CAMPFIRE_POS.z),
    light: campVisual.light,
    flames: campVisual.flames,
    timer: 3.5,
    mode: 'idle',
    jokeIdx: 0,
    jokeStage: 0,
    guitarChordIdx: 0,
    guitarTimer: 0,
    activeLine: null,
  };

  // Large Fortified Faction Bases (with Enterable Bunkers) & ЧАЭС (Monolith)
  const factionBases: [Parameters<typeof createFactionBase>[0], number, number][] = [
    ['duty', FACTION_BASES.duty.x, FACTION_BASES.duty.z],         // Укреплённая база «Долга»
    ['freedom', FACTION_BASES.freedom.x, FACTION_BASES.freedom.z], // База «Свободы»
    ['bandit', FACTION_BASES.bandit.x, FACTION_BASES.bandit.z],   // Депо и база бандитов
    ['merc', FACTION_BASES.merc.x, FACTION_BASES.merc.z],         // Опорная база наёмников
    ['monolith', FACTION_BASES.monolith.x, FACTION_BASES.monolith.z], // ЧАЭС (База «Монолита»)
  ];
  factionBases.forEach(([kind, bx, bz]) => {
    const base = createFactionBase(kind, bx, bz, textures);
    zoneGroup.add(base.group);
    zoneColliders.push(...base.colliders);
    intactHouseBounds.push(...base.shelterBounds);
  });

  // Mutants & Monolith Patrols
  const mutantsRoot = new THREE.Group();
  zoneGroup.add(mutantsRoot);
  const mutants = spawnInitialMutants(mutantsRoot);

  // Armed Factions (Duty, Freedom, Bandits, Mercenaries)
  const factionUnitsRoot = new THREE.Group();
  zoneGroup.add(factionUnitsRoot);
  const factionUnits = spawnInitialFactionUnits(factionUnitsRoot);

  // =========================================================
  // 4. WINTER FOREST LOCATION (ЛЕСОСЕКА)
  // =========================================================
  const forestGroup = new THREE.Group();
  forestGroup.visible = false;
  scene.add(forestGroup);

  const forestColliders: AABB[] = [];
  const forestGroundMat = new THREE.MeshStandardMaterial({
    map: textures.terrainWinter,
    roughness: 0.94,
    metalness: 0.02,
  });
  const forestGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), forestGroundMat);
  forestGround.rotation.x = -Math.PI / 2;
  forestGround.position.set(0, 0, -14);
  forestGround.receiveShadow = true;
  forestGroup.add(forestGround);

  // Frozen logging track leading from the parked off-roader into the pine clearing
  const forestTrackTex = textures.asphalt.clone();
  forestTrackTex.repeat.set(1, 5);
  forestTrackTex.needsUpdate = true;
  textures.signTextures.push(forestTrackTex);
  const forestTrack = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 54),
    new THREE.MeshStandardMaterial({
      map: forestTrackTex,
      color: 0xaab6c2,
      roughness: 0.92,
    })
  );
  forestTrack.rotation.x = -Math.PI / 2;
  forestTrack.position.set(0, 0.02, -4);
  forestTrack.receiveShadow = true;
  forestGroup.add(forestTrack);

  // Return Car («Нива» лесничего) & Signpost back to Cordon
  const forestReturnCar = createWinterCarModel(textures);
  forestReturnCar.position.set(0, 0, 12.5);
  forestReturnCar.rotation.y = Math.PI;
  forestGroup.add(forestReturnCar);
  const forestReturnCarPos = new THREE.Vector3(0, 0, 12.5);
  forestColliders.push({
    minX: -1.45,
    maxX: 1.45,
    minZ: 10.2,
    maxZ: 14.8,
    maxY: 2.2,
  });

  const forestReturnSign = createRoadSignpost(
    -4.4,
    10.4,
    0.42,
    [
      { arrow: 'right', text: 'МАШИНА В КОРДОН (К СИДОРОВИЧУ)', accent: '#eab308' },
      { arrow: 'up', text: 'ЗИМНИЙ ЛЕС · РУБИ ЁЛКИ НА ДРОВА', accent: '#38bdf8' },
    ],
    textures,
    maxAnisotropy
  );
  forestGroup.add(forestReturnSign.group);
  forestColliders.push(forestReturnSign.collider);

  // Warming fire barrel & stacked logs at the logging camp
  const forestBarrelMat = new THREE.MeshStandardMaterial({
    map: textures.rustMetal,
    color: 0x4b423c,
    roughness: 0.85,
    metalness: 0.45,
  });
  const forestBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.4, 0.92, 12),
    forestBarrelMat
  );
  forestBarrel.position.set(-3.8, 0.46, 7.6);
  forestBarrel.castShadow = true;
  forestGroup.add(forestBarrel);
  forestColliders.push({ minX: -4.25, maxX: -3.35, minZ: 7.15, maxZ: 8.05, maxY: 1.0 });

  const forestFireFlames: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const fMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.18 - i * 0.03, 0.48 - i * 0.06, 7),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff7b1c : 0xffca4a })
    );
    fMesh.position.set(-3.8 + (i - 1) * 0.06, 1.02 + i * 0.05, 7.6);
    forestGroup.add(fMesh);
    forestFireFlames.push(fMesh);
  }
  const forestFireLight = new THREE.PointLight(0xff8c33, 14, 18);
  forestFireLight.position.set(-3.8, 1.65, 7.6);
  forestGroup.add(forestFireLight);

  // Atmospheric forester's log cabin in the clearing
  const foresterCabin = createAbandonedHouse(-24, -24, 8.5, 7.0, 0.22, textures, false);
  forestGroup.add(foresterCabin.group);
  forestColliders.push(...foresterCabin.colliders);

  // Snowy perimeter hills & dense backdrop taiga ring (140 instanced snowy pines)
  const forestHillGeo = new THREE.ConeGeometry(28, 16, 7);
  const forestHillMat = new THREE.MeshStandardMaterial({
    map: textures.terrainWinter,
    color: 0xd6e3ed,
    roughness: 0.95,
  });
  for (let h = 0; h < 16; h++) {
    const a = (h / 16) * Math.PI * 2;
    const hill = new THREE.Mesh(forestHillGeo, forestHillMat);
    hill.position.set(Math.cos(a) * 86, 6.5, -14 + Math.sin(a) * 84);
    hill.scale.set(1.3, 0.8 + (h % 3) * 0.25, 1.3);
    forestGroup.add(hill);
  }

  const forestBackdropCount = 140;
  const fTrunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, forestBackdropCount);
  const fCanopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat.clone(), forestBackdropCount);
  fTrunkInst.castShadow = true;
  fCanopyInst.castShadow = true;
  for (let i = 0; i < forestBackdropCount; i++) {
    const a = (i / forestBackdropCount) * Math.PI * 2 + (i % 3) * 0.04;
    const rad = 52 + (i % 5) * 6.5;
    const tx = Math.cos(a) * rad;
    const tz = -15 + Math.sin(a) * rad;
    const sc = 0.85 + (i % 4) * 0.16;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
    dummy.scale.set(sc, sc * 1.12, sc);
    dummy.updateMatrix();
    fTrunkInst.setMatrixAt(i, dummy.matrix);
    fCanopyInst.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.54, 0.16, 0.44 + ((i * 7) % 11) * 0.025);
    fCanopyInst.setColorAt(i, color);
  }
  fTrunkInst.instanceMatrix.needsUpdate = true;
  fCanopyInst.instanceMatrix.needsUpdate = true;
  if (fCanopyInst.instanceColor) fCanopyInst.instanceColor.needsUpdate = true;
  fTrunkInst.computeBoundingSphere();
  fCanopyInst.computeBoundingSphere();
  forestGroup.add(fTrunkInst, fCanopyInst);

  // 52 Dense Choppable Snowy Spruce/Pine Trees across the Winter Forest
  const forestChoppableTrees: ActiveChoppableTree[] = [];
  const forestPineCoords: [number, number][] = [];
  for (let gx = -40; gx <= 40; gx += 10) {
    for (let gz = -44; gz <= 2; gz += 9) {
      const ox = gx + (((gx * 13 + gz * 7) % 5) - 2) * 1.1;
      const oz = gz + (((gx * 5 + gz * 17) % 5) - 2) * 1.0;
      if (Math.abs(ox) < 5.4 && oz > -12) continue; // keep road & camp clear
      if (Math.hypot(ox + 24, oz + 24) < 7.2) continue; // keep cabin clear
      forestPineCoords.push([ox, oz]);
    }
  }
  forestPineCoords.forEach(([fx, fz], idx) => {
    const scale = 0.96 + (idx % 4) * 0.09;
    const visual = createChoppableTreeModel(scale);
    visual.group.position.set(fx, 0, fz);
    visual.group.rotation.y = (idx * 1.61) % (Math.PI * 2);
    visual.foliageMats.forEach((m) => m.color.setHex(0x244232));
    visual.snowCaps.forEach((cap) => {
      cap.visible = true;
    });
    forestGroup.add(visual.group);
    forestColliders.push({
      minX: fx - 0.36,
      maxX: fx + 0.36,
      minZ: fz - 0.36,
      maxZ: fz + 0.36,
      maxY: 3.0,
    });
    forestChoppableTrees.push({
      id: `forest_tree_${idx}`,
      x: fx,
      z: fz,
      scale,
      chopsRemaining: 3,
      maxChops: 3,
      felled: false,
      fallProgress: 0,
      fallAngle: ((idx % 2 === 0 ? 1 : -1) * Math.PI) / 2.05,
      hitWobble: 0,
      respawnTimer: 0,
      group: visual.group,
      fallPivot: visual.fallPivot,
      foliageMats: visual.foliageMats,
      snowCaps: visual.snowCaps,
    });
  });

  return {
    cutsceneGroup,
    bunkerGroup,
    zoneGroup,
    heli,
    cutsceneEnemies,
    cutsceneMissile,
    cutsceneExplosionLight,
    bunkerLampPivot,
    sidorovichPos: new THREE.Vector3(0, 0, -1.6),
    bunkerExitPos: new THREE.Vector3(0, 0, 4.35),
    bunkerBedPos: new THREE.Vector3(-2.7, 0, 1.2),
    bunkerPaintingPos: new THREE.Vector3(-3.9, 0, -0.95),
    bunkerLockerPos: new THREE.Vector3(3.45, 0, 1.9),
    bunkerLockerDoorPivot: locker.doorPivot,
    bunkerLockerPadlock: locker.padlock,
    bunkerLockerExoPreview: locker.exoPreview,
    bunkerLockerOpened: false,
    bunkerFireplace,
    bunkerFireplacePos: new THREE.Vector3(-2.75, 0, 3.65),
    bunkerFireplaceCollider,
    bunkerAxeGroup,
    bunkerAxePos: new THREE.Vector3(-2.32, 0, 4.18),
    bunkerColliders,
    zoneGroundMat,
    hillMat,
    bunkerMoundMat,
    treeCanopyInst: canopyInst,
    treeCount,
    choppableTrees,
    seasonalParticles,
    zoneReturnBunkerPos: new THREE.Vector3(0, 0, 5.1),
    zoneCampSleepPos: new THREE.Vector3(CAMPFIRE_POS.x - 2.6, 0, CAMPFIRE_POS.z + 1.0),
    zoneForestCar,
    zoneForestCarPos,
    zoneForestCarCollider,
    zoneForestSign: zoneForestSignBuilt.group,
    zoneForestSignCollider: zoneForestSignBuilt.collider,
    zoneColliders,
    forestGroup,
    forestReturnCar,
    forestReturnCarPos,
    forestFireLight,
    forestFireFlames,
    forestColliders,
    forestChoppableTrees,
    intactHouseBounds,
    secretPaintingStash,
    anomalies,
    artifacts,
    stashes,
    radiationZones,
    campfire,
    stalkers,
    mutants,
    mutantsRoot,
    factionUnits,
    factionUnitsRoot,
  };
}

const BUNKER_INTERIOR_OFFSETS: [number, number][] = [
  [0.3, -0.1],
  [1.3, -1.0],
  [1.3, 1.0],
  [-0.6, 0.2],
  [0.3, 1.7],
  [1.5, 2.0],
  [1.5, -2.0],
  [-0.3, -1.0],
  [0.4, -1.1],
  [0.2, 0.9],
];

function buildBaseShelterPaths(
  kind: FactionUnitKind | 'monolith',
  homeX: number,
  homeZ: number,
  unitIdx: number
): { shelterWaypoints: WaypointXZ[]; returnWaypoints: WaypointXZ[] } {
  const base = FACTION_BASES[kind];
  const half = base.half;
  const [ox, oz] = BUNKER_INTERIOR_OFFSETS[unitIdx % BUNKER_INTERIOR_OFFSETS.length];

  if (kind === 'monolith') {
    const bx = -14.0;
    const bz = 5.5;
    const lx = homeX - base.x;
    const lz = homeZ - base.z;
    const doorOutside = { x: base.x + bx + 4.8, z: base.z + bz };
    const doorInside = { x: base.x + bx + 2.1, z: base.z + bz };
    const spot = { x: base.x + bx + ox, z: base.z + bz + oz };
    const bunkerTurn = { x: base.x + bx + 4.8, z: base.z + 8.5 };
    const courtyardHub = { x: base.x, z: base.z + 8.5 };

    const go: WaypointXZ[] = [];
    if (lz < -4.0) {
      // Units inside Sarcophagus Hall exit past the altar & Reactor doorway cleanly
      if (lz < -11.5) {
        go.push({ x: base.x - 1.9, z: base.z - 9.5 });
      }
      go.push({ x: base.x, z: base.z - 4.0 });
      go.push(courtyardHub, bunkerTurn);
    } else if (!(lx < -7.5 && Math.abs(lz - bz) < 3.0)) {
      go.push(courtyardHub, bunkerTurn);
    }
    go.push(doorOutside, doorInside, spot);

    const ret = go.slice(0, -1).reverse();
    ret.push({ x: homeX, z: homeZ });
    return { shelterWaypoints: go, returnWaypoints: ret };
  }

  // Duty, Freedom, Bandit, Mercenary compounds
  const bx = -half + 7.2;
  const bz = 2.5;
  const lx = homeX - base.x;
  const lz = homeZ - base.z;
  const doorOutside = { x: base.x + bx + 4.8, z: base.z + bz };
  const doorInside = { x: base.x + bx + 2.1, z: base.z + bz };
  const spot = { x: base.x + bx + ox, z: base.z + bz + oz };
  const courtyardCenter = { x: base.x, z: base.z + bz };

  const go: WaypointXZ[] = [];
  const isOutsideCompound = Math.abs(lx) > half + 1.0 || lz > half + 1.0;
  if (isOutsideCompound) {
    // Road patrols head down road to South Gate then into courtyard
    go.push(
      { x: base.x, z: base.z + half + 5.0 },
      { x: base.x, z: base.z + half - 2.0 },
      courtyardCenter
    );
  } else if (!(lx < bx + 7.0 && Math.abs(lz - bz) < 3.0)) {
    go.push(courtyardCenter);
  }
  go.push(doorOutside, doorInside, spot);

  const ret = go.slice(0, -1).reverse();
  ret.push({ x: homeX, z: homeZ });
  return { shelterWaypoints: go, returnWaypoints: ret };
}

export function spawnInitialMutants(mutantsRoot: THREE.Group): ActiveMutant[] {
  const mx = FACTION_BASES.monolith.x;
  const mz = FACTION_BASES.monolith.z;
  const specs: [string, MutantType, number, number, boolean?, number?, boolean?][] = [
    // Blind dogs outside the Rookie Village perimeter
    ['mut_dog_1', 'blind_dog', -22, -50],
    ['mut_dog_2', 'blind_dog', -32, -58],
    ['mut_dog_3', 'blind_dog', 32, -48],
    ['mut_dog_4', 'blind_dog', 46, -68],
    ['mut_dog_5', 'blind_dog', -18, -80],
    ['mut_dog_6', 'blind_dog', 24, -148],
    // Snorks near abandoned houses & old checkpoint
    ['mut_snork_1', 'snork', -28, -68],
    ['mut_snork_2', 'snork', -48, -138],
    ['mut_snork_3', 'snork', -58, -148],
    ['mut_snork_4', 'snork', 58, -28],
    ['mut_snork_5', 'snork', 44, -104],
    // Bloodsuckers at northern farmstead & deep Zone ruins
    ['mut_bs_1', 'bloodsucker', 38, -190],
    ['mut_bs_2', 'bloodsucker', 48, -202],
    ['mut_bs_3', 'bloodsucker', -22, -162],
    ['mut_bs_4', 'bloodsucker', -32, -218],
    // ЧАЭС Heavy Monolith Garrison (Regular Monolith + Heavy Monolith Exoskeleton Troopers)
    ['mut_mono_1', 'monolith', mx - 3.0, mz + 21.0, false],
    ['mut_mono_2', 'monolith', mx + 3.0, mz + 21.0, false],
    ['mut_mono_3', 'monolith', mx - 1.5, mz + 10.0, false],
    ['mut_mono_4', 'monolith', mx + 9.0, mz + 10.0, false],
    ['mut_mono_5', 'monolith', mx - 8.5, mz + 5.5, false],
    ['mut_mono_6', 'monolith', mx + 2.5, mz - 1.5, false],
    // Monolith Exoskeleton Heavy Assault Units
    ['mut_mono_exo_1', 'monolith', mx, mz + 16.5, true],
    ['mut_mono_exo_2', 'monolith', mx - 4.0, mz - 2.5, true],
    ['mut_mono_exo_3', 'monolith', mx + 3.5, mz - 8.0, true],
    ['mut_mono_exo_4', 'monolith', mx - 2.0, mz - 14.5, true],
    // 3 Monolith Exoskeleton Snipers with Gauss Rifles on ChNPP Sarcophagus Roof
    ['mut_mono_gauss_1', 'monolith', mx - 9.8, mz - 5.4, true, 8.1, true],
    ['mut_mono_gauss_2', 'monolith', mx + 9.8, mz - 5.4, true, 8.1, true],
    ['mut_mono_gauss_3', 'monolith', mx, mz - 9.0, true, 10.5, true],
  ];

  let monolithIdx = 0;

  return specs.map(([id, type, x, z, isExo = false, homeY = 0, hasGauss = false]) => {
    const { group, limbs } = createMutantModel(type, isExo, hasGauss);
    group.position.set(x, homeY, z);
    mutantsRoot.add(group);

    const stats: Record<
      MutantType,
      { hp: number; speed: number; damage: number; range: number; aggro: number }
    > = {
      blind_dog: { hp: 65, speed: 6.2, damage: 12, range: 1.9, aggro: 24 },
      snork: { hp: 115, speed: 5.5, damage: 20, range: 2.1, aggro: 28 },
      bloodsucker: { hp: 210, speed: 6.6, damage: 28, range: 2.3, aggro: 32 },
      monolith: hasGauss
        ? { hp: 420, speed: 2.2, damage: 38, range: 92, aggro: 102 }
        : isExo
        ? { hp: 360, speed: 3.3, damage: 29, range: 38, aggro: 48 }
        : { hp: 225, speed: 3.7, damage: 22, range: 34, aggro: 44 },
    };
    const s = stats[type];

    const hitMeshes: THREE.Object3D[] = [];
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.mutantId = id;
        hitMeshes.push(child);
      }
    });

    const lootByType = (
      mutType: MutantType,
      mutId: string,
      exo: boolean,
      gauss: boolean
    ): InventoryEntry[] => {
      if (mutType === 'monolith') {
        if (gauss) {
          return [
            { itemId: 'gauss_rifle', quantity: 1 },
            { itemId: 'ammo_gauss', quantity: 2 },
            { itemId: 'medkit_sci', quantity: 2 },
            { itemId: 'grenade_f1', quantity: 2 },
          ];
        }
        if (exo) {
          return [
            { itemId: mutId === 'mut_mono_exo_4' ? 'svd_sniper' : 'vss_vintorez', quantity: 1 },
            { itemId: mutId === 'mut_mono_exo_4' ? 'ammo_762' : 'ammo_9x39', quantity: 3 },
            { itemId: 'medkit_sci', quantity: 2 },
            { itemId: 'grenade_f1', quantity: 2 },
            { itemId: 'food_energy', quantity: 1 },
          ];
        }
        return mutId === 'mut_mono_6'
          ? [
              { itemId: 'vss_vintorez', quantity: 1 },
              { itemId: 'ammo_9x39', quantity: 2 },
              { itemId: 'medkit_sci', quantity: 1 },
              { itemId: 'food_tushonka', quantity: 1 },
              { itemId: 'grenade_f1', quantity: 1 },
            ]
          : [
              { itemId: 'ak_74m', quantity: 1 },
              { itemId: 'ammo_545', quantity: 2 },
              { itemId: 'medkit_army', quantity: 1 },
              { itemId: 'food_energy', quantity: 1 },
              { itemId: 'grenade_rgd5', quantity: 1 },
            ];
      }
      if (mutType === 'bloodsucker') {
        return [
          { itemId: 'art_stone_flower', quantity: 1 },
          { itemId: 'medkit_army', quantity: 1 },
          { itemId: 'bandage', quantity: 2 },
        ];
      }
      if (mutType === 'snork') {
        return [
          { itemId: 'food_tushonka', quantity: 1 },
          { itemId: 'ammo_545', quantity: 1 },
          { itemId: 'bandage', quantity: 2 },
        ];
      }
      return [
        { itemId: 'food_sausage', quantity: 1 },
        { itemId: 'bandage', quantity: 1 },
      ];
    };

    const isRoofSniper = homeY > 0.5;
    const paths =
      type === 'monolith' && !isRoofSniper
        ? buildBaseShelterPaths('monolith', x, z, monolithIdx++)
        : { shelterWaypoints: [], returnWaypoints: [] };

    return {
      id,
      type,
      isExoskeleton: isExo,
      hasGauss,
      isRoofSniper,
      hp: s.hp,
      maxHp: s.hp,
      speed: s.speed,
      damage: s.damage,
      attackRange: s.range,
      aggroRange: s.aggro,
      homeX: x,
      homeY,
      homeZ: z,
      patrolAngle: Math.random() * Math.PI * 2,
      attackCooldown: 0,
      dead: false,
      deathTimer: 0,
      shelterState: 'at_post',
      shelterWaypoints: paths.shelterWaypoints,
      returnWaypoints: paths.returnWaypoints,
      shelterStep: 0,
      shelterExitDelay: 0,
      group,
      limbs,
      hitMeshes,
      loot: lootByType(type, id, isExo, hasGauss),
    };
  });
}

export function spawnInitialFactionUnits(factionRoot: THREE.Group): ActiveFactionUnit[] {
  const duty = FACTION_BASES.duty;
  const freedom = FACTION_BASES.freedom;
  const bandit = FACTION_BASES.bandit;
  const merc = FACTION_BASES.merc;

  const specs: {
    id: string;
    name: string;
    role: string;
    faction: FactionUnitKind;
    isCommander: boolean;
    isExoskeleton?: boolean;
    x: number;
    z: number;
  }[] = [
    // === ДОЛГ (DUTY BASE — regular & exoskeleton troopers) ===
    {
      id: 'unit_duty_leader',
      name: 'Капитан Петренко',
      role: 'Командир базы «Долга»',
      faction: 'duty',
      isCommander: true,
      x: duty.x,
      z: duty.z - 5.2,
    },
    {
      id: 'unit_duty_1',
      name: 'Сержант Барин',
      role: 'Часовой «Долга»',
      faction: 'duty',
      isCommander: false,
      x: duty.x + 2.5,
      z: duty.z + 13.5,
    },
    {
      id: 'unit_duty_2',
      name: 'Рядовой Громов',
      role: 'Часовой бункера «Долга»',
      faction: 'duty',
      isCommander: false,
      x: duty.x - 4.2,
      z: duty.z + 2.5,
    },
    {
      id: 'unit_duty_exo_1',
      name: 'Штурмовик «Долга» в экзоскелете',
      role: 'Тяжёлый боец «Долга»',
      faction: 'duty',
      isCommander: false,
      isExoskeleton: true,
      x: duty.x - 2.4,
      z: duty.z + 13.5,
    },
    {
      id: 'unit_duty_exo_2',
      name: 'Ветеран «Долга» в экзоскелете',
      role: 'Тяжёлая охрана штаба',
      faction: 'duty',
      isCommander: false,
      isExoskeleton: true,
      x: duty.x + 4.5,
      z: duty.z - 2.0,
    },
    {
      id: 'unit_duty_4',
      name: 'Патрульный «Долга»',
      role: 'Патрульный дороги «Долга»',
      faction: 'duty',
      isCommander: false,
      x: 56,
      z: -128,
    },

    // === СВОБОДА (FREEDOM BASE — regular & exoskeleton troopers) ===
    {
      id: 'unit_freedom_leader',
      name: 'Макс («Свобода»)',
      role: 'Командир базы «Свободы»',
      faction: 'freedom',
      isCommander: true,
      x: freedom.x,
      z: freedom.z - 5.2,
    },
    {
      id: 'unit_freedom_1',
      name: 'Костя Кэп',
      role: 'Боец «Свободы» у бункера',
      faction: 'freedom',
      isCommander: false,
      x: freedom.x - 4.2,
      z: freedom.z + 2.5,
    },
    {
      id: 'unit_freedom_2',
      name: 'Дэн «Ветер»',
      role: 'Часовой «Свободы»',
      faction: 'freedom',
      isCommander: false,
      x: freedom.x + 2.5,
      z: freedom.z + 13.5,
    },
    {
      id: 'unit_freedom_exo_1',
      name: 'Боец «Свободы» в экзоскелете',
      role: 'Тяжёлый штурмовик «Свободы»',
      faction: 'freedom',
      isCommander: false,
      isExoskeleton: true,
      x: freedom.x - 2.4,
      z: freedom.z + 13.5,
    },
    {
      id: 'unit_freedom_exo_2',
      name: 'Снайпер «Свободы» в экзоскелете',
      role: 'Тяжёлая охрана штаба',
      faction: 'freedom',
      isCommander: false,
      isExoskeleton: true,
      x: freedom.x + 4.5,
      z: freedom.z - 2.0,
    },
    {
      id: 'unit_freedom_4',
      name: 'Штурмовик «Свободы»',
      role: 'Патрульный западной дороги',
      faction: 'freedom',
      isCommander: false,
      x: -48,
      z: -86,
    },

    // === БАНДИТЫ (BANDIT BASE — beige coat, black mask & hood) ===
    {
      id: 'unit_bandit_1',
      name: 'Борзый',
      role: 'Пахан базы бандитов',
      faction: 'bandit',
      isCommander: false,
      x: bandit.x,
      z: bandit.z - 5.2,
    },
    {
      id: 'unit_bandit_2',
      name: 'Фраер',
      role: 'Бандит у бункера',
      faction: 'bandit',
      isCommander: false,
      x: bandit.x - 4.2,
      z: bandit.z + 2.5,
    },
    {
      id: 'unit_bandit_3',
      name: 'Жмурик',
      role: 'Бандит',
      faction: 'bandit',
      isCommander: false,
      x: bandit.x + 4.2,
      z: bandit.z - 1.5,
    },
    {
      id: 'unit_bandit_4',
      name: 'Шнырь',
      role: 'Сторож ворот',
      faction: 'bandit',
      isCommander: false,
      x: bandit.x - 2.2,
      z: bandit.z + 13.5,
    },
    {
      id: 'unit_bandit_5',
      name: 'Хмырь',
      role: 'Бандит у ворот',
      faction: 'bandit',
      isCommander: false,
      x: bandit.x + 2.2,
      z: bandit.z + 13.5,
    },
    {
      id: 'unit_bandit_6',
      name: 'Кабанчик',
      role: 'Бандит-мародёр на тракте',
      faction: 'bandit',
      isCommander: false,
      x: 42,
      z: -50,
    },

    // === НАЁМНИКИ (MERCENARY BASE — regular & exoskeleton troopers) ===
    {
      id: 'unit_merc_1',
      name: 'Наёмник «Волкодав»',
      role: 'Командир базы наёмников',
      faction: 'merc',
      isCommander: true,
      x: merc.x,
      z: merc.z - 5.2,
    },
    {
      id: 'unit_merc_2',
      name: 'Наёмник «Кобра»',
      role: 'Часовой бункера наёмников',
      faction: 'merc',
      isCommander: false,
      x: merc.x - 4.4,
      z: merc.z + 2.5,
    },
    {
      id: 'unit_merc_3',
      name: 'Наёмник «Призрак»',
      role: 'Боец «Синдиката»',
      faction: 'merc',
      isCommander: false,
      x: merc.x + 2.6,
      z: merc.z + 14.5,
    },
    {
      id: 'unit_merc_exo_1',
      name: 'Наёмник в экзоскелете («Титан»)',
      role: 'Тяжёлый штурмовик «Синдиката»',
      faction: 'merc',
      isCommander: false,
      isExoskeleton: true,
      x: merc.x - 2.6,
      z: merc.z + 14.5,
    },
    {
      id: 'unit_merc_exo_2',
      name: 'Наёмник в экзоскелете («Ара»)',
      role: 'Тяжёлая охрана штаба',
      faction: 'merc',
      isCommander: false,
      isExoskeleton: true,
      x: merc.x + 4.8,
      z: merc.z - 1.5,
    },
    {
      id: 'unit_merc_5',
      name: 'Наёмник «Джокер»',
      role: 'Диверсант «Синдиката»',
      faction: 'merc',
      isCommander: false,
      x: -46,
      z: -180,
    },
  ];

  const statsByFaction: Record<
    FactionUnitKind,
    { hp: number; speed: number; damage: number; attackRange: number; aggroRange: number }
  > = {
    duty: { hp: 160, speed: 3.8, damage: 15, attackRange: 28, aggroRange: 34 },
    freedom: { hp: 145, speed: 4.1, damage: 14, attackRange: 28, aggroRange: 34 },
    bandit: { hp: 95, speed: 4.0, damage: 11, attackRange: 24, aggroRange: 32 },
    merc: { hp: 155, speed: 4.2, damage: 17, attackRange: 30, aggroRange: 38 },
  };

  const lootByFaction = (
    faction: FactionUnitKind,
    isCommander: boolean,
    isExo: boolean
  ): InventoryEntry[] => {
    if (faction === 'duty') {
      return [
        { itemId: isExo ? 'vss_vintorez' : 'ak_74m', quantity: 1 },
        { itemId: isExo ? 'ammo_9x39' : 'ammo_545', quantity: isExo ? 3 : 2 },
        { itemId: isExo ? 'medkit_sci' : 'medkit_army', quantity: isCommander || isExo ? 2 : 1 },
        { itemId: 'food_tushonka', quantity: 1 },
        { itemId: isExo ? 'grenade_f1' : 'grenade_rgd5', quantity: isExo ? 2 : 1 },
      ];
    }
    if (faction === 'freedom') {
      return [
        { itemId: isCommander || isExo ? 'vss_vintorez' : 'aks_74u', quantity: 1 },
        { itemId: isCommander || isExo ? 'ammo_9x39' : 'ammo_545', quantity: isExo ? 3 : 2 },
        { itemId: isExo ? 'medkit_sci' : 'medkit_army', quantity: isExo ? 2 : 1 },
        { itemId: 'food_energy', quantity: 1 },
        { itemId: 'grenade_f1', quantity: isExo ? 2 : 1 },
      ];
    }
    if (faction === 'merc') {
      return [
        { itemId: isCommander || isExo ? 'vss_vintorez' : 'ak_74m', quantity: 1 },
        { itemId: isCommander || isExo ? 'ammo_9x39' : 'ammo_545', quantity: isExo ? 3 : 2 },
        { itemId: 'medkit_sci', quantity: isExo ? 2 : 1 },
        { itemId: 'food_tushonka', quantity: 1 },
        { itemId: 'grenade_f1', quantity: isExo ? 2 : 1 },
      ];
    }
    // Bandit
    return [
      { itemId: Math.random() < 0.5 ? 'toz_34' : 'aks_74u', quantity: 1 },
      { itemId: 'ammo_545', quantity: 1 },
      { itemId: 'food_vodka', quantity: 1 },
      { itemId: 'food_sausage', quantity: 1 },
      { itemId: 'bandage', quantity: 2 },
    ];
  };

  const countByFaction: Record<FactionUnitKind, number> = {
    duty: 0,
    freedom: 0,
    bandit: 0,
    merc: 0,
  };

  return specs.map((spec) => {
    const isExo = Boolean(spec.isExoskeleton);
    const { group, limbs } = createFactionFighterModel(spec.faction, spec.isCommander, isExo);
    group.position.set(spec.x, 0, spec.z);
    factionRoot.add(group);

    const hitMeshes: THREE.Object3D[] = [];
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.factionUnitId = spec.id;
        hitMeshes.push(child);
      }
    });

    const base = statsByFaction[spec.faction];
    const hp = isExo ? Math.round(base.hp * 1.75) : base.hp;
    const damage = isExo ? base.damage + 6 : base.damage;
    const speed = isExo ? base.speed * 0.88 : base.speed;

    const unitIdx = countByFaction[spec.faction]++;
    const paths = buildBaseShelterPaths(spec.faction, spec.x, spec.z, unitIdx);

    return {
      id: spec.id,
      name: spec.name,
      role: spec.role,
      faction: spec.faction,
      isCommander: spec.isCommander,
      isExoskeleton: isExo,
      hp,
      maxHp: hp,
      speed,
      damage,
      attackRange: isExo ? base.attackRange + 4 : base.attackRange,
      aggroRange: isExo ? base.aggroRange + 4 : base.aggroRange,
      homeX: spec.x,
      homeZ: spec.z,
      patrolAngle: Math.random() * Math.PI * 2,
      attackCooldown: 0.4 + Math.random(),
      dead: false,
      deathTimer: 0,
      shelterState: 'at_post',
      shelterWaypoints: paths.shelterWaypoints,
      returnWaypoints: paths.returnWaypoints,
      shelterStep: 0,
      shelterExitDelay: 0,
      group,
      limbs,
      hitMeshes,
      loot: lootByFaction(spec.faction, spec.isCommander, isExo),
    };
  });
}
