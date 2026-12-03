import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ITEM_CATALOG } from '../data/catalog';
import {
  CAMPFIRE_GUITAR_LINES,
  CAMPFIRE_JOKES,
  CAMPFIRE_PROP_LINES,
  FACTION_LEADERS,
} from '../data/stalkers';
import { ZONE_BOUNDS } from '../data/worldLayout';
import { soundEngine } from '../engine/audio';
import { AABB, createWeaponViewModel } from '../engine/models';
import { formatKeyCode } from '../engine/saveSystem';
import { createProceduralTextures } from '../engine/textures';
import { buildGameWorlds, spawnInitialFactionUnits, spawnInitialMutants, WorldHandles } from '../engine/world';
import {
  ControlMode,
  CorpseLootData,
  EngineSaveState,
  FactionUnitKind,
  GameLanguage,
  GamePhase,
  GameSeason,
  GraphicsQuality,
  HudSnapshot,
  InventoryEntry,
  KeyBindings,
  LocationId,
  MutantType,
  PlayerFaction,
  StalkerPropKind,
  StashDef,
  TimeOfDay,
  WinterQuestStatus,
} from '../types/game';

export interface GameActionsRef {
  startCutscene: () => void;
  skipToBunker: (newGame?: boolean) => void;
  exitToMainMenu: () => void;
  respawnInBunker: () => void;
  requestPointerLock: () => void;
  exitPointerLock: () => void;
  useMedkit: (specificId?: string) => void;
  useBandage: () => void;
  equipWeapon: (itemId: string) => void;
  setSuit: (suitId: string) => void;
  syncInventory: (inv: InventoryEntry[], rubles: number) => void;
  // Touch / Mobile controls
  setVirtualMove: (x: number, y: number, sprint: boolean) => void;
  toggleVirtualSprint: () => void;
  addVirtualLook: (dx: number, dy: number) => void;
  setVirtualFire: (firing: boolean) => void;
  toggleVirtualAim: () => void;
  triggerVirtualJump: () => void;
  triggerVirtualReload: () => void;
  triggerVirtualGrenade: () => void;
  triggerVirtualBolt: () => void;
  triggerVirtualFlashlight: () => void;
  triggerVirtualInteract: () => void;
  switchVirtualWeapon: () => void;
  // Save / Load / Graphics / Season
  getEngineSaveState: () => EngineSaveState;
  loadEngineSaveState: (saved: EngineSaveState, savedStashes: StashDef[]) => void;
  applyGraphicsQuality: (quality: GraphicsQuality) => void;
  applySeason: (season: GameSeason, hasAxe: boolean) => void;
  showToastMessage: (msg: string) => void;
  triggerStalkerProp: (npcId: string, prop: StalkerPropKind) => void;
  takeCorpseLoot: (corpseId: string, itemId?: string) => void;
}

interface GameCanvasProps {
  stashes: StashDef[];
  inventory: InventoryEntry[];
  rubles: number;
  equippedWeapons: { pistol: string; primary: string; axe?: string };
  equippedSuitId: string;
  playerFaction: PlayerFaction;
  hostileFactions: { duty: boolean; freedom: boolean };
  season: GameSeason;
  winterQuestStatus: WinterQuestStatus;
  fireplaceLogs: number;
  traderDiscount: number;
  controlMode: ControlMode;
  graphicsQuality: GraphicsQuality;
  language: GameLanguage;
  keyBindings: KeyBindings;
  mouseSensitivity: number;
  modalOpen: boolean;
  actionsRef: React.MutableRefObject<GameActionsRef | null>;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenTrader: () => void;
  onOpenPda: () => void;
  onOpenStalkerDialogue: (npcId: string) => void;
  onOpenFactionLeader: (leaderUnitId: string) => void;
  onOpenCorpseLoot: (corpse: CorpseLootData) => void;
  onOpenPainting: (imageUrl: string) => void;
  onLootSecretStash: () => void;
  onUnlockFreedomLocker: () => void;
  onPickupAxe: () => void;
  onChopWood: (logsAdded: number) => void;
  onDepositFireplaceLogs: (triggers100Bonus: boolean) => number;
  onKillEnemy?: (kind: FactionUnitKind | MutantType) => void;
  onFactionHostile?: (faction: 'duty' | 'freedom') => void;
  onLootStash: (stashId: string) => void;
  onCollectArtifact: (itemId: string) => void;
  onAutoSave?: () => void;
  onQuickSave?: () => void;
  onQuickLoad?: () => void;
  onStateSync: (patch: {
    inventory?: InventoryEntry[];
    rubles?: number;
    hp?: number;
    phase?: GamePhase;
    location?: LocationId;
  }) => void;
}

// Pre-allocated math helpers (zero GC in loop)
const _vec3 = new THREE.Vector3();
const _vec3b = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2(0, 0);
const _seasonColor = new THREE.Color();

interface ActiveProjectile {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  isGrenade: boolean;
  isBolt: boolean;
  damage: number;
  radius: number;
  fromEnemy?: boolean;
}

interface ExplosionFlash {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

function resolveAABBCollision(pos: THREE.Vector3, radius: number, colliders: AABB[]) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      } else {
        // Inside box: push out shortest axis
        const dLeft = Math.abs(pos.x - c.minX);
        const dRight = Math.abs(c.maxX - pos.x);
        const dTop = Math.abs(pos.z - c.minZ);
        const dBot = Math.abs(c.maxZ - pos.z);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dLeft) pos.x = c.minX - radius;
        else if (m === dRight) pos.x = c.maxX + radius;
        else if (m === dTop) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
}

function isTallCollider(c: AABB): boolean {
  return c.maxY === undefined || c.maxY >= 1.45;
}

function hasLineOfSight(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  colliders: AABB[],
  y1 = 1.4,
  y2 = 1.4
): boolean {
  const dx = x2 - x1;
  const dz = z2 - z1;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (!isTallCollider(c)) continue;
    let tmin = 0.02;
    let tmax = 0.98;
    if (Math.abs(dx) < 1e-6) {
      if (x1 < c.minX || x1 > c.maxX) continue;
    } else {
      const inv = 1 / dx;
      let t1 = (c.minX - x1) * inv;
      let t2 = (c.maxX - x1) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (Math.abs(dz) < 1e-6) {
      if (z1 < c.minZ || z1 > c.maxZ) continue;
    } else {
      const inv = 1 / dz;
      let t1 = (c.minZ - z1) * inv;
      let t2 = (c.maxZ - z1) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (c.maxY !== undefined) {
      const rayYAtEntry = y1 + (y2 - y1) * tmin;
      const rayYAtExit = y1 + (y2 - y1) * tmax;
      if (Math.min(rayYAtEntry, rayYAtExit) > c.maxY + 0.12) {
        continue;
      }
    }
    return false;
  }
  return true;
}

function raycastTallColliders(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  maxDist: number,
  colliders: AABB[]
): number {
  let minHit = Infinity;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (!isTallCollider(c)) continue;
    const maxY = c.maxY ?? 3.4;
    let tmin = 0.05;
    let tmax = maxDist;

    if (Math.abs(dir.x) < 1e-6) {
      if (origin.x < c.minX || origin.x > c.maxX) continue;
    } else {
      const inv = 1 / dir.x;
      let t1 = (c.minX - origin.x) * inv;
      let t2 = (c.maxX - origin.x) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }

    if (Math.abs(dir.y) < 1e-6) {
      if (origin.y < 0 || origin.y > maxY) continue;
    } else {
      const inv = 1 / dir.y;
      let t1 = (0 - origin.y) * inv;
      let t2 = (maxY - origin.y) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }

    if (Math.abs(dir.z) < 1e-6) {
      if (origin.z < c.minZ || origin.z > c.maxZ) continue;
    } else {
      const inv = 1 / dir.z;
      let t1 = (c.minZ - origin.z) * inv;
      let t2 = (c.maxZ - origin.z) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }

    if (tmin < minHit) minHit = tmin;
  }
  return minHit;
}

function moveEntityWithCollision(
  pos: THREE.Vector3,
  dx: number,
  dz: number,
  radius: number,
  colliders: AABB[]
) {
  const startX = pos.x;
  const startZ = pos.z;
  pos.x += dx;
  resolveAABBCollision(pos, radius, colliders);
  pos.z += dz;
  resolveAABBCollision(pos, radius, colliders);

  const desiredLen = Math.hypot(dx, dz);
  if (desiredLen > 0.001) {
    const movedLen = Math.hypot(pos.x - startX, pos.z - startZ);
    if (movedLen < desiredLen * 0.35) {
      const px = -dz / desiredLen;
      const pz = dx / desiredLen;
      const candA = new THREE.Vector3(startX + px * desiredLen, pos.y, startZ + pz * desiredLen);
      resolveAABBCollision(candA, radius, colliders);
      const distA = Math.hypot(candA.x - startX, candA.z - startZ);

      const candB = new THREE.Vector3(startX - px * desiredLen, pos.y, startZ - pz * desiredLen);
      resolveAABBCollision(candB, radius, colliders);
      const distB = Math.hypot(candB.x - startX, candB.z - startZ);

      if (distA >= distB && distA > movedLen) {
        pos.x = candA.x;
        pos.z = candA.z;
      } else if (distB > movedLen) {
        pos.x = candB.x;
        pos.z = candB.z;
      }
    }
  }
}

function isPointInsideIntactHouse(
  x: number,
  z: number,
  houses: { x: number; z: number; hw: number; hd: number; rot: number }[]
): boolean {
  for (let i = 0; i < houses.length; i++) {
    const h = houses[i];
    const dx = x - h.x;
    const dz = z - h.z;
    const cos = Math.cos(-h.rot);
    const sin = Math.sin(-h.rot);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lx) < h.hw - 0.35 && Math.abs(lz) < h.hd - 0.35) {
      return true;
    }
  }
  return false;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  stashes,
  inventory,
  rubles,
  equippedWeapons,
  equippedSuitId,
  playerFaction,
  hostileFactions,
  season,
  winterQuestStatus,
  fireplaceLogs,
  traderDiscount,
  controlMode,
  graphicsQuality,
  language,
  keyBindings,
  mouseSensitivity,
  modalOpen,
  actionsRef,
  onHudUpdate,
  onOpenTrader,
  onOpenPda,
  onOpenStalkerDialogue,
  onOpenFactionLeader,
  onOpenCorpseLoot,
  onOpenPainting,
  onLootSecretStash,
  onUnlockFreedomLocker,
  onPickupAxe,
  onChopWood,
  onDepositFireplaceLogs,
  onKillEnemy,
  onFactionHostile,
  onLootStash,
  onCollectArtifact,
  onAutoSave,
  onQuickSave,
  onQuickLoad,
  onStateSync,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Keep latest React props in refs so WebGL effect never tears down
  const propsRef = useRef({
    inventory,
    rubles,
    equippedWeapons,
    equippedSuitId,
    playerFaction,
    hostileFactions,
    season,
    winterQuestStatus,
    fireplaceLogs,
    traderDiscount,
    controlMode,
    graphicsQuality,
    language,
    keyBindings,
    mouseSensitivity,
    modalOpen,
    onHudUpdate,
    onOpenTrader,
    onOpenPda,
    onOpenStalkerDialogue,
    onOpenFactionLeader,
    onOpenCorpseLoot,
    onOpenPainting,
    onLootSecretStash,
    onUnlockFreedomLocker,
    onPickupAxe,
    onChopWood,
    onDepositFireplaceLogs,
    onKillEnemy,
    onFactionHostile,
    onLootStash,
    onCollectArtifact,
    onAutoSave,
    onQuickSave,
    onQuickLoad,
    onStateSync,
  });
  propsRef.current = {
    inventory,
    rubles,
    equippedWeapons,
    equippedSuitId,
    playerFaction,
    hostileFactions,
    season,
    winterQuestStatus,
    fireplaceLogs,
    traderDiscount,
    controlMode,
    graphicsQuality,
    language,
    keyBindings,
    mouseSensitivity,
    modalOpen,
    onHudUpdate,
    onOpenTrader,
    onOpenPda,
    onOpenStalkerDialogue,
    onOpenFactionLeader,
    onOpenCorpseLoot,
    onOpenPainting,
    onLootSecretStash,
    onUnlockFreedomLocker,
    onPickupAxe,
    onChopWood,
    onDepositFireplaceLogs,
    onKillEnemy,
    onFactionHostile,
    onLootStash,
    onCollectArtifact,
    onAutoSave,
    onQuickSave,
    onQuickLoad,
    onStateSync,
  };

  useEffect(() => {
    actionsRef.current?.applyGraphicsQuality(graphicsQuality);
  }, [graphicsQuality, actionsRef]);

  useEffect(() => {
    const hasBunkerAxe = inventory.some((i) => i.itemId === 'axe_tool');
    actionsRef.current?.applySeason(season, hasBunkerAxe);
  }, [season, inventory, actionsRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect Software WebGL cleanly via renderer string
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x282d2b);
    scene.fog = new THREE.FogExp2(0x282d2b, 0.015);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      72,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.08,
      420
    );
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    // Three-point outdoor lighting (warm sun + cool hemisphere)
    const hemiLight = new THREE.HemisphereLight(0x8fa3a8, 0x3b3d2b, 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe5b8, 1.35);
    sunLight.position.set(45, 75, 25);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -95;
      sunLight.shadow.camera.right = 95;
      sunLight.shadow.camera.top = 95;
      sunLight.shadow.camera.bottom = -95;
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 220;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Player tactical flashlight
    const flashlight = new THREE.SpotLight(0xfff4d6, 0, 38, Math.PI / 5.2, 0.45, 1.5);
    flashlight.position.set(0.18, -0.1, -0.2);
    flashlight.target.position.set(0, -0.1, -12);
    camera.add(flashlight);
    camera.add(flashlight.target);

    // Procedural Textures & Worlds
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const world: WorldHandles = buildGameWorlds(scene, textures, stashes, maxAniso);

    // Weapon viewmodel rig attached to camera
    const weaponRig = new THREE.Group();
    camera.add(weaponRig);
    let currentWeaponStyle: string = '';
    let weaponViewModel: { group: THREE.Group; muzzle: THREE.Mesh } | null = null;

    const rebuildWeaponViewModel = (weaponId: string) => {
      const def = ITEM_CATALOG[weaponId];
      const style = def?.weapon?.modelStyle || 'pm';
      if (style === currentWeaponStyle && weaponViewModel) return;
      currentWeaponStyle = style;
      if (weaponViewModel) {
        weaponRig.remove(weaponViewModel.group);
      }
      weaponViewModel = createWeaponViewModel(style);
      weaponViewModel.group.position.set(0.22, -0.2, -0.36);
      weaponRig.add(weaponViewModel.group);
    };

    // Mutable Game State inside engine
    const state = {
      phase: 'title' as GamePhase,
      location: 'bunker' as LocationId,
      hp: 100,
      maxHp: 100,
      stamina: 100,
      radiation: 0,
      bleeding: 0,
      activeSlot: 'pistol' as 'pistol' | 'primary' | 'axe',
      magAmmoMap: {
        pm_pistol: 8,
        toz_34: 2,
        aks_74u: 30,
        ak_74m: 30,
        vss_vintorez: 10,
        svd_sniper: 10,
        gauss_rifle: 10,
      } as Record<string, number>,
      reloading: false,
      reloadTimer: 0,
      fireCooldown: 0,
      axeSwingTimer: 0,
      fireplaceFlareTimer: 0,
      fireplaceHeat: 75,
      fireplaceExtinguished: false,
      fireplace100RewardAvailable: true,
      fireplaceLowWarned: false,
      recoilKick: 0,
      muzzleTimer: 0,
      hitMarkerTimer: 0,
      damageFlash: 0,
      flashlightOn: false,
      aiming: false,
      crouching: false,
      playerPos: new THREE.Vector3(-2.4, 1.65, 1.4),
      velX: 0,
      velZ: 0,
      playerVelY: 0,
      grounded: true,
      yaw: -0.9,
      pitch: 0,
      walkBob: 0,
      footstepTimer: 0,
      geigerTimer: 0,
      anomalyBeepTimer: 0,
      cutsceneTimer: 0,
      cutsceneSubtitle: '',
      cutsceneMonolithKills: 0,
      killsTotal: 0,
      toastMessage: null as string | null,
      toastTimer: 0,
      activeGrenadeId: 'grenade_rgd5',
      pointerLocked: false,
      draggingLook: false,
      lastMouseX: 0,
      lastMouseY: 0,
      firingMouseDown: false,
      interactActionType: null as HudSnapshot['interactActionType'],
      interactTargetId: null as string | null,
      interactPrompt: null as string | null,
      anomalyProximity: 0,
      radiationProximity: 0,
      inForbiddenZone: false,
      wasInForbiddenZone: false,
      nearbyCampfireLine: null as string | null,
      teleportCooldown: 0,
      virtualMoveX: 0,
      virtualMoveY: 0,
      virtualSprint: false,
      isSprinting: false,
      sprintToggled: false,
      timeOfDay: 'day' as TimeOfDay,
      hasVisitedZone: false,
      emissionPhase: 'idle' as 'idle' | 'warning' | 'active',
      emissionCountdown: 85,
      emissionPhaseTimer: 0,
      emissionFlashTimer: 0,
      emissionSurgeTimer: 0,
      emissionSheltered: false,
    };

    const isFactionHostileToPlayer = (faction: FactionUnitKind): boolean => {
      // Freedom is allied with Bandits and Mercenaries
      if (faction === 'bandit' || faction === 'merc') {
        return propsRef.current.playerFaction !== 'freedom';
      }
      if (faction === 'duty') {
        return propsRef.current.playerFaction === 'freedom' || propsRef.current.hostileFactions.duty;
      }
      if (faction === 'freedom') {
        return propsRef.current.playerFaction === 'duty' || propsRef.current.hostileFactions.freedom;
      }
      return false;
    };

    const canTalkToFactionUnit = (faction: FactionUnitKind): boolean => {
      if (isFactionHostileToPlayer(faction)) return false;
      if (propsRef.current.playerFaction === 'freedom') {
        return faction === 'freedom' || faction === 'bandit' || faction === 'merc';
      }
      if (propsRef.current.playerFaction === 'duty') {
        return faction === 'duty';
      }
      return false;
    };

    const applyGraphicsSetting = (q: GraphicsQuality) => {
      if (isSoftwareGl) {
        renderer.setPixelRatio(q === 'low' ? 0.75 : 1);
        renderer.shadowMap.enabled = false;
      } else {
        const dpr = window.devicePixelRatio || 1;
        if (q === 'low') {
          renderer.setPixelRatio(Math.min(dpr, 0.85));
          renderer.shadowMap.enabled = false;
          sunLight.castShadow = false;
          camera.far = 250;
        } else if (q === 'medium') {
          renderer.setPixelRatio(Math.min(dpr, 1.25));
          renderer.shadowMap.enabled = true;
          sunLight.castShadow = true;
          sunLight.shadow.mapSize.set(1024, 1024);
          camera.far = 360;
        } else {
          renderer.setPixelRatio(Math.min(dpr, 2));
          renderer.shadowMap.enabled = true;
          sunLight.castShadow = true;
          sunLight.shadow.mapSize.set(2048, 2048);
          camera.far = 480;
        }
        renderer.shadowMap.needsUpdate = true;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    };

    const keys: Record<string, boolean> = {};
    const projectiles: ActiveProjectile[] = [];
    const explosions: ExplosionFlash[] = [];

    const showToast = (msg: string) => {
      state.toastMessage = msg;
      state.toastTimer = 3.2;
    };

    const spawnTracer = (from: THREE.Vector3, to: THREE.Vector3, colorHex: number) => {
      const dist = from.distanceTo(to);
      const geo = new THREE.CylinderGeometry(0.018, 0.018, Math.min(dist, 95), 4);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 });
      const mesh = new THREE.Mesh(geo, mat);
      const mid = _vec3.copy(from).lerp(to, 0.5);
      mesh.position.copy(mid);
      mesh.lookAt(to);
      scene.add(mesh);
      explosions.push({ mesh, life: 0.07, maxLife: 0.07 });
    };

    const spawnExplosion = (pos: THREE.Vector3, radius: number, damage: number) => {
      soundEngine.playExplosion();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.48, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xff8c2b, transparent: true, opacity: 0.9 })
      );
      sphere.position.copy(pos);
      scene.add(sphere);
      explosions.push({ mesh: sphere, life: 0.45, maxLife: 0.45 });

      // Damage mutants, stalkers and faction units in Zone
      if (state.location === 'zone') {
        world.mutants.forEach((m) => {
          if (m.dead) return;
          const d = m.group.position.distanceTo(pos);
          if (d <= radius) {
            const falloff = 1 - d / (radius + 0.5);
            m.hp -= damage * falloff;
            state.hitMarkerTimer = 0.2;
            if (m.hp <= 0) {
              m.dead = true;
              m.deathTimer = 0;
              state.killsTotal++;
              propsRef.current.onKillEnemy?.(m.type);
            }
          }
        });
        world.stalkers.forEach((st) => {
          if (st.dead || st.shelterState === 'in_bunker') return;
          const d = getStalkerZonePos(st).distanceTo(pos);
          if (d <= radius) {
            const falloff = 1 - d / (radius + 0.5);
            st.hp -= damage * falloff;
            state.hitMarkerTimer = 0.2;
            if (st.hp <= 0) {
              st.dead = true;
              st.activeProp = 'none';
              st.model.props.guitar.visible = false;
              st.model.props.sausage.visible = false;
              st.model.props.bread.visible = false;
              st.model.props.vodka.visible = false;
              if (st.shelterState === 'going_to_bunker' || st.shelterState === 'returning') {
                st.model.group.position.copy(st.walkModel.group.position);
                st.walkModel.group.visible = false;
                st.model.group.visible = true;
                st.shelterState = 'at_post';
              }
              state.killsTotal++;
              showToast(`Погиб сталкер: ${st.def.name}`);
            }
          }
        });
        world.factionUnits.forEach((fu) => {
          if (fu.dead) return;
          const d = fu.group.position.distanceTo(pos);
          if (d <= radius) {
            const falloff = 1 - d / (radius + 0.5);
            fu.hp -= damage * falloff;
            state.hitMarkerTimer = 0.2;
            if (
              (fu.faction === 'duty' || fu.faction === 'freedom') &&
              propsRef.current.playerFaction !== fu.faction
            ) {
              propsRef.current.onFactionHostile?.(fu.faction);
            }
            if (fu.hp <= 0) {
              fu.dead = true;
              fu.deathTimer = 0;
              state.killsTotal++;
              propsRef.current.onKillEnemy?.(fu.faction);
              showToast(`Уничтожен: ${fu.name}`);
            }
          }
        });
      }

      // Damage player if too close
      const pd = state.playerPos.distanceTo(pos);
      if (pd <= radius) {
        const suit = ITEM_CATALOG[propsRef.current.equippedSuitId]?.suit;
        const resist = suit?.armor || 0.1;
        state.hp = Math.max(0, state.hp - damage * (1 - pd / radius) * (1 - resist) * 0.55);
        state.damageFlash = 0.7;
      }
    };

    const applyZoneLighting = () => {
      if (state.location === 'bunker') return;
      const curSeason = state.location === 'forest' ? 'winter' : propsRef.current.season;
      if (state.timeOfDay === 'night') {
        if (curSeason === 'winter') {
          scene.background = new THREE.Color(0x101824);
          scene.fog = new THREE.FogExp2(0x101824, 0.0115);
          sunLight.color.setHex(0xb3cdf2);
          sunLight.intensity = 0.44;
          hemiLight.color.setHex(0x3a4d68);
          hemiLight.groundColor.setHex(0x2d3844);
          hemiLight.intensity = 0.4;
        } else {
          scene.background = new THREE.Color(0x090e16);
          scene.fog = new THREE.FogExp2(0x090e16, 0.0145);
          sunLight.color.setHex(0x8aa8d8);
          sunLight.intensity = 0.28;
          hemiLight.color.setHex(0x28364a);
          hemiLight.groundColor.setHex(0x121512);
          hemiLight.intensity = 0.28;
        }
      } else {
        if (curSeason === 'winter') {
          scene.background = new THREE.Color(0x9eb0bf);
          scene.fog = new THREE.FogExp2(0x9eb0bf, 0.0062);
          sunLight.color.setHex(0xeef6ff);
          sunLight.intensity = 1.48;
          hemiLight.color.setHex(0xc6d9e8);
          hemiLight.groundColor.setHex(0x96a6b2);
          hemiLight.intensity = 0.96;
        } else if (curSeason === 'autumn') {
          scene.background = new THREE.Color(0x6b5d4e);
          scene.fog = new THREE.FogExp2(0x6b5d4e, 0.0072);
          sunLight.color.setHex(0xffd096);
          sunLight.intensity = 1.38;
          hemiLight.color.setHex(0xa89b8d);
          hemiLight.groundColor.setHex(0x4e3c2c);
          hemiLight.intensity = 0.84;
        } else if (curSeason === 'spring') {
          scene.background = new THREE.Color(0x6c8078);
          scene.fog = new THREE.FogExp2(0x6c8078, 0.0062);
          sunLight.color.setHex(0xfff0cc);
          sunLight.intensity = 1.52;
          hemiLight.color.setHex(0xaac6ca);
          hemiLight.groundColor.setHex(0x465638);
          hemiLight.intensity = 0.92;
        } else {
          scene.background = new THREE.Color(0x4b554e);
          scene.fog = new THREE.FogExp2(0x4b554e, 0.0072);
          sunLight.color.setHex(0xffe5b8);
          sunLight.intensity = 1.45;
          hemiLight.color.setHex(0x8fa3a8);
          hemiLight.groundColor.setHex(0x3b3d2b);
          hemiLight.intensity = 0.85;
        }
      }
    };

    const applySeasonalParticleStyle = (effSeason: GameSeason) => {
      const pMat = world.seasonalParticles.material as THREE.PointsMaterial;
      if (state.location === 'bunker' || state.phase.startsWith('cutscene_')) {
        world.seasonalParticles.visible = false;
        return;
      }
      if (state.location === 'forest' || effSeason === 'winter') {
        world.seasonalParticles.visible = true;
        pMat.color.setHex(0xf1f7fc);
        pMat.size = 0.2;
        pMat.opacity = 0.88;
      } else if (effSeason === 'summer') {
        world.seasonalParticles.visible = false;
      } else if (effSeason === 'autumn') {
        world.seasonalParticles.visible = true;
        pMat.color.setHex(0xd97724);
        pMat.size = 0.22;
        pMat.opacity = 0.85;
      } else {
        world.seasonalParticles.visible = true;
        pMat.color.setHex(0xeaf5b5);
        pMat.size = 0.14;
        pMat.opacity = 0.55;
      }
    };

    let lastAppliedSeason: GameSeason | null = null;
    const applySeasonVisuals = (nextSeason: GameSeason, hasAxe: boolean) => {
      world.bunkerFireplace.group.visible = nextSeason === 'winter';
      world.bunkerAxeGroup.visible = nextSeason === 'winter' && !hasAxe;
      world.zoneForestCar.visible = nextSeason === 'winter';
      world.zoneForestSign.visible = nextSeason === 'winter';
      applySeasonalParticleStyle(nextSeason);

      if (lastAppliedSeason === nextSeason) return;
      lastAppliedSeason = nextSeason;

      if (nextSeason === 'spring') {
        world.zoneGroundMat.map = textures.terrainSpring;
        world.hillMat.map = textures.terrainSpring;
        world.hillMat.color.setHex(0x6b8255);
        world.bunkerMoundMat.color.setHex(0xc8cec2);
      } else if (nextSeason === 'autumn') {
        world.zoneGroundMat.map = textures.terrainAutumn;
        world.hillMat.map = textures.terrainAutumn;
        world.hillMat.color.setHex(0x845e3e);
        world.bunkerMoundMat.color.setHex(0xb8a68e);
      } else if (nextSeason === 'winter') {
        world.zoneGroundMat.map = textures.terrainWinter;
        world.hillMat.map = textures.terrainWinter;
        world.hillMat.color.setHex(0xd6e3ed);
        world.bunkerMoundMat.color.setHex(0xd8e2ea);
      } else {
        world.zoneGroundMat.map = textures.terrain;
        world.hillMat.map = textures.terrain;
        world.hillMat.color.setHex(0x3b402c);
        world.bunkerMoundMat.color.setHex(0xffffff);
      }
      world.zoneGroundMat.needsUpdate = true;
      world.hillMat.needsUpdate = true;

      for (let i = 0; i < world.treeCount; i++) {
        const jit = ((i * 17) % 11) / 11;
        if (nextSeason === 'spring') {
          _seasonColor.setHSL(0.28 + jit * 0.05, 0.4, 0.27 + jit * 0.09);
        } else if (nextSeason === 'autumn') {
          _seasonColor.setHSL(0.05 + jit * 0.09, 0.54, 0.25 + jit * 0.13);
        } else if (nextSeason === 'winter') {
          _seasonColor.setHSL(0.55, 0.14, 0.45 + jit * 0.28);
        } else {
          _seasonColor.setHSL(0.24 + (jit - 0.5) * 0.06, 0.22, 0.2 + jit * 0.08);
        }
        world.treeCanopyInst.setColorAt(i, _seasonColor);
      }
      if (world.treeCanopyInst.instanceColor) {
        world.treeCanopyInst.instanceColor.needsUpdate = true;
      }

      const chopFoliageHex =
        nextSeason === 'spring'
          ? 0x3b632d
          : nextSeason === 'autumn'
          ? 0x8f5222
          : nextSeason === 'winter'
          ? 0x2a4233
          : 0x2e4526;
      world.choppableTrees.forEach((ct) => {
        ct.foliageMats.forEach((m) => m.color.setHex(chopFoliageHex));
        ct.snowCaps.forEach((cap) => {
          cap.visible = nextSeason === 'winter';
        });
      });

      if ((state.location === 'zone' || state.location === 'forest') && state.emissionPhase === 'idle') {
        applyZoneLighting();
      }
    };

    const _steerTarget = { x: 0, z: 0 };
    const steerAroundCampfire = (
      curX: number,
      curZ: number,
      targetX: number,
      targetZ: number,
      safeRadius = 2.5
    ) => {
      const campX = world.campfire.pos.x;
      const campZ = world.campfire.pos.z;
      const sx = targetX - curX;
      const sz = targetZ - curZ;
      const segLenSq = sx * sx + sz * sz;
      if (segLenSq > 0.0001) {
        const t = Math.max(0, Math.min(1, ((campX - curX) * sx + (campZ - curZ) * sz) / segLenSq));
        const px = curX + sx * t;
        const pz = curZ + sz * t;
        const dSeg = Math.hypot(px - campX, pz - campZ);
        if (dSeg < safeRadius) {
          const segLen = Math.sqrt(segLenSq);
          const fx = sx / segLen;
          const fz = sz / segLen;
          const nx = -fz;
          const nz = fx;
          const tangentR = safeRadius + 0.35;
          const p1x = campX + nx * tangentR + fx * 0.45;
          const p1z = campZ + nz * tangentR + fz * 0.45;
          const p2x = campX - nx * tangentR + fx * 0.45;
          const p2z = campZ - nz * tangentR + fz * 0.45;
          const c1 = Math.hypot(p1x - curX, p1z - curZ) + Math.hypot(targetX - p1x, targetZ - p1z);
          const c2 = Math.hypot(p2x - curX, p2z - curZ) + Math.hypot(targetX - p2x, targetZ - p2z);
          _steerTarget.x = c1 <= c2 ? p1x : p2x;
          _steerTarget.z = c1 <= c2 ? p1z : p2z;
          return _steerTarget;
        }
      }
      _steerTarget.x = targetX;
      _steerTarget.z = targetZ;
      return _steerTarget;
    };

    const resetStalkersToPost = () => {
      world.campfire.activeLine = null;
      world.stalkers.forEach((st) => {
        st.shelterState = 'at_post';
        st.campAvoidDone = true;
        st.returnStage = 0;
        st.exitDelay = 0;
        st.bunkerModel.group.visible = false;
        st.activeProp = 'none';
        st.model.props.guitar.visible = false;
        st.model.props.sausage.visible = false;
        st.model.props.bread.visible = false;
        st.model.props.vodka.visible = false;
        if (st.dead) {
          st.model.group.visible = true;
          if (st.def.isCampfire) st.walkModel.group.visible = false;
          st.model.group.rotation.x = -Math.PI / 2;
          st.model.group.position.set(st.def.x, 0.2, st.def.z);
        } else {
          st.model.group.visible = true;
          if (st.def.isCampfire) st.walkModel.group.visible = false;
          st.model.group.rotation.set(0, 0, 0);
          st.model.group.position.set(st.def.x, 0, st.def.z);
          if (st.def.isCampfire) {
            st.model.group.lookAt(world.campfire.pos.x, 0, world.campfire.pos.z);
          } else {
            st.model.group.rotation.y = st.baseYaw;
          }
        }
      });
    };

    const resetAllSheltersToPost = () => {
      resetStalkersToPost();
      world.factionUnits.forEach((fu) => {
        if (fu.dead) return;
        fu.shelterState = 'at_post';
        fu.shelterStep = 0;
        fu.shelterExitDelay = 0;
        fu.group.position.set(fu.homeX, 0, fu.homeZ);
      });
      world.mutants.forEach((m) => {
        if (m.dead || m.type !== 'monolith') return;
        m.shelterState = 'at_post';
        m.shelterStep = 0;
        m.shelterExitDelay = 0;
        m.group.position.set(m.homeX, m.homeY || 0, m.homeZ);
      });
    };

    const getStalkerZonePos = (st: WorldHandles['stalkers'][number]) =>
      st.shelterState === 'going_to_bunker' || st.shelterState === 'returning'
        ? st.walkModel.group.position
        : st.model.group.position;

    const restoreAllChoppableTrees = () => {
      [world.choppableTrees, world.forestChoppableTrees].forEach((list) => {
        list.forEach((ct) => {
          ct.felled = false;
          ct.chopsRemaining = ct.maxChops;
          ct.fallProgress = 0;
          ct.hitWobble = 0;
          ct.respawnTimer = 0;
          ct.fallPivot.rotation.set(0, 0, 0);
          ct.fallPivot.visible = true;
        });
      });
    };

    const sleepAction = () => {
      state.timeOfDay = state.timeOfDay === 'day' ? 'night' : 'day';
      state.hp = Math.min(state.maxHp, state.hp + 35);
      state.stamina = 100;
      restoreAllChoppableTrees();
      if (propsRef.current.season === 'winter' && !state.fireplaceExtinguished) {
        state.fireplaceHeat = Math.max(10, state.fireplaceHeat - 8);
      }
      if (state.emissionPhase !== 'idle') {
        state.emissionPhase = 'idle';
        state.emissionPhaseTimer = 0;
        state.emissionCountdown = 95 + Math.random() * 40;
        resetAllSheltersToPost();
      } else {
        state.emissionCountdown = Math.max(45, state.emissionCountdown);
      }
      applyZoneLighting();
      soundEngine.playPdaBeep();
      const curLang = propsRef.current.language;
      showToast(
        curLang === 'en'
          ? state.timeOfDay === 'night'
            ? 'Slept until night (+35 HP · all pine trees regrown!)'
            : 'Slept until morning (+35 HP · all pine trees regrown!)'
          : curLang === 'uk'
          ? state.timeOfDay === 'night'
            ? 'Ви проспали до ночі (+35 HP · усі ялинки й сосни відновилися!)'
            : 'Ви проспали до ранку (+35 HP · усі ялинки й сосни відновилися!)'
          : state.timeOfDay === 'night'
          ? 'Вы проспали до ночи (+35 HP · все ёлки и сосны восстановились!)'
          : 'Вы проспали до рассвета (+35 HP · все ёлки и сосны восстановились!)'
      );
      setTimeout(() => propsRef.current.onAutoSave?.(), 60);
    };

    const switchLocation = (loc: LocationId, skipAutoSave = false) => {
      const prevLoc = state.location;
      const curLang = propsRef.current.language;
      state.location = loc;
      state.teleportCooldown = 1.6;
      if (loc === 'bunker') {
        world.cutsceneGroup.visible = false;
        world.bunkerGroup.visible = true;
        world.zoneGroup.visible = false;
        world.forestGroup.visible = false;
        world.seasonalParticles.visible = false;
        weaponRig.visible = false; // weapon holstered inside Sidorovich's bunker
        scene.background = new THREE.Color(0x0c0d0c);
        scene.fog = new THREE.FogExp2(0x0c0d0c, 0.04);
        sunLight.intensity = 0.15;
        hemiLight.intensity = 0.25;
        state.playerPos.set(0, 1.65, 2.75);
        state.yaw = 0;
        state.pitch = 0;
        if (!skipAutoSave) showToast('Вы спустились в бункер Сидоровича');
      } else if (loc === 'forest') {
        world.cutsceneGroup.visible = false;
        world.bunkerGroup.visible = false;
        world.zoneGroup.visible = false;
        world.forestGroup.visible = true;
        weaponRig.visible = true;
        applySeasonalParticleStyle('winter');
        applyZoneLighting();
        state.playerPos.set(0, 1.65, 7.6);
        state.yaw = 0;
        state.pitch = 0;
        if (!skipAutoSave) {
          showToast(
            curLang === 'en'
              ? 'Arrived at Winter Forest! Chop pines for firewood — car by entrance returns to Cordon.'
              : curLang === 'uk'
              ? 'Ви приїхали в Зимовий ліс! Рубайте ялинки на дрова — авто біля вʼїзду поверне на Кордон.'
              : 'Вы приехали в Зимний лес! Рубите ёлки на дрова — машина у въезда вернёт в Кордон.'
          );
        }
      } else {
        state.hasVisitedZone = true;
        world.cutsceneGroup.visible = false;
        world.bunkerGroup.visible = false;
        world.zoneGroup.visible = true;
        world.forestGroup.visible = false;
        weaponRig.visible = true;
        applySeasonalParticleStyle(propsRef.current.season);
        applyZoneLighting();
        if (!skipAutoSave && prevLoc === 'forest') {
          state.playerPos.set(10.6, 1.65, -5.0);
          state.yaw = Math.PI * 0.42;
          state.pitch = 0;
          showToast(
            curLang === 'en'
              ? "Returned to Cordon! Sidorovich's bunker is just down the road."
              : curLang === 'uk'
              ? 'Ви повернулися на Кордон. Бункер Сидоровича прямо по дорозі!'
              : 'Вы вернулись на Кордон. Бункер Сидоровича прямо по дороге!'
          );
        } else {
          state.playerPos.set(0, 1.65, 2.2);
          state.yaw = 0;
          state.pitch = 0;
          if (!skipAutoSave) showToast('Вы вышли в Зону. Рядом костёр и сталкеры-новички!');
        }
      }
      propsRef.current.onStateSync({ location: loc });
      if (!skipAutoSave) {
        setTimeout(() => propsRef.current.onAutoSave?.(), 60);
      }
    };

    const enterBunkerFromCutscene = () => {
      soundEngine.stopHelicopterRotor();
      state.phase = 'cutscene_wakeup';
      state.cutsceneTimer = 0;
      state.location = 'bunker';
      world.cutsceneGroup.visible = false;
      world.bunkerGroup.visible = true;
      world.zoneGroup.visible = false;
      world.forestGroup.visible = false;
      world.seasonalParticles.visible = false;
      weaponRig.visible = false;
      scene.background = new THREE.Color(0x0c0d0c);
      scene.fog = new THREE.FogExp2(0x0c0d0c, 0.04);
      sunLight.intensity = 0.15;
      hemiLight.intensity = 0.25;
      state.playerPos.set(-2.9, 0.72, 1.2);
      state.yaw = -1.45;
      state.pitch = 0.45;
      state.cutsceneSubtitle =
        'Сидорович: «Ну, очнулся, бродяга? Насилу тебя из-под обломков вертолёта вытащили. Подходи к решётке, поговорим.»';
      propsRef.current.onStateSync({ phase: 'cutscene_wakeup', location: 'bunker' });
    };

    const resetWorldForNewGame = () => {
      state.killsTotal = 0;
      state.stamina = 100;
      state.timeOfDay = 'day';
      state.emissionPhase = 'idle';
      state.emissionPhaseTimer = 0;
      state.emissionCountdown = 85;
      state.activeSlot = 'pistol';
      state.reloading = false;
      state.reloadTimer = 0;
      state.aiming = false;
      state.firingMouseDown = false;
      state.flashlightOn = false;
      flashlight.intensity = 0;
      state.hasVisitedZone = false;
      state.magAmmoMap = {
        pm_pistol: 8,
        toz_34: 2,
        aks_74u: 30,
        ak_74m: 30,
        vss_vintorez: 10,
        svd_sniper: 10,
        gauss_rifle: 10,
      };
      state.fireplaceHeat = 75;
      state.fireplaceExtinguished = false;
      state.fireplace100RewardAvailable = true;
      state.fireplaceLowWarned = false;
      restoreAllChoppableTrees();

      world.stashes.forEach((ws) => {
        ws.def.looted = false;
      });
      world.secretPaintingStash.looted = false;
      world.secretPaintingStash.mesh.visible = true;
      world.bunkerLockerOpened = false;
      world.bunkerLockerPadlock.visible = true;
      world.bunkerLockerExoPreview.visible = true;
      world.bunkerLockerDoorPivot.rotation.y = 0;
      world.artifacts.forEach((a) => {
        a.collected = false;
        a.mesh.visible = true;
      });

      while (world.mutantsRoot.children.length > 0) {
        world.mutantsRoot.remove(world.mutantsRoot.children[0]);
      }
      world.mutants = spawnInitialMutants(world.mutantsRoot);
      while (world.factionUnitsRoot.children.length > 0) {
        world.factionUnitsRoot.remove(world.factionUnitsRoot.children[0]);
      }
      world.factionUnits = spawnInitialFactionUnits(world.factionUnitsRoot);
      world.stalkers.forEach((st) => {
        st.dead = false;
        st.hp = st.maxHp;
        st.loot = st.def.loot.map((l) => ({ itemId: l.itemId, quantity: l.quantity }));
      });
      resetAllSheltersToPost();
    };

    const startFullCutscene = () => {
      soundEngine.unlock();
      resetWorldForNewGame();
      state.phase = 'cutscene_battle';
      state.cutsceneTimer = 0;
      state.cutsceneMonolithKills = 0;
      state.hp = 100;
      state.radiation = 0;
      state.bleeding = 0;

      world.cutsceneGroup.visible = true;
      world.bunkerGroup.visible = false;
      world.zoneGroup.visible = false;
      world.forestGroup.visible = false;
      world.seasonalParticles.visible = false;
      weaponRig.visible = true;
      rebuildWeaponViewModel('ak_74m');

      scene.background = new THREE.Color(0x1f2428);
      scene.fog = new THREE.FogExp2(0x1f2428, 0.02);
      sunLight.intensity = 0.7;
      hemiLight.intensity = 0.55;

      // Reset cutscene actors & heli
      world.cutsceneEnemies.forEach((e) => {
        e.hp = 60;
        e.dead = false;
        e.group.rotation.x = 0;
        e.group.position.y = 0;
      });
      world.heli.group.position.set(0, 26, -36);
      world.heli.group.rotation.set(0, 0, 0);
      world.cutsceneMissile.visible = false;
      world.cutsceneExplosionLight.intensity = 0;

      state.playerPos.set(0, 1.55, 0);
      state.yaw = 0;
      state.pitch = 0.05;
      state.cutsceneSubtitle =
        'Командир: «Монолитовцы прижали нас к руинам! Отстреливайтесь! Борт «Ястреб-2» уже на подлёте!»';
      propsRef.current.onStateSync({ phase: 'cutscene_battle' });
    };

    const skipToBunker = (newGame = false) => {
      soundEngine.unlock();
      soundEngine.stopHelicopterRotor();
      if (newGame) {
        resetWorldForNewGame();
      } else {
        state.fireplaceHeat = 75;
        state.fireplaceExtinguished = false;
        state.fireplace100RewardAvailable = true;
        state.fireplaceLowWarned = false;
        restoreAllChoppableTrees();
      }
      state.phase = 'playing';
      state.hp = 100;
      state.radiation = 0;
      state.bleeding = 0;
      switchLocation('bunker', true);
      state.playerPos.set(0, 1.65, 1.0);
      state.yaw = 0;
      state.pitch = 0;
      rebuildWeaponViewModel(getActiveWeaponId());
      propsRef.current.onStateSync({ phase: 'playing', location: 'bunker', hp: 100 });
    };

    const getActiveWeaponId = (): string => {
      const eq = propsRef.current.equippedWeapons;
      if (state.activeSlot === 'axe' && eq.axe) return eq.axe;
      if (state.activeSlot === 'primary' && eq.primary) return eq.primary;
      return eq.pistol || 'pm_pistol';
    };

    const getAmmoReserve = (ammoId: string): number => {
      const entry = propsRef.current.inventory.find((i) => i.itemId === ammoId);
      if (!entry) return 0;
      const packSize = ammoId === 'ammo_9x18' ? 24 : ammoId === 'ammo_12g' ? 12 : ammoId === 'ammo_545' ? 30 : ammoId === 'ammo_9x39' ? 20 : 10;
      return entry.quantity * packSize;
    };

    const consumeAmmoFromInventory = (ammoId: string, needed: number): number => {
      // Simplified: each unit of ammo item in inventory gives packSize rounds; track remainder or remove 1 pack per reload
      const inv = [...propsRef.current.inventory];
      const idx = inv.findIndex((i) => i.itemId === ammoId);
      if (idx === -1 || inv[idx].quantity <= 0) return 0;
      const packSize = ammoId === 'ammo_9x18' ? 24 : ammoId === 'ammo_12g' ? 12 : ammoId === 'ammo_545' ? 30 : ammoId === 'ammo_9x39' ? 20 : 10;
      inv[idx] = { ...inv[idx], quantity: inv[idx].quantity - 1 };
      if (inv[idx].quantity <= 0) inv.splice(idx, 1);
      propsRef.current.onStateSync({ inventory: inv });
      return Math.min(needed, packSize);
    };

    const triggerReload = () => {
      if (state.reloading || state.location === 'bunker') return;
      const wid = getActiveWeaponId();
      const wdef = ITEM_CATALOG[wid]?.weapon;
      if (!wdef || wdef.ammoType === 'melee') return;
      const currentMag = state.magAmmoMap[wid] ?? 0;
      if (currentMag >= wdef.magSize) return;
      if (getAmmoReserve(wdef.ammoType) <= 0) {
        showToast('Нет патронов!');
        return;
      }
      state.reloading = true;
      state.reloadTimer = wdef.reloadTime;
      soundEngine.playReload();
    };

    const fireWeapon = () => {
      if (state.phase === 'cutscene_battle') {
        if (state.fireCooldown > 0) return;
        state.fireCooldown = 0.14;
        state.recoilKick = 0.06;
        state.muzzleTimer = 0.05;
        soundEngine.playGunshot('ak74m');
        _raycaster.setFromCamera(_ndc, camera);
        const meshes = world.cutsceneEnemies.filter((e) => !e.dead).map((e) => e.group);
        const hits = _raycaster.intersectObjects(meshes, true);
        const endPt = hits.length > 0 ? hits[0].point : _vec3b.copy(camera.position).add(_raycaster.ray.direction.clone().multiplyScalar(50));
        spawnTracer(camera.position.clone().add(new THREE.Vector3(0.18, -0.15, -0.4).applyQuaternion(camera.quaternion)), endPt, 0xffcc66);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.cutsceneEnemyIndex;
          const actor = world.cutsceneEnemies[idx];
          if (actor && !actor.dead) {
            actor.hp -= 35;
            soundEngine.playHitMarker();
            if (actor.hp <= 0) {
              actor.dead = true;
              actor.group.rotation.x = -Math.PI / 2;
              actor.group.position.y = 0.25;
              state.cutsceneMonolithKills++;
            }
          }
        }
        return;
      }

      if (state.phase !== 'playing' || state.location === 'bunker' || propsRef.current.modalOpen) return;
      if (state.reloading || state.fireCooldown > 0) return;

      const wid = getActiveWeaponId();
      const wdef = ITEM_CATALOG[wid]?.weapon;
      if (!wdef) return;

      if (wdef.modelStyle === 'axe' || wdef.modelStyle === 'chainsaw') {
        const isChainsaw = wdef.modelStyle === 'chainsaw';
        state.fireCooldown = 1 / wdef.fireRate;
        state.axeSwingTimer = isChainsaw ? 0.32 : 0.38;
        camera.getWorldDirection(_dir);
        const activeTrees =
          state.location === 'forest' ? world.forestChoppableTrees : world.choppableTrees;
        let bestTree: (typeof world.choppableTrees)[number] | null = null;
        let bestTreeDist = isChainsaw ? 3.55 : 3.2;
        for (let ti = 0; ti < activeTrees.length; ti++) {
          const ct = activeTrees[ti];
          if (ct.felled) continue;
          const tx = ct.x - state.playerPos.x;
          const tz = ct.z - state.playerPos.z;
          const d = Math.hypot(tx, tz);
          if (d < bestTreeDist) {
            const dot = (tx * _dir.x + tz * _dir.z) / (d || 1);
            if (dot > 0.35 || d < 1.55) {
              bestTreeDist = d;
              bestTree = ct;
            }
          }
        }
        if (bestTree) {
          bestTree.chopsRemaining = isChainsaw ? 0 : bestTree.chopsRemaining - 1;
          bestTree.hitWobble = isChainsaw ? 0.45 : 0.3;
          state.hitMarkerTimer = 0.16;
          if (isChainsaw) {
            soundEngine.playChainsawCut(true);
          } else {
            soundEngine.playAxeChop(true);
          }
          const curLang = propsRef.current.language;
          if (bestTree.chopsRemaining <= 0) {
            bestTree.felled = true;
            bestTree.fallProgress = 0;
            bestTree.respawnTimer = 240;
            propsRef.current.onChopWood(2);
            showToast(
              isChainsaw
                ? curLang === 'en'
                  ? 'Pine sliced in one cut! +2 firewood logs'
                  : curLang === 'uk'
                  ? 'Ялинку спиляно з одного удару! +2 поліна дров'
                  : 'Ёлка спилена с одного удара! +2 поленья дров'
                : curLang === 'en'
                ? 'Tree felled! +2 firewood logs'
                : curLang === 'uk'
                ? 'Дерево зрубано! +2 поліна дров'
                : 'Сосна срублена! +2 поленья дров'
            );
          } else {
            showToast(
              curLang === 'en'
                ? `Wood chop (${bestTree.chopsRemaining} hits left)`
                : curLang === 'uk'
                ? `Удар сокирою (залишилось: ${bestTree.chopsRemaining})`
                : `Удар топором (осталось: ${bestTree.chopsRemaining})`
            );
          }
          return;
        }

        // Melee attack against nearby mutants/enemies (only in Zone)
        const meleeRange = isChainsaw ? 3.05 : 2.65;
        let hitSomething = false;
        if (state.location === 'zone') {
          for (const m of world.mutants) {
            if (m.dead) continue;
            const dx = m.group.position.x - state.playerPos.x;
            const dz = m.group.position.z - state.playerPos.z;
            const d = Math.hypot(dx, dz);
            if (d < meleeRange && (dx * _dir.x + dz * _dir.z) / (d || 1) > 0.38) {
              m.hp -= wdef.damage;
              state.hitMarkerTimer = 0.16;
              if (isChainsaw) soundEngine.playChainsawCut(true);
              else soundEngine.playAxeChop(true);
              soundEngine.playHitMarker();
              hitSomething = true;
              if (m.hp <= 0) {
                m.dead = true;
                m.deathTimer = 0;
                state.killsTotal++;
                propsRef.current.onKillEnemy?.(m.type);
              }
              break;
            }
          }
          if (!hitSomething) {
            for (const fu of world.factionUnits) {
              if (fu.dead) continue;
              const dx = fu.group.position.x - state.playerPos.x;
              const dz = fu.group.position.z - state.playerPos.z;
              const d = Math.hypot(dx, dz);
              if (d < meleeRange && (dx * _dir.x + dz * _dir.z) / (d || 1) > 0.38) {
                fu.hp -= wdef.damage;
                state.hitMarkerTimer = 0.16;
                if (isChainsaw) soundEngine.playChainsawCut(true);
                else soundEngine.playAxeChop(true);
                soundEngine.playHitMarker();
                hitSomething = true;
                if (
                  (fu.faction === 'duty' || fu.faction === 'freedom') &&
                  propsRef.current.playerFaction !== fu.faction
                ) {
                  propsRef.current.onFactionHostile?.(fu.faction);
                }
                if (fu.hp <= 0) {
                  fu.dead = true;
                  fu.deathTimer = 0;
                  state.killsTotal++;
                  propsRef.current.onKillEnemy?.(fu.faction);
                }
                break;
              }
            }
          }
        }
        if (!hitSomething) {
          if (isChainsaw) soundEngine.playChainsawCut(false);
          else soundEngine.playAxeChop(false);
        }
        return;
      }

      const curAmmo = state.magAmmoMap[wid] ?? 0;
      if (curAmmo <= 0) {
        triggerReload();
        return;
      }

      state.magAmmoMap[wid] = curAmmo - 1;
      state.fireCooldown = 1 / wdef.fireRate;
      state.recoilKick =
        wid === 'toz_34' || wid === 'svd_sniper' || wid === 'gauss_rifle' ? 0.14 : 0.055;
      state.muzzleTimer = 0.05;
      soundEngine.playGunshot(wdef.modelStyle);

      const pellets = wdef.pellets || 1;
      const spread = state.aiming ? wdef.spread * 0.35 : wdef.spread;

      const targets: THREE.Object3D[] = [];
      if (state.location === 'zone') {
        world.mutants.forEach((m) => {
          if (!m.dead) targets.push(...m.hitMeshes);
        });
        world.stalkers.forEach((st) => {
          if (!st.dead && st.shelterState !== 'in_bunker') {
            const activeGroup =
              st.shelterState === 'going_to_bunker' || st.shelterState === 'returning'
                ? st.walkModel.group
                : st.model.group;
            activeGroup.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) targets.push(child);
            });
          }
        });
        world.factionUnits.forEach((fu) => {
          if (!fu.dead) targets.push(...fu.hitMeshes);
        });
      }

      const muzzleWorld = new THREE.Vector3();
      if (weaponViewModel) weaponViewModel.muzzle.getWorldPosition(muzzleWorld);
      else muzzleWorld.copy(camera.position);

      const activeWallColliders =
        state.location === 'forest' ? world.forestColliders : world.zoneColliders;
      const playerTracerColor = wdef.modelStyle === 'gauss' ? 0x67e8f9 : 0xffd27d;
      for (let p = 0; p < pellets; p++) {
        const rx = (Math.random() - 0.5) * spread;
        const ry = (Math.random() - 0.5) * spread;
        _raycaster.setFromCamera(new THREE.Vector2(rx, ry), camera);
        _raycaster.far = wdef.range;
        const hits = targets.length > 0 ? _raycaster.intersectObjects(targets, false) : [];
        const wallDist = raycastTallColliders(
          _raycaster.ray.origin,
          _raycaster.ray.direction,
          wdef.range,
          activeWallColliders
        );

        if (hits.length > 0 && hits[0].distance < wallDist) {
          const hit = hits[0];
          const mutId = hit.object.userData.mutantId;
          const stalkerId = hit.object.userData.stalkerId;
          const factionUnitId = hit.object.userData.factionUnitId;
          if (mutId) {
            const mut = world.mutants.find((m) => m.id === mutId);
            if (mut && !mut.dead) {
              mut.hp -= wdef.damage;
              state.hitMarkerTimer = 0.16;
              soundEngine.playHitMarker();
              if (mut.hp <= 0) {
                mut.dead = true;
                mut.deathTimer = 0;
                state.killsTotal++;
                propsRef.current.onKillEnemy?.(mut.type);
                showToast(
                  `Уничтожен: ${
                    mut.type === 'bloodsucker'
                      ? 'Кровосос'
                      : mut.type === 'snork'
                      ? 'Снорк'
                      : mut.type === 'monolith'
                      ? mut.hasGauss
                        ? 'Монолитовец в экзоскелете (Гаусс)'
                        : mut.isExoskeleton
                        ? 'Монолитовец в экзоскелете'
                        : 'Монолитовец'
                      : 'Слепой пёс'
                  }`
                );
              }
            }
          } else if (stalkerId) {
            const st = world.stalkers.find((s) => s.def.id === stalkerId);
            if (st && !st.dead) {
              st.hp -= wdef.damage;
              state.hitMarkerTimer = 0.16;
              soundEngine.playHitMarker();
              if (st.hp <= 0) {
                st.dead = true;
                st.activeProp = 'none';
                st.model.props.guitar.visible = false;
                st.model.props.sausage.visible = false;
                st.model.props.bread.visible = false;
                st.model.props.vodka.visible = false;
                if (st.shelterState === 'going_to_bunker' || st.shelterState === 'returning') {
                  st.model.group.position.copy(st.walkModel.group.position);
                  st.walkModel.group.visible = false;
                  st.model.group.visible = true;
                  st.shelterState = 'at_post';
                }
                state.killsTotal++;
                showToast(`Убит сталкер: ${st.def.name} (можно обыскать труп)`);
              }
            }
          } else if (factionUnitId) {
            const fu = world.factionUnits.find((u) => u.id === factionUnitId);
            if (fu && !fu.dead) {
              fu.hp -= wdef.damage;
              state.hitMarkerTimer = 0.16;
              soundEngine.playHitMarker();
              if (
                (fu.faction === 'duty' || fu.faction === 'freedom') &&
                propsRef.current.playerFaction !== fu.faction
              ) {
                propsRef.current.onFactionHostile?.(fu.faction);
              }
              if (fu.hp <= 0) {
                fu.dead = true;
                fu.deathTimer = 0;
                state.killsTotal++;
                propsRef.current.onKillEnemy?.(fu.faction);
                showToast(`Уничтожен: ${fu.name} (можно обыскать труп)`);
              }
            }
          }
          spawnTracer(muzzleWorld, hit.point, playerTracerColor);
        } else if (wallDist <= wdef.range) {
          const wallEnd = _vec3b
            .copy(_raycaster.ray.origin)
            .add(_raycaster.ray.direction.clone().multiplyScalar(wallDist));
          spawnTracer(muzzleWorld, wallEnd, playerTracerColor);
        } else {
          const missEnd = _vec3b
            .copy(_raycaster.ray.origin)
            .add(_raycaster.ray.direction.clone().multiplyScalar(45));
          spawnTracer(muzzleWorld, missEnd, playerTracerColor);
        }
      }
    };

    const throwProjectile = (kind: 'grenade' | 'bolt') => {
      if (state.phase !== 'playing' || state.location !== 'zone' || propsRef.current.modalOpen) return;

      if (kind === 'grenade') {
        const inv = [...propsRef.current.inventory];
        const f1Idx = inv.findIndex((i) => i.itemId === 'grenade_f1' && i.quantity > 0);
        const rgdIdx = inv.findIndex((i) => i.itemId === 'grenade_rgd5' && i.quantity > 0);
        const useIdx = rgdIdx !== -1 ? rgdIdx : f1Idx;
        if (useIdx === -1) {
          showToast('Нет гранат!');
          return;
        }
        const gDef = ITEM_CATALOG[inv[useIdx].itemId].grenade!;
        inv[useIdx] = { ...inv[useIdx], quantity: inv[useIdx].quantity - 1 };
        if (inv[useIdx].quantity <= 0) inv.splice(useIdx, 1);
        propsRef.current.onStateSync({ inventory: inv });

        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x3f4f32, roughness: 0.6 })
        );
        camera.getWorldDirection(_dir);
        mesh.position.copy(state.playerPos).addScaledVector(_dir, 0.7);
        scene.add(mesh);
        const vel = _dir.clone().multiplyScalar(15);
        vel.y += 4.2;
        projectiles.push({
          mesh,
          vel,
          life: gDef.fuseTime,
          isGrenade: true,
          isBolt: false,
          damage: gDef.damage,
          radius: gDef.radius,
        });
        showToast('Граната пошла!');
      } else {
        // Throw infinite Stalker bolt to test anomalies
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.09, 6),
          new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.25 })
        );
        camera.getWorldDirection(_dir);
        mesh.position.copy(state.playerPos).addScaledVector(_dir, 0.6);
        scene.add(mesh);
        const vel = _dir.clone().multiplyScalar(14);
        vel.y += 3.5;
        projectiles.push({
          mesh,
          vel,
          life: 3.0,
          isGrenade: false,
          isBolt: true,
          damage: 0,
          radius: 0,
        });
      }
    };

    const useMedkitAction = (specificId?: string) => {
      const inv = [...propsRef.current.inventory];
      const order = specificId ? [specificId] : ['medkit_basic', 'medkit_army', 'medkit_sci'];
      const idx = inv.findIndex((i) => order.includes(i.itemId) && i.quantity > 0);
      if (idx === -1) {
        showToast('Нет аптечек!');
        return;
      }
      const def = ITEM_CATALOG[inv[idx].itemId];
      inv[idx] = { ...inv[idx], quantity: inv[idx].quantity - 1 };
      if (inv[idx].quantity <= 0) inv.splice(idx, 1);
      if (def.consumable?.heal) {
        state.hp = Math.min(state.maxHp, state.hp + def.consumable.heal);
      }
      if (def.consumable?.stamina) {
        state.stamina = Math.min(100, state.stamina + def.consumable.stamina);
      }
      if (def.consumable?.radCure) {
        state.radiation = Math.max(0, state.radiation - def.consumable.radCure);
      }
      if (def.consumable?.stopBleed) {
        state.bleeding = 0;
      }
      soundEngine.playPickup();
      showToast(`Использовано: ${def.name}`);
      propsRef.current.onStateSync({ inventory: inv });
    };

    const useBandageAction = () => {
      const inv = [...propsRef.current.inventory];
      const idx = inv.findIndex((i) => i.itemId === 'bandage' && i.quantity > 0);
      if (idx === -1) {
        showToast('Нет бинтов!');
        return;
      }
      inv[idx] = { ...inv[idx], quantity: inv[idx].quantity - 1 };
      if (inv[idx].quantity <= 0) inv.splice(idx, 1);
      state.bleeding = 0;
      state.hp = Math.min(state.maxHp, state.hp + 15);
      soundEngine.playPickup();
      showToast('Кровотечение остановлено (+15 HP)');
      propsRef.current.onStateSync({ inventory: inv });
    };

    const handleInteract = () => {
      if (state.phase !== 'playing' || propsRef.current.modalOpen) return;
      const act = state.interactActionType;
      if (act === 'trader') {
        document.exitPointerLock?.();
        propsRef.current.onOpenTrader();
      } else if (act === 'painting') {
        document.exitPointerLock?.();
        soundEngine.playPdaBeep();
        propsRef.current.onOpenPainting(textures.paintingDataUrl);
      } else if (act === 'locker') {
        const hasKey = propsRef.current.inventory.some(
          (i) => i.itemId === 'key_sidorovich_locker'
        );
        if (!hasKey) {
          soundEngine.playAnomalyBeep(240);
          showToast('Шкафчик заперт на навесной замок. Нужен ключ.');
          return;
        }
        if (!world.bunkerLockerOpened) {
          world.bunkerLockerOpened = true;
          world.bunkerLockerPadlock.visible = false;
          world.bunkerLockerExoPreview.visible = false;
          world.bunkerLockerDoorPivot.rotation.y = -1.45;
          soundEngine.playUnlock();
          propsRef.current.onUnlockFreedomLocker();
        }
      } else if (act === 'axe_pickup') {
        if (world.bunkerAxeGroup.visible) {
          world.bunkerAxeGroup.visible = false;
          soundEngine.playPickup();
          propsRef.current.onPickupAxe();
          state.activeSlot = 'axe';
          state.aiming = false;
          rebuildWeaponViewModel('axe_tool');
          const curLang = propsRef.current.language;
          showToast(
            curLang === 'en'
              ? 'Woodcutter axe picked up! Press [3] outdoors to chop pine trees.'
              : curLang === 'uk'
              ? 'Сокиру підібрано! Натисніть [3] зовні, щоб рубати сосни для каміна.'
              : 'Топор взят! В Зоне нажмите [3] и рубите сосны для камина.'
          );
        }
      } else if (act === 'fireplace') {
        const curLang = propsRef.current.language;
        if (state.fireplaceExtinguished) {
          soundEngine.playAnomalyBeep(200);
          showToast(
            curLang === 'en'
              ? 'Fireplace went out completely (0%)! Sidorovich no longer pays for firewood.'
              : curLang === 'uk'
              ? 'Камін повністю згас (0%)! Сидорович більше не платить за дрова.'
              : 'Камин полностью потух (0%)! Сидорович больше не платит за дрова.'
          );
          return;
        }
        if (state.fireplaceHeat >= 99.9) {
          soundEngine.playPdaBeep();
          showToast(
            curLang === 'en'
              ? 'Fireplace is already at 100% heat! Keep extra logs until it cools.'
              : curLang === 'uk'
              ? 'Камін вже прогрітий на 100%! Прибережіть дрова, поки трохи охолоне.'
              : 'Камин уже прогрет на 100%! Приберегите дрова, пока он немного остынет.'
          );
          return;
        }
        const woodCount =
          propsRef.current.inventory.find((i) => i.itemId === 'wood_log')?.quantity || 0;
        if (woodCount <= 0) {
          soundEngine.playPdaBeep();
          showToast(
            curLang === 'en'
              ? 'No firewood! Take the axe [3] and chop pines outside.'
              : curLang === 'uk'
              ? 'Немає дров! Візьміть сокиру [3] та зрубайте сосни в Зоні чи лісі.'
              : 'Нет дров! Возьмите топор [3] и срубите сосны в Зоне или в лесу.'
          );
          return;
        }
        const nextHeat = Math.min(100, state.fireplaceHeat + woodCount * 16);
        const triggers100Bonus = nextHeat >= 100 && state.fireplace100RewardAvailable;
        const added = propsRef.current.onDepositFireplaceLogs(triggers100Bonus);
        if (added > 0) {
          state.fireplaceHeat = nextHeat;
          state.fireplaceLowWarned = false;
          if (nextHeat >= 100) {
            state.fireplace100RewardAvailable = false;
          }
          soundEngine.playFireplaceBurn();
          state.fireplaceFlareTimer = 1.8;
        }
      } else if (act === 'sleep') {
        sleepAction();
      } else if (act === 'door_to_zone') {
        switchLocation('zone');
      } else if (act === 'door_to_bunker') {
        switchLocation('bunker');
      } else if (act === 'car_to_forest') {
        soundEngine.playCarDrive();
        switchLocation('forest');
      } else if (act === 'car_to_zone') {
        soundEngine.playCarDrive();
        switchLocation('zone');
      } else if (act === 'stash' && state.interactTargetId === 'secret_painting_stash') {
        if (!world.secretPaintingStash.looted) {
          world.secretPaintingStash.looted = true;
          world.secretPaintingStash.mesh.visible = false;
          soundEngine.playPickup();
          propsRef.current.onLootSecretStash();
          showToast('Найден ключ от шкафчика Сидоровича!');
        }
      } else if (act === 'stash' && state.interactTargetId) {
        const s = world.stashes.find((st) => st.def.id === state.interactTargetId);
        if (s && !s.def.looted) {
          s.def.looted = true;
          soundEngine.playPickup();
          propsRef.current.onLootStash(s.def.id);
          showToast(`Обыскана нычка: ${s.def.name}`);
        }
      } else if (act === 'artifact' && state.interactTargetId) {
        const art = world.artifacts.find((a) => a.id === state.interactTargetId);
        if (art && !art.collected) {
          art.collected = true;
          art.mesh.visible = false;
          soundEngine.playPickup();
          propsRef.current.onCollectArtifact(art.itemId);
          showToast(`Найден артефакт: ${ITEM_CATALOG[art.itemId]?.name}`);
        }
      } else if (act === 'stalker' && state.interactTargetId) {
        document.exitPointerLock?.();
        propsRef.current.onOpenStalkerDialogue(state.interactTargetId);
      } else if (act === 'faction_leader' && state.interactTargetId) {
        document.exitPointerLock?.();
        propsRef.current.onOpenFactionLeader(state.interactTargetId);
      } else if (act === 'corpse' && state.interactTargetId) {
        const deadSt = world.stalkers.find(
          (s) => s.def.id === state.interactTargetId && s.dead
        );
        if (deadSt) {
          document.exitPointerLock?.();
          propsRef.current.onOpenCorpseLoot({
            corpseId: deadSt.def.id,
            corpseName: deadSt.def.name,
            corpseRole: deadSt.def.role,
            items: deadSt.loot.map((l) => ({ ...l })),
          });
          return;
        }
        const deadFu = world.factionUnits.find(
          (u) => u.id === state.interactTargetId && u.dead
        );
        if (deadFu) {
          document.exitPointerLock?.();
          propsRef.current.onOpenCorpseLoot({
            corpseId: deadFu.id,
            corpseName: deadFu.name,
            corpseRole: deadFu.role,
            items: deadFu.loot.map((l) => ({ ...l })),
          });
          return;
        }
        const deadMut = world.mutants.find(
          (m) => m.id === state.interactTargetId && m.dead
        );
        if (deadMut) {
          const mutName =
            deadMut.type === 'bloodsucker'
              ? 'Кровосос'
              : deadMut.type === 'snork'
              ? 'Снорк'
              : deadMut.type === 'monolith'
              ? deadMut.isExoskeleton
                ? 'Монолитовец в экзоскелете'
                : 'Монолитовец'
              : 'Слепой пёс';
          document.exitPointerLock?.();
          propsRef.current.onOpenCorpseLoot({
            corpseId: deadMut.id,
            corpseName: mutName,
            corpseRole:
              deadMut.type === 'monolith'
                ? deadMut.isExoskeleton
                  ? 'Штурмовик «Монолита» в экзоскелете'
                  : 'Боец «Монолита»'
                : 'Обыск трофеев',
            items: deadMut.loot.map((l) => ({ ...l })),
          });
        }
      }
    };

    // Expose actions to React
    actionsRef.current = {
      startCutscene: startFullCutscene,
      skipToBunker,
      exitToMainMenu: () => {
        soundEngine.stopHelicopterRotor();
        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock?.();
        }
        Object.keys(keys).forEach((k) => {
          keys[k] = false;
        });
        state.firingMouseDown = false;
        state.aiming = false;
        state.draggingLook = false;
        state.virtualMoveX = 0;
        state.virtualMoveY = 0;
        state.virtualSprint = false;
        state.isSprinting = false;
        state.phase = 'title';
        state.location = 'bunker';
        state.cutsceneTimer = 0;
        state.cutsceneSubtitle = '';
        state.damageFlash = 0;
        state.hitMarkerTimer = 0;
        state.interactPrompt = null;
        state.interactActionType = null;
        state.interactTargetId = null;

        world.cutsceneGroup.visible = false;
        world.zoneGroup.visible = false;
        world.forestGroup.visible = false;
        world.bunkerGroup.visible = true;
        world.seasonalParticles.visible = false;
        weaponRig.visible = false;
        scene.background = new THREE.Color(0x0c0d0c);
        scene.fog = new THREE.FogExp2(0x0c0d0c, 0.04);
        sunLight.intensity = 0.15;
        hemiLight.intensity = 0.25;
        state.playerPos.set(-2.4, 1.65, 1.4);
        state.yaw = -0.9;
        state.pitch = 0;

        hudEmitTimer = 1;
        propsRef.current.onStateSync({ phase: 'title' });
      },
      respawnInBunker: () => {
        // Respawn mutants & faction units & player in bunker
        while (world.mutantsRoot.children.length > 0) {
          world.mutantsRoot.remove(world.mutantsRoot.children[0]);
        }
        world.mutants = spawnInitialMutants(world.mutantsRoot);
        while (world.factionUnitsRoot.children.length > 0) {
          world.factionUnitsRoot.remove(world.factionUnitsRoot.children[0]);
        }
        world.factionUnits = spawnInitialFactionUnits(world.factionUnitsRoot);
        state.emissionPhase = 'idle';
        state.emissionPhaseTimer = 0;
        state.emissionCountdown = 95;
        resetStalkersToPost();
        skipToBunker();
      },
      requestPointerLock: () => {
        if (propsRef.current.controlMode === 'pc') {
          renderer.domElement.requestPointerLock?.();
        }
      },
      exitPointerLock: () => {
        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock?.();
        }
      },
      useMedkit: useMedkitAction,
      useBandage: useBandageAction,
      equipWeapon: (itemId: string) => {
        const slot = ITEM_CATALOG[itemId]?.weapon?.slot;
        if (slot) {
          state.activeSlot = slot;
          rebuildWeaponViewModel(itemId);
        }
      },
      setSuit: () => {},
      syncInventory: () => {},
      setVirtualMove: (x: number, y: number, sprint: boolean) => {
        state.virtualMoveX = x;
        state.virtualMoveY = y;
        state.virtualSprint = sprint;
      },
      toggleVirtualSprint: () => {
        state.sprintToggled = !state.sprintToggled;
      },
      addVirtualLook: (dx: number, dy: number) => {
        if (state.phase !== 'playing' && state.phase !== 'cutscene_battle') return;
        const speedBoost = 1 + Math.min(0.85, Math.hypot(dx, dy) / 26);
        const sens =
          (state.aiming ? 0.002 : 0.0044) * speedBoost * propsRef.current.mouseSensitivity;
        state.yaw -= dx * sens;
        state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch - dy * sens));
      },
      setVirtualFire: (firing: boolean) => {
        soundEngine.unlock();
        state.firingMouseDown = firing;
        if (firing) fireWeapon();
      },
      toggleVirtualAim: () => {
        state.aiming = !state.aiming;
      },
      triggerVirtualJump: () => {
        if (state.grounded) {
          state.playerVelY = 5.8;
          state.grounded = false;
        }
      },
      triggerVirtualReload: triggerReload,
      triggerVirtualGrenade: () => throwProjectile('grenade'),
      triggerVirtualBolt: () => throwProjectile('bolt'),
      triggerVirtualFlashlight: () => {
        state.flashlightOn = !state.flashlightOn;
        flashlight.intensity = state.flashlightOn ? 24 : 0;
        soundEngine.playPdaBeep();
      },
      triggerVirtualInteract: handleInteract,
      switchVirtualWeapon: () => {
        const eq = propsRef.current.equippedWeapons;
        const slots: ('pistol' | 'primary' | 'axe')[] = ['pistol'];
        if (eq.primary) slots.push('primary');
        if (eq.axe) slots.push('axe');
        const idx = slots.indexOf(state.activeSlot);
        state.activeSlot = slots[(idx + 1) % slots.length] || 'pistol';
        state.reloading = false;
        state.aiming = false;
        rebuildWeaponViewModel(getActiveWeaponId());
      },
      getEngineSaveState: (): EngineSaveState => ({
        location: state.location,
        playerX: state.playerPos.x,
        playerY: state.playerPos.y,
        playerZ: state.playerPos.z,
        playerYaw: state.yaw,
        playerPitch: state.pitch,
        hp: state.hp,
        stamina: state.stamina,
        radiation: state.radiation,
        bleeding: state.bleeding,
        activeSlot: state.activeSlot,
        magAmmoMap: { ...state.magAmmoMap },
        killsTotal: state.killsTotal,
        collectedArtifactIds: world.artifacts.filter((a) => a.collected).map((a) => a.id),
        deadMutantIds: world.mutants.filter((m) => m.dead).map((m) => m.id),
        deadStalkerIds: world.stalkers.filter((s) => s.dead).map((s) => s.def.id),
        deadFactionUnitIds: world.factionUnits.filter((u) => u.dead).map((u) => u.id),
        timeOfDay: state.timeOfDay,
        playerFaction: propsRef.current.playerFaction,
        hostileFactions: { ...propsRef.current.hostileFactions },
        secretPaintingStashLooted: world.secretPaintingStash.looted,
        bunkerLockerOpened: world.bunkerLockerOpened,
        winterQuestStatus: propsRef.current.winterQuestStatus,
        fireplaceLogs: propsRef.current.fireplaceLogs,
        fireplaceHeat: state.fireplaceHeat,
        fireplaceExtinguished: state.fireplaceExtinguished,
        fireplace100RewardAvailable: state.fireplace100RewardAvailable,
      }),
      loadEngineSaveState: (saved: EngineSaveState, savedStashes: StashDef[]) => {
        soundEngine.unlock();
        soundEngine.stopHelicopterRotor();
        state.phase = 'playing';
        state.timeOfDay = saved.timeOfDay || 'day';
        state.emissionPhase = 'idle';
        state.emissionPhaseTimer = 0;
        state.emissionCountdown = 95;
        state.hasVisitedZone = saved.location === 'zone' || saved.location === 'forest';
        switchLocation(saved.location, true);
        state.playerPos.set(saved.playerX, saved.playerY, saved.playerZ);
        state.yaw = saved.playerYaw;
        state.pitch = saved.playerPitch;
        state.hp = saved.hp;
        state.stamina = saved.stamina;
        state.radiation = saved.radiation;
        state.bleeding = saved.bleeding;
        state.activeSlot =
          saved.activeSlot === 'axe' && !propsRef.current.equippedWeapons.axe
            ? 'pistol'
            : saved.activeSlot;
        state.magAmmoMap = { ...state.magAmmoMap, ...saved.magAmmoMap };
        state.killsTotal = saved.killsTotal;
        state.fireplaceExtinguished = Boolean(saved.fireplaceExtinguished);
        state.fireplaceHeat = state.fireplaceExtinguished ? 0 : (saved.fireplaceHeat ?? 75);
        state.fireplace100RewardAvailable =
          saved.fireplace100RewardAvailable ?? state.fireplaceHeat < 100;
        state.fireplaceLowWarned = state.fireplaceHeat < 20;
        restoreAllChoppableTrees();

        // Restore stashes & secret painting stash / Freedom Exo locker
        world.stashes.forEach((ws) => {
          const match = savedStashes.find((ss) => ss.id === ws.def.id);
          if (match) ws.def.looted = match.looted;
        });
        world.secretPaintingStash.looted = Boolean(saved.secretPaintingStashLooted);
        world.secretPaintingStash.mesh.visible = !world.secretPaintingStash.looted;

        world.bunkerLockerOpened = Boolean(saved.bunkerLockerOpened);
        world.bunkerLockerPadlock.visible = !world.bunkerLockerOpened;
        world.bunkerLockerExoPreview.visible = !world.bunkerLockerOpened;
        world.bunkerLockerDoorPivot.rotation.y = world.bunkerLockerOpened ? -1.45 : 0;

        // Restore collected artifacts
        const artSet = new Set(saved.collectedArtifactIds || []);
        world.artifacts.forEach((a) => {
          a.collected = artSet.has(a.id);
          a.mesh.visible = !a.collected;
        });

        // Restore mutants
        while (world.mutantsRoot.children.length > 0) {
          world.mutantsRoot.remove(world.mutantsRoot.children[0]);
        }
        world.mutants = spawnInitialMutants(world.mutantsRoot);
        const deadSet = new Set(saved.deadMutantIds || []);
        world.mutants.forEach((m) => {
          if (deadSet.has(m.id)) {
            m.dead = true;
            m.hp = 0;
            m.group.rotation.x = -Math.PI / 2;
            m.group.position.y = (m.homeY || 0) + 0.2;
          }
        });

        // Restore faction units
        while (world.factionUnitsRoot.children.length > 0) {
          world.factionUnitsRoot.remove(world.factionUnitsRoot.children[0]);
        }
        world.factionUnits = spawnInitialFactionUnits(world.factionUnitsRoot);
        const deadFuSet = new Set(saved.deadFactionUnitIds || []);
        world.factionUnits.forEach((fu) => {
          if (deadFuSet.has(fu.id)) {
            fu.dead = true;
            fu.hp = 0;
            fu.group.rotation.x = -Math.PI / 2;
            fu.group.position.y = 0.2;
          }
        });

        // Restore stalkers cleanly at their posts
        const deadStalkerSet = new Set(saved.deadStalkerIds || []);
        world.stalkers.forEach((st) => {
          st.dead = deadStalkerSet.has(st.def.id);
          st.hp = st.dead ? 0 : st.maxHp;
          st.loot = st.def.loot.map((l) => ({ itemId: l.itemId, quantity: l.quantity }));
        });
        resetStalkersToPost();

        rebuildWeaponViewModel(getActiveWeaponId());
        showToast('Сохранение загружено');
        propsRef.current.onStateSync({ phase: 'playing', location: saved.location, hp: saved.hp });
      },
      applyGraphicsQuality: applyGraphicsSetting,
      applySeason: applySeasonVisuals,
      showToastMessage: showToast,
      triggerStalkerProp: (npcId: string, prop: StalkerPropKind) => {
        const target = world.stalkers.find((s) => s.def.id === npcId && !s.dead);
        if (!target) return;
        world.stalkers
          .filter((s) => s.def.isCampfire && !s.dead)
          .forEach((s) => {
            s.activeProp = 'none';
            s.model.props.guitar.visible = false;
            s.model.props.sausage.visible = false;
            s.model.props.bread.visible = false;
            s.model.props.vodka.visible = false;
          });
        target.activeProp = prop;
        if (prop !== 'none') {
          target.model.props[prop].visible = true;
        }
        if (prop === 'guitar') {
          world.campfire.mode = 'guitar';
          world.campfire.timer = 9.0;
          world.campfire.guitarTimer = 0.1;
          world.campfire.activeLine =
            CAMPFIRE_GUITAR_LINES[Math.floor(Math.random() * CAMPFIRE_GUITAR_LINES.length)];
        } else if (prop !== 'none') {
          world.campfire.mode = 'snack';
          world.campfire.timer = 6.0;
          const lines = CAMPFIRE_PROP_LINES[prop];
          world.campfire.activeLine = `${target.def.name}: ${
            lines[Math.floor(Math.random() * lines.length)]
          }`;
        }
      },
      takeCorpseLoot: (corpseId: string, itemId?: string) => {
        const st = world.stalkers.find((s) => s.def.id === corpseId);
        if (st) {
          st.loot = itemId ? st.loot.filter((i) => i.itemId !== itemId) : [];
          return;
        }
        const fu = world.factionUnits.find((u) => u.id === corpseId);
        if (fu) {
          fu.loot = itemId ? fu.loot.filter((i) => i.itemId !== itemId) : [];
          return;
        }
        const mut = world.mutants.find((m) => m.id === corpseId);
        if (mut) {
          mut.loot = itemId ? mut.loot.filter((i) => i.itemId !== itemId) : [];
        }
      },
    };

    // Event listeners
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      const kb = propsRef.current.keyBindings;

      if (e.code === 'F5' && state.phase === 'playing' && !propsRef.current.modalOpen) {
        e.preventDefault();
        propsRef.current.onQuickSave?.();
        return;
      }
      if (e.code === 'F9' && !propsRef.current.modalOpen) {
        e.preventDefault();
        propsRef.current.onQuickLoad?.();
        return;
      }

      if (
        (e.code === 'Space' || e.code === kb.jump) &&
        state.phase.startsWith('cutscene_') &&
        !propsRef.current.modalOpen
      ) {
        e.preventDefault();
        skipToBunker();
        return;
      }

      if (propsRef.current.modalOpen || state.phase !== 'playing') return;

      if (e.code === kb.pda || (kb.pda === 'Tab' && e.code === 'KeyP')) {
        e.preventDefault();
        document.exitPointerLock?.();
        soundEngine.playPdaBeep();
        propsRef.current.onOpenPda();
        return;
      }

      if (e.code === kb.interact) handleInteract();
      if (e.code === kb.reload) triggerReload();
      if (e.code === kb.grenade) throwProjectile('grenade');
      if (e.code === kb.bolt) throwProjectile('bolt');
      if (e.code === kb.medkit) useMedkitAction();
      if (e.code === kb.bandage) useBandageAction();
      if (e.code === kb.flashlight) {
        state.flashlightOn = !state.flashlightOn;
        flashlight.intensity = state.flashlightOn ? 24 : 0;
        soundEngine.playPdaBeep();
      }
      if (e.code === kb.aim) {
        state.aiming = !state.aiming;
      }
      if (e.code === kb.weapon1) {
        state.activeSlot = 'pistol';
        state.reloading = false;
        rebuildWeaponViewModel(propsRef.current.equippedWeapons.pistol);
      }
      if (e.code === kb.weapon2 && propsRef.current.equippedWeapons.primary) {
        state.activeSlot = 'primary';
        state.reloading = false;
        rebuildWeaponViewModel(propsRef.current.equippedWeapons.primary);
      }
      if (e.code === kb.weapon3 && propsRef.current.equippedWeapons.axe) {
        state.activeSlot = 'axe';
        state.reloading = false;
        state.aiming = false;
        rebuildWeaponViewModel(propsRef.current.equippedWeapons.axe);
      }
      if (e.code === kb.jump && state.grounded) {
        state.playerVelY = 5.8;
        state.grounded = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      soundEngine.unlock();
      if (propsRef.current.modalOpen) return;

      if (state.phase === 'cutscene_battle' && e.button === 0) {
        fireWeapon();
        return;
      }

      if (state.phase !== 'playing') return;
      if (propsRef.current.controlMode === 'mobile') return;

      if (!state.pointerLocked) {
        try {
          renderer.domElement.requestPointerLock?.();
        } catch {
          // PointerLock may be blocked in some embedded contexts; drag-look handles fallback smoothly
        }
        state.draggingLook = true;
        state.lastMouseX = e.clientX;
        state.lastMouseY = e.clientY;
      }

      if (e.button === 0) {
        state.firingMouseDown = true;
        fireWeapon();
      } else if (e.button === 2) {
        state.aiming = true;
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      state.draggingLook = false;
      if (e.button === 0) state.firingMouseDown = false;
      if (e.button === 2) state.aiming = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (propsRef.current.modalOpen) return;
      if (state.phase !== 'playing' && state.phase !== 'cutscene_battle') return;
      if (propsRef.current.controlMode === 'mobile') return;

      if (state.pointerLocked || state.draggingLook) {
        const dx =
          state.pointerLocked || e.movementX !== 0
            ? e.movementX
            : e.clientX - state.lastMouseX;
        const dy =
          state.pointerLocked || e.movementY !== 0
            ? e.movementY
            : e.clientY - state.lastMouseY;
        state.lastMouseX = e.clientX;
        state.lastMouseY = e.clientY;

        const sens = (state.aiming ? 0.0013 : 0.0024) * propsRef.current.mouseSensitivity;
        state.yaw -= dx * sens;
        state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch - dy * sens));
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (propsRef.current.modalOpen || state.phase !== 'playing') return;
      if (propsRef.current.controlMode !== 'pc') return;
      if (Math.abs(e.deltaY) < 4) return;
      const eq = propsRef.current.equippedWeapons;
      const slots: ('pistol' | 'primary' | 'axe')[] = ['pistol'];
      if (eq.primary) slots.push('primary');
      if (eq.axe) slots.push('axe');
      if (slots.length <= 1) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const curIdx = Math.max(0, slots.indexOf(state.activeSlot));
      state.activeSlot = slots[(curIdx + dir + slots.length) % slots.length];
      state.reloading = false;
      state.aiming = false;
      rebuildWeaponViewModel(getActiveWeaponId());
    };

    const onPointerLockChange = () => {
      state.pointerLocked = document.pointerLockElement === renderer.domElement;
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Initialize default weapon model & initial season visuals
    rebuildWeaponViewModel(propsRef.current.equippedWeapons.pistol);
    applySeasonVisuals(
      propsRef.current.season,
      propsRef.current.inventory.some((i) => i.itemId === 'axe_tool')
    );

    // =========================================================
    // GAME LOOP
    // =========================================================
    let frameId = 0;
    let lastTime = performance.now();
    let hudEmitTimer = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Decay timers
      state.fireCooldown = Math.max(0, state.fireCooldown - dt);
      state.hitMarkerTimer = Math.max(0, state.hitMarkerTimer - dt);
      state.damageFlash = Math.max(0, state.damageFlash - dt * 1.6);
      state.recoilKick = THREE.MathUtils.damp(state.recoilKick, 0, 12, dt);

      if (state.toastTimer > 0) {
        state.toastTimer -= dt;
        if (state.toastTimer <= 0) state.toastMessage = null;
      }

      if (state.muzzleTimer > 0 && weaponViewModel) {
        state.muzzleTimer -= dt;
        (weaponViewModel.muzzle.material as THREE.MeshBasicMaterial).opacity =
          state.muzzleTimer > 0 ? 0.9 : 0;
        weaponViewModel.muzzle.rotation.z += dt * 25;
      }

      // === CUTSCENE UPDATE ===
      if (state.phase === 'cutscene_battle') {
        state.cutsceneTimer += dt;
        world.heli.mainRotor.rotation.y += dt * 26;
        world.heli.tailRotor.rotation.x += dt * 32;
        // Helicopter descends toward extraction point
        world.heli.group.position.y = THREE.MathUtils.damp(world.heli.group.position.y, 6.5, 0.45, dt);
        world.heli.group.position.z = THREE.MathUtils.damp(world.heli.group.position.z, -14, 0.35, dt);

        // Monolith enemies fire back
        world.cutsceneEnemies.forEach((e) => {
          if (e.dead) return;
          e.fireCooldown -= dt;
          if (e.fireCooldown <= 0) {
            e.fireCooldown = 0.9 + Math.random() * 1.4;
            const origin = e.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
            const target = new THREE.Vector3((Math.random() - 0.5) * 3, 1.2 + Math.random(), 0);
            spawnTracer(origin, target, 0x38bdf8);
          }
        });

        if (state.firingMouseDown && !propsRef.current.modalOpen) {
          fireWeapon();
        }

        camera.position.copy(state.playerPos);
        camera.rotation.set(state.pitch + state.recoilKick, state.yaw, 0);

        if (state.cutsceneTimer > 9.0) {
          state.phase = 'cutscene_heli';
          state.cutsceneTimer = 0;
          weaponRig.visible = false;
          soundEngine.startHelicopterRotor();
          state.cutsceneSubtitle =
            'Пилот: «Все на борту! Уходим на Кордон! Держитесь крепче, пролетаем над деревней...»';
          propsRef.current.onStateSync({ phase: 'cutscene_heli' });
        }
      } else if (state.phase === 'cutscene_heli') {
        state.cutsceneTimer += dt;
        world.heli.mainRotor.rotation.y += dt * 32;
        world.heli.tailRotor.rotation.x += dt * 38;

        // Helicopter climbs & flies forward
        world.heli.group.position.y = 10 + Math.sin(state.cutsceneTimer * 1.2) * 0.6;
        world.heli.group.position.z -= dt * 11;
        // Camera rides inside helicopter door looking out at the ruins
        camera.position.set(
          world.heli.group.position.x + 1.1,
          world.heli.group.position.y + 1.2,
          world.heli.group.position.z + 0.5
        );
        camera.rotation.set(
          -0.25 + Math.sin(state.cutsceneTimer * 4) * 0.015,
          -0.5 + Math.sin(state.cutsceneTimer * 0.5) * 0.15,
          Math.sin(state.cutsceneTimer * 2) * 0.03
        );

        if (state.cutsceneTimer > 5.2) {
          state.phase = 'cutscene_crash';
          state.cutsceneTimer = 0;
          world.cutsceneMissile.visible = true;
          world.cutsceneMissile.position.set(
            world.heli.group.position.x - 16,
            1.5,
            world.heli.group.position.z - 12
          );
          state.cutsceneSubtitle =
            'Пилот: «ПУСК С ЗЕМЛИ! СПОЛОХИ ПО ПРАВОМУ БОРТУ! НАС ПОДБИЛИ!»';
          propsRef.current.onStateSync({ phase: 'cutscene_crash' });
        }
      } else if (state.phase === 'cutscene_crash') {
        state.cutsceneTimer += dt;
        world.heli.mainRotor.rotation.y += dt * 16;

        if (state.cutsceneTimer < 1.1) {
          // RPG flies into helicopter
          const t = state.cutsceneTimer / 1.1;
          world.cutsceneMissile.position.lerp(world.heli.group.position, Math.min(1, dt * 8));
          world.cutsceneMissile.lookAt(world.heli.group.position);
          if (t > 0.92) {
            world.cutsceneMissile.visible = false;
            soundEngine.playExplosion();
            world.cutsceneExplosionLight.position.copy(world.heli.group.position);
            world.cutsceneExplosionLight.intensity = 45;
            state.damageFlash = 1.0;
            state.cutsceneSubtitle = 'Связь потеряна... Темнота...';
          }
        } else {
          // Helicopter spins and crashes
          world.cutsceneExplosionLight.intensity = Math.max(0, world.cutsceneExplosionLight.intensity - dt * 18);
          world.heli.group.position.y = Math.max(1.5, world.heli.group.position.y - dt * 5.2);
          world.heli.group.rotation.y += dt * 3.6;
          world.heli.group.rotation.z += dt * 0.85;
        }

        camera.position.set(
          world.heli.group.position.x + 0.9,
          world.heli.group.position.y + 1.0,
          world.heli.group.position.z + 0.4
        );
        camera.rotation.set(
          -0.2 + Math.sin(state.cutsceneTimer * 18) * 0.12,
          world.heli.group.rotation.y * 0.6,
          world.heli.group.rotation.z
        );

        if (state.cutsceneTimer > 4.2) {
          enterBunkerFromCutscene();
        }
      } else if (state.phase === 'cutscene_wakeup') {
        state.cutsceneTimer += dt;
        // Sway bunker lamp
        world.bunkerLampPivot.rotation.z = Math.sin(now * 0.0018) * 0.06;

        const t = Math.min(1, state.cutsceneTimer / 3.8);
        state.playerPos.x = THREE.MathUtils.damp(state.playerPos.x, 0, 1.8, dt);
        state.playerPos.y = THREE.MathUtils.damp(state.playerPos.y, 1.65, 2.0, dt);
        state.playerPos.z = THREE.MathUtils.damp(state.playerPos.z, 0.8, 1.8, dt);
        state.yaw = THREE.MathUtils.damp(state.yaw, 0, 2.2, dt);
        state.pitch = THREE.MathUtils.damp(state.pitch, 0, 2.2, dt);

        camera.position.copy(state.playerPos);
        camera.rotation.set(state.pitch, state.yaw, (1 - t) * 0.28);

        if (state.cutsceneTimer > 4.0) {
          state.phase = 'playing';
          propsRef.current.onStateSync({ phase: 'playing', location: 'bunker', hp: 100 });
        }
      }

      // === ACTIVE PLAYING UPDATE ===
      if (state.phase === 'playing') {
        // Winter fireplace heat decay & extinguishing at 0%
        if (!propsRef.current.modalOpen && propsRef.current.season === 'winter') {
          if (!state.fireplaceExtinguished) {
            state.fireplaceHeat = Math.max(0, state.fireplaceHeat - 0.115 * dt);
            if (state.fireplaceHeat < 65) {
              state.fireplace100RewardAvailable = true;
            }
            if (state.fireplaceHeat > 30) {
              state.fireplaceLowWarned = false;
            } else if (state.fireplaceHeat > 0 && state.fireplaceHeat <= 20 && !state.fireplaceLowWarned) {
              state.fireplaceLowWarned = true;
              const curLang = propsRef.current.language;
              showToast(
                curLang === 'en'
                  ? 'Fireplace fire is fading (<20%)! Add wood soon!'
                  : curLang === 'uk'
                  ? 'Вогонь у каміні згасає (<20%)! Підкиньте дров!'
                  : 'Огонь в камине затухает (<20%)! Срочно подбросьте дров!'
              );
            }
            if (state.fireplaceHeat <= 0) {
              state.fireplaceHeat = 0;
              state.fireplaceExtinguished = true;
              soundEngine.playAnomalyBeep(190);
              const curLang = propsRef.current.language;
              showToast(
                curLang === 'en'
                  ? 'Fireplace went out completely (0%)! Sidorovich no longer pays for firewood.'
                  : curLang === 'uk'
                  ? 'Камін повністю згас (0%)! Гроші за дрова більше не нараховуються.'
                  : 'Камин полностью потух (0%)! Деньги за дрова больше не начисляются.'
              );
            }
          }
        }

        // Sway bunker lamp & animate winter fireplace
        if (state.location === 'bunker') {
          world.bunkerLampPivot.rotation.z = Math.sin(now * 0.0018) * 0.05;
          if (world.bunkerFireplace.group.visible) {
            if (state.fireplaceExtinguished || state.fireplaceHeat <= 0) {
              world.bunkerFireplace.light.intensity = 0;
              world.bunkerFireplace.emberMat.emissiveIntensity = 0;
              world.bunkerFireplace.flames.forEach((fm) => {
                fm.visible = false;
              });
            } else {
              state.fireplaceFlareTimer = Math.max(0, state.fireplaceFlareTimer - dt);
              const flareBoost = state.fireplaceFlareTimer > 0 ? 1.5 : 1.0;
              const heatRatio = Math.max(0.08, state.fireplaceHeat / 100);
              const heatIntensity = 0.28 + heatRatio * 1.15;
              const flameScaleBase = 0.35 + heatRatio * 0.78;
              world.bunkerFireplace.light.intensity =
                (12 + Math.sin(now * 0.014) * 2.2 + Math.cos(now * 0.029) * 1.4) *
                heatIntensity *
                flareBoost;
              world.bunkerFireplace.emberMat.emissiveIntensity =
                (1.35 + Math.sin(now * 0.011) * 0.35) * heatIntensity * flareBoost;
              world.bunkerFireplace.flames.forEach((fm, fi) => {
                fm.visible = true;
                const s =
                  (0.86 + Math.sin(now * 0.02 + fi * 2.1) * 0.24) * flameScaleBase * flareBoost;
                fm.scale.set(flameScaleBase, s, flameScaleBase);
                fm.rotation.y += dt * (fi % 2 === 0 ? 1.9 : -1.5);
              });
            }
          }
        }

        // Reload timer
        if (state.reloading) {
          state.reloadTimer -= dt;
          if (state.reloadTimer <= 0) {
            state.reloading = false;
            const wid = getActiveWeaponId();
            const wdef = ITEM_CATALOG[wid]?.weapon;
            if (wdef) {
              const loaded = consumeAmmoFromInventory(wdef.ammoType, wdef.magSize - (state.magAmmoMap[wid] || 0));
              state.magAmmoMap[wid] = Math.min(wdef.magSize, (state.magAmmoMap[wid] || 0) + loaded);
            }
          }
        }

        // Auto-fire if holding LMB
        if (state.firingMouseDown && !propsRef.current.modalOpen) {
          const wid = getActiveWeaponId();
          if (ITEM_CATALOG[wid]?.weapon?.automatic) {
            fireWeapon();
          }
        }

        // Movement & Arrow-key camera look (paused when modal open)
        let targetVelX = 0;
        let targetVelZ = 0;
        let isMoving = false;
        let isSprinting = false;

        if (!propsRef.current.modalOpen) {
          // Smooth Arrow-key camera rotation for trackpad / keyboard comfort
          const turnRate = state.aiming ? 1.15 : 2.05;
          const pitchRate = state.aiming ? 0.85 : 1.35;
          if (keys['ArrowLeft']) state.yaw += turnRate * dt;
          if (keys['ArrowRight']) state.yaw -= turnRate * dt;
          if (keys['ArrowUp']) state.pitch = Math.min(1.35, state.pitch + pitchRate * dt);
          if (keys['ArrowDown']) state.pitch = Math.max(-1.35, state.pitch - pitchRate * dt);

          const kb = propsRef.current.keyBindings;
          const kbForward = (keys[kb.moveForward] ? 1 : 0) - (keys[kb.moveBackward] ? 1 : 0);
          const kbStrafe = (keys[kb.moveRight] ? 1 : 0) - (keys[kb.moveLeft] ? 1 : 0);
          const forward = Math.max(-1, Math.min(1, kbForward + state.virtualMoveY));
          const strafe = Math.max(-1, Math.min(1, kbStrafe + state.virtualMoveX));
          const sprintKeyDown =
            Boolean(keys[kb.sprint]) || (kb.sprint === 'ShiftLeft' && Boolean(keys['ShiftRight']));
          const wantsSprint =
            (sprintKeyDown || state.virtualSprint || state.sprintToggled) &&
            (forward > 0.1 || Math.abs(strafe) > 0.15) &&
            state.stamina > 6 &&
            !state.aiming &&
            !state.crouching;
          state.crouching = Boolean(
            keys[kb.crouch] || (kb.crouch === 'KeyC' && keys['ControlLeft'])
          );

          const artifactStaminaBonus = propsRef.current.inventory.reduce((acc, e) => {
            return acc + (ITEM_CATALOG[e.itemId]?.artifact?.staminaBonus || 0);
          }, 0);

          const hasFreedomExo = propsRef.current.equippedSuitId === 'suit_freedom_exo';
          const exoDrainMult = hasFreedomExo ? 0.65 : 1.0;

          let moveSpeed = state.crouching ? 3.1 : state.aiming ? 3.6 : 5.4;
          if (wantsSprint && (Math.abs(forward) > 0.05 || Math.abs(strafe) > 0.05)) {
            moveSpeed = 9.4;
            isSprinting = true;
            state.stamina = Math.max(
              0,
              state.stamina - dt * ((14 * exoDrainMult) / (1 + artifactStaminaBonus))
            );
            if (state.stamina <= 1) state.sprintToggled = false;
          } else {
            state.stamina = Math.min(100, state.stamina + dt * (15 + artifactStaminaBonus * 12));
          }
          state.isSprinting = isSprinting;

          if (Math.abs(forward) > 0.05 || Math.abs(strafe) > 0.05) {
            isMoving = true;
            const sinY = Math.sin(state.yaw);
            const cosY = Math.cos(state.yaw);
            // Forward vector is (-sinY, -cosY), Right vector is (cosY, -sinY)
            let mx = -sinY * forward + cosY * strafe;
            let mz = -cosY * forward - sinY * strafe;
            const len = Math.hypot(mx, mz) || 1;
            const mag = Math.min(1, Math.hypot(forward, strafe));
            mx = (mx / len) * mag;
            mz = (mz / len) * mag;
            targetVelX = mx * moveSpeed;
            targetVelZ = mz * moveSpeed;

            state.walkBob += dt * (isSprinting ? 15 : 9);
            state.footstepTimer -= dt;
            if (state.footstepTimer <= 0 && state.grounded) {
              state.footstepTimer = isSprinting ? 0.3 : 0.48;
              soundEngine.playFootstep();
            }
          }
        } else {
          state.isSprinting = false;
        }

        // Responsive velocity damping for natural FPS movement
        state.velX = THREE.MathUtils.damp(state.velX, targetVelX, isMoving ? 15 : 12, dt);
        state.velZ = THREE.MathUtils.damp(state.velZ, targetVelZ, isMoving ? 15 : 12, dt);
        state.playerPos.x += state.velX * dt;
        state.playerPos.z += state.velZ * dt;

        // Gravity & crouch height
        const targetEyeY = state.crouching ? 1.05 : 1.65;
        if (!state.grounded) {
          state.playerVelY -= 16 * dt;
          state.playerPos.y += state.playerVelY * dt;
          if (state.playerPos.y <= targetEyeY) {
            state.playerPos.y = targetEyeY;
            state.playerVelY = 0;
            state.grounded = true;
          }
        } else {
          state.playerPos.y = THREE.MathUtils.damp(state.playerPos.y, targetEyeY, 12, dt);
        }

        // Collisions & World Bounds
        if (state.location === 'bunker') {
          resolveAABBCollision(state.playerPos, 0.42, world.bunkerColliders);
          if (world.bunkerFireplace.group.visible) {
            resolveAABBCollision(state.playerPos, 0.42, [world.bunkerFireplaceCollider]);
          }
        } else if (state.location === 'forest') {
          resolveAABBCollision(state.playerPos, 0.45, world.forestColliders);
          state.playerPos.x = Math.max(-54, Math.min(54, state.playerPos.x));
          state.playerPos.z = Math.max(-54, Math.min(19, state.playerPos.z));

          const snapX = Math.round(state.playerPos.x / 4) * 4;
          const snapZ = Math.round(state.playerPos.z / 4) * 4;
          sunLight.target.position.set(snapX, 0, snapZ);
          sunLight.position.set(snapX + 45, 75, snapZ + 25);
        } else {
          resolveAABBCollision(state.playerPos, 0.45, world.zoneColliders);
          if (propsRef.current.season === 'winter') {
            resolveAABBCollision(state.playerPos, 0.45, [
              world.zoneForestCarCollider,
              world.zoneForestSignCollider,
            ]);
          }
          // Natural perimeter boundary (soft clamp inside outer tree hills)
          state.playerPos.x = Math.max(-ZONE_BOUNDS.clampX, Math.min(ZONE_BOUNDS.clampX, state.playerPos.x));
          state.playerPos.z = Math.max(ZONE_BOUNDS.clampMinZ, Math.min(ZONE_BOUNDS.clampMaxZ, state.playerPos.z));

          // Keep directional shadow frustum centered around player across large open map
          const snapX = Math.round(state.playerPos.x / 4) * 4;
          const snapZ = Math.round(state.playerPos.z / 4) * 4;
          sunLight.target.position.set(snapX, 0, snapZ);
          sunLight.position.set(snapX + 45, 75, snapZ + 25);
        }

        // Camera position + subtle walk bob + Emission tremor + ADS/Sprint FOV zoom
        const bobOffset = state.grounded ? Math.sin(state.walkBob) * 0.032 : 0;
        const emissionTremor =
          state.emissionPhase === 'active' && !state.emissionSheltered
            ? Math.sin(now * 0.045) * 0.018
            : 0;
        camera.position.set(
          state.playerPos.x + emissionTremor,
          state.playerPos.y + bobOffset,
          state.playerPos.z
        );
        camera.rotation.set(state.pitch + state.recoilKick, state.yaw, emissionTremor * 0.6);

        const wid = getActiveWeaponId();
        const wdef = ITEM_CATALOG[wid]?.weapon;
        const targetFov = state.aiming && wdef?.zoomFov ? wdef.zoomFov : state.isSprinting ? 78 : 72;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 14, dt);
          camera.updateProjectionMatrix();
        }

        // Weapon rig ADS, sway & axe chop swing
        if (state.axeSwingTimer > 0) {
          state.axeSwingTimer = Math.max(0, state.axeSwingTimer - dt);
        }
        if (weaponViewModel) {
          const isAxe = currentWeaponStyle === 'axe';
          const isChainsaw = currentWeaponStyle === 'chainsaw';
          const isAimingGun = state.aiming && !isAxe && !isChainsaw;
          const swingDuration = isChainsaw ? 0.32 : 0.38;
          const swingPhase =
            (isAxe || isChainsaw) && state.axeSwingTimer > 0
              ? 1 - state.axeSwingTimer / swingDuration
              : 0;
          const swingSin = Math.sin(swingPhase * Math.PI);
          const sawJitter = isChainsaw ? Math.sin(now * 0.048) * (state.axeSwingTimer > 0 ? 0.006 : 0.0018) : 0;
          const targetX = isAimingGun
            ? 0.0
            : isChainsaw
            ? 0.24 - swingSin * 0.12 + sawJitter
            : isAxe
            ? 0.25 - swingSin * 0.14
            : 0.22;
          const targetY = isAimingGun
            ? -0.135
            : -0.2 + Math.abs(Math.sin(state.walkBob)) * 0.01 - swingSin * (isChainsaw ? 0.04 : 0.08) + sawJitter;
          const targetZ = isAimingGun
            ? -0.28
            : -0.36 + state.recoilKick * 0.45 - swingSin * (isChainsaw ? 0.22 : 0.14);
          weaponViewModel.group.position.x = THREE.MathUtils.damp(weaponViewModel.group.position.x, targetX, 16, dt);
          weaponViewModel.group.position.y = THREE.MathUtils.damp(weaponViewModel.group.position.y, targetY, 16, dt);
          weaponViewModel.group.position.z = THREE.MathUtils.damp(weaponViewModel.group.position.z, targetZ, 16, dt);
          if (isChainsaw) {
            weaponViewModel.group.rotation.set(-0.22 * swingSin, 0.18 * swingSin, 0.34 * swingSin);
          } else if (isAxe) {
            weaponViewModel.group.rotation.set(-0.92 * swingSin, 0.36 * swingSin, 0.72 * swingSin);
          } else {
            weaponViewModel.group.rotation.set(0, 0, 0);
          }
        }

        // === INTERACTION DETECTION & AUTO BUNKER DOOR EXIT ===
        state.teleportCooldown = Math.max(0, state.teleportCooldown - dt);
        state.interactPrompt = null;
        state.interactActionType = null;
        state.interactTargetId = null;
        const interactKeyTag = `[${formatKeyCode(propsRef.current.keyBindings.interact)}]`;
        const lang = propsRef.current.language;

        if (state.location === 'bunker') {
          const dSid = Math.hypot(
            state.playerPos.x - world.sidorovichPos.x,
            state.playerPos.z - world.sidorovichPos.z
          );
          const dBed = Math.hypot(
            state.playerPos.x - world.bunkerBedPos.x,
            state.playerPos.z - world.bunkerBedPos.z
          );
          const dPaint = Math.hypot(
            state.playerPos.x - world.bunkerPaintingPos.x,
            state.playerPos.z - world.bunkerPaintingPos.z
          );
          const dLocker = Math.hypot(
            state.playerPos.x - world.bunkerLockerPos.x,
            state.playerPos.z - world.bunkerLockerPos.z
          );
          const dAxe = Math.hypot(
            state.playerPos.x - world.bunkerAxePos.x,
            state.playerPos.z - world.bunkerAxePos.z
          );
          const dFireplace = Math.hypot(
            state.playerPos.x - world.bunkerFireplacePos.x,
            state.playerPos.z - world.bunkerFireplacePos.z
          );
          const dDoor = Math.hypot(
            state.playerPos.x - world.bunkerExitPos.x,
            state.playerPos.z - world.bunkerExitPos.z
          );

          // Automatically teleport to outside Zone when approaching the bunker steel door
          if (
            state.teleportCooldown <= 0 &&
            Math.abs(state.playerPos.x) < 1.35 &&
            state.playerPos.z > 3.55
          ) {
            switchLocation('zone');
          } else if (dSid < 2.15) {
            state.interactPrompt =
              lang === 'en'
                ? `${interactKeyTag} Trade with Sidorovich`
                : lang === 'uk'
                ? `${interactKeyTag} Торгувати з Сидоровичем`
                : `${interactKeyTag} Торговать с Сидоровичем`;
            state.interactActionType = 'trader';
          } else if (dPaint < 1.85) {
            state.interactPrompt =
              lang === 'en'
                ? `${interactKeyTag} Inspect painting`
                : lang === 'uk'
                ? `${interactKeyTag} Оглянути картину`
                : `${interactKeyTag} Осмотреть картину`;
            state.interactActionType = 'painting';
          } else if (!world.bunkerLockerOpened && dLocker < 1.95) {
            const hasKey = propsRef.current.inventory.some(
              (i) => i.itemId === 'key_sidorovich_locker'
            );
            state.interactPrompt = hasKey
              ? lang === 'en'
                ? `${interactKeyTag} Unlock locker`
                : lang === 'uk'
                ? `${interactKeyTag} Відкрити шафку ключем`
                : `${interactKeyTag} Открыть шкафчик ключом`
              : lang === 'en'
              ? `${interactKeyTag} Locker (locked — key needed)`
              : lang === 'uk'
              ? `${interactKeyTag} Шафка (замкнено — потрібен ключ)`
              : `${interactKeyTag} Шкафчик (заперто — нужен ключ)`;
            state.interactActionType = 'locker';
          } else if (
            propsRef.current.season === 'winter' &&
            world.bunkerAxeGroup.visible &&
            dAxe < 1.9
          ) {
            state.interactPrompt =
              lang === 'en'
                ? `${interactKeyTag} Take woodcutter axe`
                : lang === 'uk'
                ? `${interactKeyTag} Взяти сокиру лісоруба`
                : `${interactKeyTag} Взять топор лесоруба`;
            state.interactActionType = 'axe_pickup';
          } else if (propsRef.current.season === 'winter' && dFireplace < 2.25) {
            const heatPct = Math.round(state.fireplaceHeat);
            const woodCount =
              propsRef.current.inventory.find((i) => i.itemId === 'wood_log')?.quantity || 0;
            if (state.fireplaceExtinguished) {
              state.interactPrompt =
                lang === 'en'
                  ? 'Fireplace out (0%) — payouts closed'
                  : lang === 'uk'
                  ? 'Камін повністю згас (0%) — виплати закрито'
                  : 'Камин полностью потух (0%) — выплаты закрыты';
            } else if (heatPct >= 100) {
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Fireplace (100% — fully heated)`
                  : lang === 'uk'
                  ? `${interactKeyTag} Камін (100% — повністю прогрітий)`
                  : `${interactKeyTag} Камин (100% — прогрет на максимум)`;
            } else if (woodCount > 0) {
              const targetPct = Math.min(100, heatPct + woodCount * 16);
              const bonusHint =
                targetPct >= 100 && state.fireplace100RewardAvailable ? ' + 3000 RU!' : '';
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Put logs (${woodCount} pcs, ${heatPct}%→${targetPct}%, +${woodCount * 350} RU${bonusHint})`
                  : lang === 'uk'
                  ? `${interactKeyTag} Підкинути дрова (${woodCount} шт., ${heatPct}%→${targetPct}%, +${woodCount * 350} RU${bonusHint})`
                  : `${interactKeyTag} Положить дрова (${woodCount} шт., ${heatPct}%→${targetPct}%, +${woodCount * 350} RU${bonusHint})`;
            } else {
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Fireplace (${heatPct}% · chop pines outside)`
                  : lang === 'uk'
                  ? `${interactKeyTag} Камін (${heatPct}% · нарубайте сосен зовні)`
                  : `${interactKeyTag} Камин (${heatPct}% · нарубите дров в Зоне/лесу)`;
            }
            state.interactActionType = 'fireplace';
          } else if (dBed < 2.1) {
            state.interactPrompt =
              state.timeOfDay === 'day'
                ? lang === 'en'
                  ? `${interactKeyTag} Sleep on cot (until night)`
                  : lang === 'uk'
                  ? `${interactKeyTag} Поспати на ліжку (до ночі)`
                  : `${interactKeyTag} Поспать на койке (до ночи)`
                : lang === 'en'
                ? `${interactKeyTag} Sleep on cot (until morning)`
                : lang === 'uk'
                ? `${interactKeyTag} Поспати на ліжку (до ранку)`
                : `${interactKeyTag} Поспать на койке (до утра)`;
            state.interactActionType = 'sleep';
          } else {
            // Check sheltered Rookie Village stalkers inside Sidorovich's bunker
            for (const st of world.stalkers) {
              if (st.dead || st.shelterState !== 'in_bunker') continue;
              const db = Math.hypot(
                state.playerPos.x - st.bunkerModel.group.position.x,
                state.playerPos.z - st.bunkerModel.group.position.z
              );
              if (db < 2.1) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Talk: ${st.def.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Поговорити: ${st.def.name}`
                    : `${interactKeyTag} Поговорить: ${st.def.name}`;
                state.interactActionType = 'stalker';
                state.interactTargetId = st.def.id;
                break;
              }
            }
            if (!state.interactPrompt && dDoor < 2.25) {
              state.interactPrompt =
                lang === 'en'
                  ? 'Walk up to door — exit to Zone'
                  : lang === 'uk'
                  ? 'Підійдіть до дверей — вихід у Зону'
                  : 'Подойдите к двери — выход в Зону';
              state.interactActionType = null;
            }
          }
        } else if (state.location === 'zone') {
          // Automatically enter Sidorovich's bunker when walking right up to the outside door
          const dHatch = Math.hypot(
            state.playerPos.x - world.zoneReturnBunkerPos.x,
            state.playerPos.z - world.zoneReturnBunkerPos.z
          );
          if (state.teleportCooldown <= 0 && dHatch < 1.65) {
            switchLocation('bunker');
          } else if (dHatch < 2.65) {
            state.interactPrompt =
              lang === 'en'
                ? 'Walk up to door — enter bunker'
                : lang === 'uk'
                ? 'Підійдіть до дверей — вхід у бункер'
                : 'Подойдите к двери — вход в бункер';
            state.interactActionType = null;
          }

          // Winter-only car parked near the "В ЛЕС" signpost outside the bunker
          if (!state.interactPrompt && propsRef.current.season === 'winter') {
            const dCar = Math.hypot(
              state.playerPos.x - world.zoneForestCarPos.x,
              state.playerPos.z - world.zoneForestCarPos.z
            );
            if (dCar < 3.45) {
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Get in car → Drive to Winter Forest`
                  : lang === 'uk'
                  ? `${interactKeyTag} Сісти в машину → Поїхати в зимовий ліс`
                  : `${interactKeyTag} Сесть в машину → Поехать в зимний лес`;
              state.interactActionType = 'car_to_forest';
            }
          }

          // Check dead corpses (killed stalkers & mutants/monolith) with remaining loot
          if (!state.interactPrompt) {
            let bestCorpseDist = 2.7;
            let bestCorpseId: string | null = null;
            let bestCorpseName = '';

            for (const st of world.stalkers) {
              if (!st.dead || st.loot.length === 0) continue;
              const pos = getStalkerZonePos(st);
              const d = Math.hypot(state.playerPos.x - pos.x, state.playerPos.z - pos.z);
              if (d < bestCorpseDist) {
                bestCorpseDist = d;
                bestCorpseId = st.def.id;
                bestCorpseName = st.def.name;
              }
            }
            for (const fu of world.factionUnits) {
              if (!fu.dead || fu.loot.length === 0) continue;
              const d = Math.hypot(
                state.playerPos.x - fu.group.position.x,
                state.playerPos.z - fu.group.position.z
              );
              if (d < bestCorpseDist) {
                bestCorpseDist = d;
                bestCorpseId = fu.id;
                bestCorpseName = fu.name;
              }
            }
            for (const m of world.mutants) {
              if (!m.dead || m.loot.length === 0) continue;
              if (Math.abs(state.playerPos.y - ((m.homeY || 0) + 1.65)) > 3.0) continue;
              const d = Math.hypot(
                state.playerPos.x - m.group.position.x,
                state.playerPos.z - m.group.position.z
              );
              if (d < bestCorpseDist) {
                bestCorpseDist = d;
                bestCorpseId = m.id;
                bestCorpseName =
                  m.type === 'bloodsucker'
                    ? 'Кровосос'
                    : m.type === 'snork'
                    ? 'Снорк'
                    : m.type === 'monolith'
                    ? m.hasGauss
                      ? 'Монолитовец в экзоскелете (Гаусс)'
                      : m.isExoskeleton
                      ? 'Монолитовец в экзоскелете'
                      : 'Монолитовец'
                    : 'Слепой пёс';
              }
            }

            if (bestCorpseId) {
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Loot corpse: ${bestCorpseName}`
                  : lang === 'uk'
                  ? `${interactKeyTag} Обшукати тіло: ${bestCorpseName}`
                  : `${interactKeyTag} Обыскать труп: ${bestCorpseName}`;
              state.interactActionType = 'corpse';
              state.interactTargetId = bestCorpseId;
            }
          }

          // Check living Faction Leaders (Duty / Freedom when non-hostile)
          if (!state.interactPrompt) {
            for (const fu of world.factionUnits) {
              if (
                fu.dead ||
                !FACTION_LEADERS.some((l) => l.id === fu.id) ||
                isFactionHostileToPlayer(fu.faction)
              ) {
                continue;
              }
              const dfu = Math.hypot(
                state.playerPos.x - fu.group.position.x,
                state.playerPos.z - fu.group.position.z
              );
              if (dfu < 2.9) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Talk: ${fu.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Поговорити: ${fu.name}`
                    : `${interactKeyTag} Поговорить: ${fu.name}`;
                state.interactActionType = 'faction_leader';
                state.interactTargetId = fu.id;
                break;
              }
            }
          }

          // Check allied faction members when player has joined Duty or Freedom
          if (!state.interactPrompt) {
            for (const fu of world.factionUnits) {
              if (
                fu.dead ||
                FACTION_LEADERS.some((l) => l.id === fu.id) ||
                !canTalkToFactionUnit(fu.faction)
              ) {
                continue;
              }
              const dfu = Math.hypot(
                state.playerPos.x - fu.group.position.x,
                state.playerPos.z - fu.group.position.z
              );
              if (dfu < 2.9) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Talk: ${fu.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Поговорити: ${fu.name}`
                    : `${interactKeyTag} Поговорить: ${fu.name}`;
                state.interactActionType = 'stalker';
                state.interactTargetId = fu.id;
                break;
              }
            }
          }

          // Check living friendly Stalkers in Zone (Village & Campfire)
          if (!state.interactPrompt) {
            for (const st of world.stalkers) {
              if (st.dead || st.shelterState === 'in_bunker') continue;
              const pos = getStalkerZonePos(st);
              const dst = Math.hypot(state.playerPos.x - pos.x, state.playerPos.z - pos.z);
              if (dst < 2.6) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Talk: ${st.def.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Поговорити: ${st.def.name}`
                    : `${interactKeyTag} Поговорить: ${st.def.name}`;
                state.interactActionType = 'stalker';
                state.interactTargetId = st.def.id;
                break;
              }
            }
          }

          // Check Unmarked Secret Painting Stash
          if (!state.interactPrompt && !world.secretPaintingStash.looted) {
            const dSec = Math.hypot(
              state.playerPos.x - world.secretPaintingStash.x,
              state.playerPos.z - world.secretPaintingStash.z
            );
            if (dSec < 2.5) {
              state.interactPrompt =
                lang === 'en'
                  ? `${interactKeyTag} Search unmarked stash`
                  : lang === 'uk'
                  ? `${interactKeyTag} Обшукати непримітну схованку`
                  : `${interactKeyTag} Обыскать неприметный тайник`;
              state.interactActionType = 'stash';
              state.interactTargetId = 'secret_painting_stash';
            }
          }

          // Check secret stashes
          if (!state.interactPrompt) {
            for (const st of world.stashes) {
              if (st.def.looted) continue;
              const ds = Math.hypot(state.playerPos.x - st.def.x, state.playerPos.z - st.def.z);
              if (ds < 2.6) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Search: ${st.def.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Обшукати: ${st.def.name}`
                    : `${interactKeyTag} Обыскать: ${st.def.name}`;
                state.interactActionType = 'stash';
                state.interactTargetId = st.def.id;
                break;
              }
            }
          }

          // Check artifacts
          if (!state.interactPrompt) {
            for (const art of world.artifacts) {
              if (art.collected) continue;
              const da = Math.hypot(state.playerPos.x - art.x, state.playerPos.z - art.z);
              if (da < 2.5) {
                state.interactPrompt =
                  lang === 'en'
                    ? `${interactKeyTag} Pick up: ${ITEM_CATALOG[art.itemId]?.name}`
                    : lang === 'uk'
                    ? `${interactKeyTag} Підібрати: ${ITEM_CATALOG[art.itemId]?.name}`
                    : `${interactKeyTag} Подобрать: ${ITEM_CATALOG[art.itemId]?.name}`;
                state.interactActionType = 'artifact';
                state.interactTargetId = art.id;
                break;
              }
            }
          }

          // Check sleeping roll near Rookie Campfire
          if (!state.interactPrompt) {
            const dSleep = Math.hypot(
              state.playerPos.x - world.zoneCampSleepPos.x,
              state.playerPos.z - world.zoneCampSleepPos.z
            );
            if (dSleep < 2.1) {
              state.interactPrompt =
                state.timeOfDay === 'day'
                  ? lang === 'en'
                    ? `${interactKeyTag} Sleep on bedroll (until night)`
                    : lang === 'uk'
                    ? `${interactKeyTag} Поспати на спальнику (до ночі)`
                    : `${interactKeyTag} Поспать на спальнике (до ночи)`
                  : lang === 'en'
                  ? `${interactKeyTag} Sleep on bedroll (until morning)`
                  : lang === 'uk'
                  ? `${interactKeyTag} Поспати на спальнику (до ранку)`
                  : `${interactKeyTag} Поспать на спальнике (до утра)`;
              state.interactActionType = 'sleep';
            }
          }
        } else if (state.location === 'forest') {
          const dRetCar = Math.hypot(
            state.playerPos.x - world.forestReturnCarPos.x,
            state.playerPos.z - world.forestReturnCarPos.z
          );
          if (dRetCar < 3.55) {
            state.interactPrompt =
              lang === 'en'
                ? `${interactKeyTag} Get in car → Return to Cordon`
                : lang === 'uk'
                ? `${interactKeyTag} Сісти в машину → Повернутися в Кордон`
                : `${interactKeyTag} Сесть в машину → Вернуться в Кордон`;
            state.interactActionType = 'car_to_zone';
          }
        }

        // === EMISSION (ВЫБРОС) CYCLE & ZONE-WIDE BUNKER EVACUATION ===
        state.emissionSheltered =
          state.location === 'bunker' ||
          isPointInsideIntactHouse(state.playerPos.x, state.playerPos.z, world.intactHouseBounds);

        if (!propsRef.current.modalOpen) {
          if (state.emissionPhase === 'idle') {
            if (state.hasVisitedZone) {
              state.emissionCountdown -= dt;
              if (state.emissionCountdown <= 0) {
                state.emissionPhase = 'warning';
                state.emissionPhaseTimer = 22;
                state.emissionFlashTimer = 6.5;
                soundEngine.playEmissionWarning();
                showToast(
                  lang === 'en'
                    ? 'WARNING! Emission approaching! Everyone is taking shelter in their bunkers!'
                    : lang === 'uk'
                    ? 'УВАГА! Наближається Викид! Усі ховаються по своїх бункерах!'
                    : 'ВНИМАНИЕ! Приближается Выброс! Все укрываются по своим бункерам!'
                );
                world.campfire.activeLine = null;
                world.stalkers.forEach((st, idx) => {
                  if (st.dead) return;
                  st.activeProp = 'none';
                  st.model.props.guitar.visible = false;
                  st.model.props.sausage.visible = false;
                  st.model.props.bread.visible = false;
                  st.model.props.vodka.visible = false;
                  if (st.shelterState === 'at_post' || st.shelterState === 'returning') {
                    if (st.shelterState === 'at_post' && st.def.isCampfire) {
                      st.model.group.visible = false;
                      st.walkModel.group.position.set(st.def.x, 0, st.def.z);
                      st.walkModel.group.visible = true;
                      st.campAvoidDone = false;
                    } else if (st.def.isCampfire) {
                      const dCamp = Math.hypot(
                        st.walkModel.group.position.x - world.campfire.pos.x,
                        st.walkModel.group.position.z - world.campfire.pos.z
                      );
                      st.campAvoidDone = dCamp > 2.35;
                    } else {
                      st.campAvoidDone = true;
                    }
                    st.shelterState = 'going_to_bunker';
                    st.exitDelay = idx * 0.35;
                  }
                });
                world.factionUnits.forEach((fu) => {
                  if (fu.dead || fu.shelterWaypoints.length === 0) return;
                  if (fu.shelterState === 'at_post') {
                    fu.shelterState = 'going_to_bunker';
                    fu.shelterStep = 0;
                  } else if (fu.shelterState === 'returning') {
                    fu.shelterStep = Math.max(
                      0,
                      fu.shelterWaypoints.length - 1 - fu.shelterStep
                    );
                    fu.shelterState = 'going_to_bunker';
                  }
                });
                world.mutants.forEach((m) => {
                  if (m.dead || m.type !== 'monolith' || m.shelterWaypoints.length === 0) return;
                  if (m.shelterState === 'at_post') {
                    m.shelterState = 'going_to_bunker';
                    m.shelterStep = 0;
                  } else if (m.shelterState === 'returning') {
                    m.shelterStep = Math.max(
                      0,
                      m.shelterWaypoints.length - 1 - m.shelterStep
                    );
                    m.shelterState = 'going_to_bunker';
                  }
                });
              }
            }
          } else if (state.emissionPhase === 'warning') {
            state.emissionPhaseTimer -= dt;
            state.emissionFlashTimer -= dt;
            if (state.emissionFlashTimer <= 0) {
              state.emissionFlashTimer = 6.5;
              soundEngine.playEmissionWarning();
            }
            if (state.emissionPhaseTimer <= 0) {
              state.emissionPhase = 'active';
              state.emissionPhaseTimer = 18;
              state.emissionSurgeTimer = 0.25;
              state.emissionFlashTimer = 0.35;
              soundEngine.playEmissionSurge();
              showToast(
                lang === 'en'
                  ? 'EMISSION ACTIVE! Take cover in a bunker immediately!'
                  : lang === 'uk'
                  ? 'ВИКИД ПОЧАВСЯ! Негайно сховайтесь у бункері!'
                  : 'ВЫБРОС НАЧАЛСЯ! Срочно укройтесь в бункере!'
              );
            }
          } else if (state.emissionPhase === 'active') {
            state.emissionPhaseTimer -= dt;
            state.emissionSurgeTimer -= dt;
            state.emissionFlashTimer = Math.max(0, state.emissionFlashTimer - dt);
            if (state.emissionSurgeTimer <= 0) {
              state.emissionSurgeTimer = 2.5 + Math.random() * 2.1;
              state.emissionFlashTimer = 0.3;
              soundEngine.playEmissionSurge();
            }
            if (state.location === 'zone' && !state.emissionSheltered) {
              const suit = ITEM_CATALOG[propsRef.current.equippedSuitId]?.suit;
              const radRes = suit?.radResist || 0.1;
              state.hp -= 7.5 * (1 - radRes * 0.35) * dt;
              state.radiation = Math.min(100, state.radiation + 3.2 * (1 - radRes * 0.4) * dt);
              state.damageFlash = Math.max(state.damageFlash, 0.26);
            }
            if (state.emissionPhaseTimer <= 0) {
              state.emissionPhase = 'idle';
              state.emissionCountdown = 120 + Math.random() * 50;
              applyZoneLighting();
              soundEngine.playPdaBeep();
              showToast(
                lang === 'en'
                  ? 'Emission ended. Stalkers and squads are returning to their posts.'
                  : lang === 'uk'
                  ? 'Викид закінчився. Усі виходять із бункерів у своїх справах.'
                  : 'Выброс закончился. Все выходят из бункеров по своим делам.'
              );
              world.stalkers.forEach((st, idx) => {
                if (st.dead) return;
                st.returnStage = 0;
                if (st.shelterState === 'in_bunker') {
                  st.exitDelay = 0.6 + idx * 0.85;
                } else if (st.shelterState === 'going_to_bunker') {
                  st.shelterState = 'returning';
                }
              });
              const exitCountByFaction: Record<FactionUnitKind, number> = {
                duty: 0,
                freedom: 0,
                bandit: 0,
                merc: 0,
              };
              world.factionUnits.forEach((fu) => {
                if (fu.dead) return;
                if (fu.shelterState === 'in_bunker') {
                  const localIdx = exitCountByFaction[fu.faction]++;
                  fu.shelterExitDelay = 0.55 + localIdx * 0.75;
                } else if (fu.shelterState === 'going_to_bunker') {
                  fu.shelterStep = Math.max(0, fu.returnWaypoints.length - 1 - fu.shelterStep);
                  fu.shelterState = 'returning';
                }
              });
              let monoExitIdx = 0;
              world.mutants.forEach((m) => {
                if (m.dead || m.type !== 'monolith') return;
                if (m.shelterState === 'in_bunker') {
                  m.shelterExitDelay = 0.55 + monoExitIdx++ * 0.75;
                } else if (m.shelterState === 'going_to_bunker') {
                  m.shelterStep = Math.max(0, m.returnWaypoints.length - 1 - m.shelterStep);
                  m.shelterState = 'returning';
                }
              });
            }
          }
        }

        // Dynamic Emission sky / fog / sunlight tint in Zone
        if (state.location === 'zone' && state.emissionPhase !== 'idle') {
          if (state.emissionPhase === 'warning') {
            scene.background = new THREE.Color(0x3a2028);
            scene.fog = new THREE.FogExp2(0x2d1822, 0.012);
            sunLight.color.setHex(0xff7e5c);
            sunLight.intensity = 0.72;
            hemiLight.color.setHex(0x6e404e);
            hemiLight.intensity = 0.48;
          } else {
            const flash = state.emissionFlashTimer > 0;
            scene.background = new THREE.Color(flash ? 0xa32952 : 0x4b0f22);
            scene.fog = new THREE.FogExp2(flash ? 0x7a1c3b : 0x360b19, 0.017);
            sunLight.color.setHex(flash ? 0xff9ec4 : 0xd94670);
            sunLight.intensity = flash ? 1.75 : 0.6;
            hemiLight.color.setHex(flash ? 0x99335c : 0x4d172c);
            hemiLight.intensity = flash ? 0.9 : 0.42;
          }
        }

        // Rookie Village Stalkers Evacuation & Return AI (runs in both Zone & Bunker!)
        world.stalkers.forEach((st, sIdx) => {
          if (st.dead) {
            const deadGrp = st.model.group;
            deadGrp.rotation.x = THREE.MathUtils.damp(deadGrp.rotation.x, -Math.PI / 2, 8, dt);
            deadGrp.position.y = THREE.MathUtils.damp(deadGrp.position.y, 0.2, 8, dt);
            return;
          }

          // Safe outer approach coordinate outside the campfire ring along the stalker's seat ray
          let outerX = st.def.x;
          let outerZ = st.def.z;
          if (st.def.isCampfire) {
            const rx = st.def.x - world.campfire.pos.x;
            const rz = st.def.z - world.campfire.pos.z;
            const rLen = Math.hypot(rx, rz) || 1;
            outerX = world.campfire.pos.x + (rx / rLen) * 2.75;
            outerZ = world.campfire.pos.z + (rz / rLen) * 2.75;
          }

          if (st.shelterState === 'going_to_bunker') {
            const entryX = ((sIdx % 3) - 1) * 0.45;
            const entryZ = 4.95;
            const runSpeed = state.emissionPhase === 'active' ? 6.6 : 5.4;

            if (st.def.isCampfire && !st.campAvoidDone) {
              const dxOut = outerX - st.walkModel.group.position.x;
              const dzOut = outerZ - st.walkModel.group.position.z;
              const dOut = Math.hypot(dxOut, dzOut);
              if (dOut < 0.45) {
                st.campAvoidDone = true;
              } else {
                st.walkModel.group.lookAt(outerX, 0, outerZ);
                moveEntityWithCollision(
                  st.walkModel.group.position,
                  (dxOut / dOut) * runSpeed * dt,
                  (dzOut / dOut) * runSpeed * dt,
                  0.34,
                  world.zoneColliders
                );
                const wave = Math.sin(now * 0.015 + sIdx) * 0.55;
                st.walkModel.armL.rotation.x = wave;
                st.walkModel.armR.rotation.x = -wave;
                st.walkModel.legL.rotation.x = -wave;
                st.walkModel.legR.rotation.x = wave;
                return;
              }
            }

            const distToEntry = Math.hypot(
              entryX - st.walkModel.group.position.x,
              entryZ - st.walkModel.group.position.z
            );
            if (distToEntry < 1.3) {
              st.shelterState = 'in_bunker';
              st.model.group.visible = false;
              st.walkModel.group.visible = false;
              st.bunkerModel.group.position.set(st.bunkerPos.x, 0, st.bunkerPos.z);
              st.bunkerModel.group.lookAt(0, 0, -1.2);
              st.bunkerModel.group.visible = true;
            } else {
              const steer = steerAroundCampfire(
                st.walkModel.group.position.x,
                st.walkModel.group.position.z,
                entryX,
                entryZ,
                2.5
              );
              const dx = steer.x - st.walkModel.group.position.x;
              const dz = steer.z - st.walkModel.group.position.z;
              const dist = Math.hypot(dx, dz) || 1;
              st.walkModel.group.lookAt(steer.x, 0, steer.z);
              moveEntityWithCollision(
                st.walkModel.group.position,
                (dx / dist) * runSpeed * dt,
                (dz / dist) * runSpeed * dt,
                0.34,
                world.zoneColliders
              );
              const wave = Math.sin(now * 0.015 + sIdx) * 0.55;
              st.walkModel.armL.rotation.x = wave;
              st.walkModel.armR.rotation.x = -wave;
              st.walkModel.legL.rotation.x = -wave;
              st.walkModel.legR.rotation.x = wave;
            }
          } else if (st.shelterState === 'in_bunker') {
            st.bunkerModel.head.rotation.y = Math.sin(now * 0.0014 + sIdx * 1.7) * 0.14;
            if (state.emissionPhase === 'idle') {
              st.exitDelay -= dt;
              if (st.exitDelay <= 0) {
                const doorX = 0;
                const doorZ = 4.15;
                const dx = doorX - st.bunkerModel.group.position.x;
                const dz = doorZ - st.bunkerModel.group.position.z;
                const dist = Math.hypot(dx, dz);
                if (dist < 0.72) {
                  st.bunkerModel.group.visible = false;
                  st.shelterState = 'returning';
                  st.returnStage = 0;
                  st.walkModel.group.position.set(((sIdx % 3) - 1) * 0.55, 0, 4.65);
                  st.walkModel.group.visible = true;
                  if (!st.def.isCampfire) st.model.group.visible = true;
                } else {
                  st.bunkerModel.group.lookAt(doorX, 0, doorZ);
                  moveEntityWithCollision(
                    st.bunkerModel.group.position,
                    (dx / dist) * 2.8 * dt,
                    (dz / dist) * 2.8 * dt,
                    0.32,
                    world.bunkerColliders
                  );
                  const wave = Math.sin(now * 0.011 + sIdx) * 0.35;
                  st.bunkerModel.armL.rotation.x = wave;
                  st.bunkerModel.armR.rotation.x = -wave;
                  st.bunkerModel.legL.rotation.x = -wave;
                  st.bunkerModel.legR.rotation.x = wave;
                }
              }
            } else {
              st.bunkerModel.armL.rotation.x = THREE.MathUtils.damp(st.bunkerModel.armL.rotation.x, 0, 8, dt);
              st.bunkerModel.armR.rotation.x = THREE.MathUtils.damp(st.bunkerModel.armR.rotation.x, 0, 8, dt);
              st.bunkerModel.legL.rotation.x = THREE.MathUtils.damp(st.bunkerModel.legL.rotation.x, 0, 8, dt);
              st.bunkerModel.legR.rotation.x = THREE.MathUtils.damp(st.bunkerModel.legR.rotation.x, 0, 8, dt);
            }
          } else if (st.shelterState === 'returning') {
            if (st.def.isCampfire && st.returnStage === 0) {
              // Stage 0: Walk outside the campfire perimeter (radius 2.75m) avoiding the fire pit
              const distOuter = Math.hypot(
                outerX - st.walkModel.group.position.x,
                outerZ - st.walkModel.group.position.z
              );
              if (distOuter < 0.42) {
                st.returnStage = 1;
              } else {
                const steer = steerAroundCampfire(
                  st.walkModel.group.position.x,
                  st.walkModel.group.position.z,
                  outerX,
                  outerZ,
                  2.55
                );
                const dx = steer.x - st.walkModel.group.position.x;
                const dz = steer.z - st.walkModel.group.position.z;
                const dist = Math.hypot(dx, dz) || 1;
                st.walkModel.group.lookAt(steer.x, 0, steer.z);
                moveEntityWithCollision(
                  st.walkModel.group.position,
                  (dx / dist) * 4.2 * dt,
                  (dz / dist) * 4.2 * dt,
                  0.34,
                  world.zoneColliders
                );
                const wave = Math.sin(now * 0.011 + sIdx) * 0.42;
                st.walkModel.armL.rotation.x = wave;
                st.walkModel.armR.rotation.x = -wave;
                st.walkModel.legL.rotation.x = -wave;
                st.walkModel.legR.rotation.x = wave;
              }
            } else {
              // Stage 1 (or non-campfire stalker): Step cleanly onto exact post/seat
              const distSeat = Math.hypot(
                st.def.x - st.walkModel.group.position.x,
                st.def.z - st.walkModel.group.position.z
              );
              if (distSeat < 0.42) {
                st.shelterState = 'at_post';
                st.returnStage = 0;
                st.walkModel.group.position.set(st.def.x, 0, st.def.z);
                st.walkModel.armL.rotation.x = 0;
                st.walkModel.armR.rotation.x = 0;
                st.walkModel.legL.rotation.x = 0;
                st.walkModel.legR.rotation.x = 0;
                if (st.def.isCampfire) {
                  st.walkModel.group.visible = false;
                  st.model.group.visible = true;
                  st.model.group.position.set(st.def.x, 0, st.def.z);
                  st.model.group.rotation.set(0, 0, 0);
                  st.model.group.lookAt(world.campfire.pos.x, 0, world.campfire.pos.z);
                } else {
                  st.model.group.rotation.y = st.baseYaw;
                }
              } else {
                const steer = st.def.isCampfire
                  ? { x: st.def.x, z: st.def.z }
                  : steerAroundCampfire(
                      st.walkModel.group.position.x,
                      st.walkModel.group.position.z,
                      st.def.x,
                      st.def.z,
                      2.4
                    );
                const dx = steer.x - st.walkModel.group.position.x;
                const dz = steer.z - st.walkModel.group.position.z;
                const dist = Math.hypot(dx, dz) || 1;
                const stepSpeed = st.def.isCampfire ? 3.2 : 4.2;
                st.walkModel.group.lookAt(steer.x, 0, steer.z);
                moveEntityWithCollision(
                  st.walkModel.group.position,
                  (dx / dist) * stepSpeed * dt,
                  (dz / dist) * stepSpeed * dt,
                  0.34,
                  world.zoneColliders
                );
                const wave = Math.sin(now * 0.011 + sIdx) * 0.42;
                st.walkModel.armL.rotation.x = wave;
                st.walkModel.armR.rotation.x = -wave;
                st.walkModel.legL.rotation.x = -wave;
                st.walkModel.legR.rotation.x = wave;
              }
            }
          }
        });

        // === ZONE SYSTEMS: FORBIDDEN ZONE RADIATION, ANOMALIES, ARTIFACTS, MUTANTS, SUIT & BLEEDING ===
        state.anomalyProximity = 0;
        state.radiationProximity = 0;
        state.inForbiddenZone = false;

        if (state.location === 'zone') {
          const suit = ITEM_CATALOG[propsRef.current.equippedSuitId]?.suit;
          const anomResist = suit?.anomalyResist || 0.1;
          const radResist = suit?.radResist || 0.1;
          const armor = suit?.armor || 0.12;

          // Check Forbidden Zone perimeter and internal radioactive pockets
          const overX = Math.max(0, Math.abs(state.playerPos.x) - ZONE_BOUNDS.forbiddenX);
          const overZNorth = Math.max(0, ZONE_BOUNDS.forbiddenNorthZ - state.playerPos.z);
          const overZSouth = Math.max(0, state.playerPos.z - ZONE_BOUNDS.forbiddenSouthZ);
          const perimeterDepth = Math.max(overX, overZNorth, overZSouth);

          let pocketIntensity = 0;
          for (const rz of world.radiationZones) {
            const dist = Math.hypot(state.playerPos.x - rz.x, state.playerPos.z - rz.z);
            if (dist < rz.radius) {
              const factor = 1 - dist / rz.radius;
              pocketIntensity = Math.max(pocketIntensity, 0.45 + factor * 0.85);
            } else if (dist < rz.radius + 6) {
              state.radiationProximity = Math.max(
                state.radiationProximity,
                (1 - (dist - rz.radius) / 6) * 0.4
              );
            }
          }

          if (perimeterDepth > 0 || pocketIntensity > 0) {
            state.inForbiddenZone = true;
            if (!state.wasInForbiddenZone) {
              showToast('ВНИМАНИЕ: Запретная зона! Радиация стремительно растёт!');
            }
            const rawRate =
              perimeterDepth > 0
                ? 5.8 + Math.min(10, perimeterDepth * 0.65)
                : 6.0 + pocketIntensity * 6.5;
            const effectiveRate = rawRate * (1 - radResist * 0.55);
            state.radiation = Math.min(100, state.radiation + effectiveRate * dt);
            state.radiationProximity = Math.max(state.radiationProximity, Math.min(1, 0.55 + rawRate / 22));
          } else {
            // Very slow natural dissipation in clean Zone air
            state.radiation = Math.max(0, state.radiation - 0.55 * dt);
          }
          state.wasInForbiddenZone = state.inForbiddenZone;

          // Update Anomalies
          world.anomalies.forEach((a) => {
            a.cooldown = Math.max(0, a.cooldown - dt);
            a.mesh.rotation.y += dt * (a.type === 'vortex' ? 2.4 : 1.0);
            const dist = Math.hypot(state.playerPos.x - a.x, state.playerPos.z - a.z);
            if (dist < a.radius + 7) {
              const prox = Math.max(0, 1 - (dist - a.radius) / 7);
              state.anomalyProximity = Math.max(state.anomalyProximity, prox);
            }
            if (dist < a.radius && a.cooldown <= 0) {
              a.cooldown = 1.1;
              const dmg = a.damage * (1 - anomResist);
              state.hp -= dmg;
              state.damageFlash = 0.85;
              soundEngine.playAnomalyBeep(420);
              showToast(`Аномалия! (-${Math.round(dmg)} HP)`);
            }
          });

          if (state.anomalyProximity > 0.15) {
            state.anomalyBeepTimer -= dt;
            if (state.anomalyBeepTimer <= 0) {
              state.anomalyBeepTimer = 0.75 - state.anomalyProximity * 0.55;
              soundEngine.playAnomalyBeep(880 + state.anomalyProximity * 450);
            }
          }

          // Animate Artifacts & Rad proximity
          world.artifacts.forEach((art) => {
            if (art.collected) return;
            art.mesh.rotation.y += dt * 1.6;
            art.mesh.position.y = Math.sin(now * 0.003) * 0.15;
            const d = Math.hypot(state.playerPos.x - art.x, state.playerPos.z - art.z);
            if (d < 8) {
              state.radiationProximity = Math.max(state.radiationProximity, 1 - d / 8);
              state.radiation = Math.min(100, state.radiation + dt * 1.4 * (1 - radResist));
            }
          });

          // Geiger clicks scale dynamically with radiation tier
          if (state.radiation > 4 || state.radiationProximity > 0.15 || state.inForbiddenZone) {
            state.geigerTimer -= dt;
            if (state.geigerTimer <= 0) {
              const urgency = Math.max(state.radiation / 100, state.radiationProximity);
              state.geigerTimer = Math.max(0.045, 0.28 - urgency * 0.22) + Math.random() * 0.08;
              soundEngine.playGeigerClick();
            }
          }

          // Campfire flames, 3 sitting stalkers (jokes, laughter, snacks, guitar) & rookie patrol idle
          const camp = world.campfire;
          const baseCampIntensity = state.timeOfDay === 'night' ? 21.0 : 8.5;
          camp.light.intensity =
            baseCampIntensity + Math.sin(now * 0.015) * 2.1 + Math.cos(now * 0.031) * 1.4;
          camp.flames.forEach((fm, fi) => {
            const s = 0.88 + Math.sin(now * 0.018 + fi * 2.1) * 0.22;
            fm.scale.set(1, s, 1);
            fm.rotation.y += dt * (fi % 2 === 0 ? 1.8 : -1.4);
          });

          const campfireStalkers = world.stalkers.filter(
            (s) => s.def.isCampfire && !s.dead && s.shelterState === 'at_post'
          );
          const clearCampfireProps = () => {
            campfireStalkers.forEach((s) => {
              s.activeProp = 'none';
              s.model.props.guitar.visible = false;
              s.model.props.sausage.visible = false;
              s.model.props.bread.visible = false;
              s.model.props.vodka.visible = false;
            });
          };

          if (campfireStalkers.length === 0) {
            camp.activeLine = null;
          } else {
            camp.timer -= dt;
            if (camp.mode === 'guitar') {
              camp.guitarTimer -= dt;
              if (camp.guitarTimer <= 0) {
                camp.guitarTimer = 1.25;
                const distToCamp = state.playerPos.distanceTo(camp.pos);
                if (distToCamp < 24) {
                  soundEngine.playGuitarChord(camp.guitarChordIdx, Math.max(0.08, 1 - distToCamp / 24));
                }
                camp.guitarChordIdx++;
              }
            }

            if (camp.timer <= 0) {
              if (camp.mode === 'joke') {
                const joke = CAMPFIRE_JOKES[camp.jokeIdx % CAMPFIRE_JOKES.length];
                if (camp.jokeStage === 0) {
                  camp.jokeStage = 1;
                  camp.timer = 4.0;
                  camp.activeLine = joke.punchline;
                } else if (camp.jokeStage === 1) {
                  camp.jokeStage = 2;
                  camp.timer = 3.2;
                  const r1 = joke.reactors[0];
                  if (r1) {
                    camp.activeLine = r1.line;
                    if (r1.funny && campfireStalkers[r1.idx]) {
                      campfireStalkers[r1.idx].laughTimer = 2.6;
                    }
                  }
                } else if (camp.jokeStage === 2) {
                  camp.jokeStage = 3;
                  camp.timer = 3.2;
                  const r2 = joke.reactors[1];
                  if (r2) {
                    camp.activeLine = r2.line;
                    if (r2.funny && campfireStalkers[r2.idx]) {
                      campfireStalkers[r2.idx].laughTimer = 2.6;
                    }
                  }
                } else {
                  camp.mode = 'idle';
                  camp.timer = 3.0;
                  camp.activeLine = null;
                }
              } else {
                // Pick next autonomous campfire activity: joke, guitar, or snack (sausage/bread/vodka)
                clearCampfireProps();
                const roll = Math.random();
                if (roll < 0.42) {
                  camp.mode = 'joke';
                  camp.jokeIdx = (camp.jokeIdx + 1) % CAMPFIRE_JOKES.length;
                  camp.jokeStage = 0;
                  camp.timer = 4.2;
                  camp.activeLine = CAMPFIRE_JOKES[camp.jokeIdx].setup;
                } else if (roll < 0.72) {
                  camp.mode = 'guitar';
                  camp.timer = 8.5;
                  camp.guitarTimer = 0.05;
                  const playerStalker = campfireStalkers[2] || campfireStalkers[0];
                  if (playerStalker) {
                    playerStalker.activeProp = 'guitar';
                    playerStalker.model.props.guitar.visible = true;
                  }
                  camp.activeLine =
                    CAMPFIRE_GUITAR_LINES[Math.floor(Math.random() * CAMPFIRE_GUITAR_LINES.length)];
                } else {
                  camp.mode = 'snack';
                  camp.timer = 6.0;
                  const kinds: ('sausage' | 'bread' | 'vodka')[] = ['sausage', 'bread', 'vodka'];
                  const chosenProp = kinds[Math.floor(Math.random() * kinds.length)];
                  const actor = campfireStalkers[Math.floor(Math.random() * campfireStalkers.length)];
                  if (actor) {
                    actor.activeProp = chosenProp;
                    actor.model.props[chosenProp].visible = true;
                    const lines = CAMPFIRE_PROP_LINES[chosenProp];
                    camp.activeLine = `${actor.def.name}: ${
                      lines[Math.floor(Math.random() * lines.length)]
                    }`;
                  }
                }
              }
            }
          }

          // Animate at-post stalkers (campfire gestures + village lookouts)
          world.stalkers.forEach((st, sIdx) => {
            if (st.dead || st.shelterState !== 'at_post') return;

            st.laughTimer = Math.max(0, st.laughTimer - dt);
            const distPlayer = Math.hypot(
              state.playerPos.x - st.def.x,
              state.playerPos.z - st.def.z
            );

            if (st.def.isCampfire) {
              if (st.laughTimer > 0) {
                st.model.head.rotation.x = -0.15 + Math.sin(now * 0.025) * 0.16;
              } else {
                st.model.head.rotation.x = THREE.MathUtils.damp(
                  st.model.head.rotation.x,
                  Math.sin(now * 0.0015 + sIdx) * 0.04,
                  8,
                  dt
                );
              }

              if (st.activeProp === 'guitar') {
                st.model.armR.rotation.x = THREE.MathUtils.damp(
                  st.model.armR.rotation.x,
                  -0.45 + Math.sin(now * 0.018) * 0.22,
                  14,
                  dt
                );
                st.model.armL.rotation.x = THREE.MathUtils.damp(st.model.armL.rotation.x, -0.5, 10, dt);
              } else if (
                st.activeProp === 'sausage' ||
                st.activeProp === 'bread' ||
                st.activeProp === 'vodka'
              ) {
                const lift = -0.65 - Math.max(0, Math.sin(now * 0.003 + sIdx)) * 0.45;
                st.model.armR.rotation.x = THREE.MathUtils.damp(st.model.armR.rotation.x, lift, 8, dt);
              } else {
                st.model.armR.rotation.x = THREE.MathUtils.damp(st.model.armR.rotation.x, 0, 8, dt);
                st.model.armL.rotation.x = THREE.MathUtils.damp(st.model.armL.rotation.x, 0, 8, dt);
              }
            } else {
              if (distPlayer < 5.5) {
                _vec3.set(state.playerPos.x, 0, state.playerPos.z);
                st.model.group.lookAt(_vec3);
              } else {
                st.model.group.rotation.y = THREE.MathUtils.damp(
                  st.model.group.rotation.y,
                  st.baseYaw + Math.sin(now * 0.0007 + sIdx) * 0.25,
                  4,
                  dt
                );
              }
              st.model.head.rotation.y = Math.sin(now * 0.0012 + sIdx * 2) * 0.12;
            }
          });

          const distCampPlayer = Math.hypot(
            state.playerPos.x - camp.pos.x,
            state.playerPos.z - camp.pos.z
          );
          state.nearbyCampfireLine = distCampPlayer < 22 ? camp.activeLine : null;

          // Update Mutants & Monolith Patrols (respect walls & Rookie Village safe zone)
          const playerInRookieSafeZone =
            Math.abs(state.playerPos.x) < 28 && state.playerPos.z > -38;

          world.mutants.forEach((m, idx) => {
            if (m.dead) {
              m.deathTimer += dt;
              m.group.rotation.x = THREE.MathUtils.damp(m.group.rotation.x, -Math.PI / 2, 8, dt);
              m.group.position.y = THREE.MathUtils.damp(m.group.position.y, (m.homeY || 0) + 0.2, 8, dt);
              return;
            }

            m.attackCooldown = Math.max(0, m.attackCooldown - dt);
            const distToPlayer = Math.hypot(
              state.playerPos.x - m.group.position.x,
              state.playerPos.z - m.group.position.z
            );
            let mutantMoving = false;
            let mutantSprinting = false;

            if (m.type === 'monolith' && m.shelterState === 'going_to_bunker') {
              const wp = m.shelterWaypoints[m.shelterStep];
              if (!wp) {
                m.shelterState = 'in_bunker';
              } else {
                const dx = wp.x - m.group.position.x;
                const dz = wp.z - m.group.position.z;
                const d = Math.hypot(dx, dz);
                if (d < 0.72) {
                  m.shelterStep++;
                  if (m.shelterStep >= m.shelterWaypoints.length) {
                    m.shelterState = 'in_bunker';
                  }
                } else {
                  mutantMoving = true;
                  mutantSprinting = true;
                  const runSpeed = m.speed * (state.emissionPhase === 'active' ? 1.65 : 1.42);
                  m.group.lookAt(wp.x, m.group.position.y, wp.z);
                  moveEntityWithCollision(
                    m.group.position,
                    (dx / d) * runSpeed * dt,
                    (dz / d) * runSpeed * dt,
                    0.42,
                    world.zoneColliders
                  );
                }
              }
            } else if (m.type === 'monolith' && m.shelterState === 'in_bunker') {
              if (state.emissionPhase === 'idle') {
                m.shelterExitDelay -= dt;
                if (m.shelterExitDelay <= 0) {
                  m.shelterState = 'returning';
                  m.shelterStep = 0;
                }
              } else if (
                !playerInRookieSafeZone &&
                distToPlayer < 8.5 &&
                hasLineOfSight(
                  m.group.position.x,
                  m.group.position.z,
                  state.playerPos.x,
                  state.playerPos.z,
                  world.zoneColliders,
                  m.group.position.y + 1.45,
                  state.playerPos.y - 0.15
                )
              ) {
                // Defend bunker only if enemy physically enters the shelter with clear LoS
                m.group.lookAt(state.playerPos.x, m.group.position.y, state.playerPos.z);
                if (m.attackCooldown <= 0) {
                  m.attackCooldown = 0.85 + Math.random() * 0.55;
                  soundEngine.playGunshot('ak74m');
                  const origin = m.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
                  const hitRoll = Math.random() < 0.55;
                  const target = hitRoll
                    ? state.playerPos.clone().add(new THREE.Vector3(0, -0.2, 0))
                    : state.playerPos
                        .clone()
                        .add(new THREE.Vector3((Math.random() - 0.5) * 3.5, 0, (Math.random() - 0.5) * 3.5));
                  spawnTracer(origin, target, 0x38bdf8);
                  if (hitRoll) {
                    const dmg = m.damage * (1 - armor);
                    state.hp -= dmg;
                    state.damageFlash = 0.65;
                    if (Math.random() < 0.25) state.bleeding = 1;
                  }
                }
              } else {
                const bunkerDoorX = m.group.position.x + 2.5;
                m.group.lookAt(bunkerDoorX, m.group.position.y, m.group.position.z);
              }
            } else if (m.type === 'monolith' && m.shelterState === 'returning') {
              const wp = m.returnWaypoints[m.shelterStep];
              if (!wp) {
                m.shelterState = 'at_post';
              } else {
                const dx = wp.x - m.group.position.x;
                const dz = wp.z - m.group.position.z;
                const d = Math.hypot(dx, dz);
                if (d < 0.68) {
                  m.shelterStep++;
                  if (m.shelterStep >= m.returnWaypoints.length) {
                    m.shelterState = 'at_post';
                  }
                } else {
                  mutantMoving = true;
                  m.group.lookAt(wp.x, m.group.position.y, wp.z);
                  moveEntityWithCollision(
                    m.group.position,
                    (dx / d) * m.speed * 0.95 * dt,
                    (dz / d) * m.speed * 0.95 * dt,
                    0.42,
                    world.zoneColliders
                  );
                }
              }
            } else if (!playerInRookieSafeZone && distToPlayer < m.aggroRange) {
              const hasLos = hasLineOfSight(
                m.group.position.x,
                m.group.position.z,
                state.playerPos.x,
                state.playerPos.z,
                world.zoneColliders,
                m.group.position.y + 1.45,
                state.playerPos.y - 0.15
              );
              m.group.lookAt(state.playerPos.x, m.group.position.y, state.playerPos.z);

              if (m.type === 'monolith' && distToPlayer < m.attackRange && hasLos) {
                // Shoot only when line-of-sight is clear (never through walls)
                if (m.attackCooldown <= 0) {
                  if (m.hasGauss) {
                    m.attackCooldown = 1.75 + Math.random() * 0.85;
                    soundEngine.playGunshot('gauss');
                    const origin = m.group.position.clone().add(new THREE.Vector3(0, 1.45, 0));
                    const hitRoll = Math.random() < 0.68;
                    const target = hitRoll
                      ? state.playerPos.clone().add(new THREE.Vector3(0, -0.15, 0))
                      : state.playerPos
                          .clone()
                          .add(new THREE.Vector3((Math.random() - 0.5) * 3.2, 0, (Math.random() - 0.5) * 3.2));
                    spawnTracer(origin, target, 0x67e8f9);
                    if (hitRoll) {
                      const dmg = m.damage * (1 - armor);
                      state.hp -= dmg;
                      state.damageFlash = 0.82;
                      if (Math.random() < 0.35) state.bleeding = 1;
                    }
                  } else {
                    m.attackCooldown = 0.85 + Math.random() * 0.55;
                    soundEngine.playGunshot('ak74m');
                    const origin = m.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
                    const hitRoll = Math.random() < 0.58;
                    const target = hitRoll
                      ? state.playerPos.clone().add(new THREE.Vector3(0, -0.2, 0))
                      : state.playerPos
                          .clone()
                          .add(new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4));
                    spawnTracer(origin, target, 0x38bdf8);
                    if (hitRoll) {
                      const dmg = m.damage * (1 - armor);
                      state.hp -= dmg;
                      state.damageFlash = 0.65;
                      if (Math.random() < 0.25) state.bleeding = 1;
                    }
                  }
                }
              } else if (!m.isRoofSniper && (distToPlayer > m.attackRange * 0.85 || !hasLos)) {
                mutantMoving = true;
                mutantSprinting = true;
                const dirX = (state.playerPos.x - m.group.position.x) / (distToPlayer || 1);
                const dirZ = (state.playerPos.z - m.group.position.z) / (distToPlayer || 1);
                moveEntityWithCollision(
                  m.group.position,
                  dirX * m.speed * dt,
                  dirZ * m.speed * dt,
                  0.45,
                  world.zoneColliders
                );
              } else if (!m.isRoofSniper && m.attackCooldown <= 0 && hasLos) {
                // Melee strike (only if not separated by a solid wall)
                m.attackCooldown = 1.15;
                soundEngine.playMutantGrowl();
                const dmg = m.damage * (1 - armor);
                state.hp -= dmg;
                state.damageFlash = 0.75;
                if (Math.random() < 0.35) state.bleeding = 1;
              }
            } else if (m.isRoofSniper) {
              // Roof Gauss snipers hold their elevated Sarcophagus perch and scan the courtyard
              m.patrolAngle += dt * 0.45;
              const targetX = m.homeX + Math.sin(m.patrolAngle + idx) * 1.1;
              const dx = targetX - m.group.position.x;
              if (Math.abs(dx) > 0.08) {
                mutantMoving = true;
                m.group.position.x += Math.sign(dx) * m.speed * 0.28 * dt;
              }
              m.group.position.y = m.homeY;
              m.group.position.z = m.homeZ;
              m.group.lookAt(m.homeX, m.group.position.y, m.homeZ + 12);
            } else {
              // Wander around home territory outside Rookie Village
              m.patrolAngle += dt * 0.45;
              const targetX = m.homeX + Math.cos(m.patrolAngle + idx) * 6;
              const targetZ = m.homeZ + Math.sin(m.patrolAngle + idx) * 6;
              const dx = targetX - m.group.position.x;
              const dz = targetZ - m.group.position.z;
              const d = Math.hypot(dx, dz);
              if (d > 0.3) {
                mutantMoving = true;
                m.group.lookAt(targetX, m.group.position.y, targetZ);
                moveEntityWithCollision(
                  m.group.position,
                  (dx / d) * m.speed * 0.35 * dt,
                  (dz / d) * m.speed * 0.35 * dt,
                  0.45,
                  world.zoneColliders
                );
              }
            }

            // Hard keep-out perimeter around Rookie Village & Campfire
            if (Math.abs(m.group.position.x) < 28 && m.group.position.z > -38) {
              m.group.position.z = -38;
            }

            // Realistic pivoted limb animation
            const freq = mutantSprinting ? 0.015 : 0.008;
            const amp = mutantMoving ? (mutantSprinting ? 0.55 : 0.28) : 0.03;
            const walkWave = Math.sin(now * freq + idx * 1.3) * amp;
            m.limbs.forEach((limb, li) => {
              const targetAngle = li % 2 === 0 ? walkWave : -walkWave;
              limb.rotation.x = THREE.MathUtils.damp(limb.rotation.x, targetAngle, 12, dt);
            });
          });

          // Update Faction Fighters (Duty, Freedom, Bandits, Mercenaries) — respect walls & bunkers!
          world.factionUnits.forEach((fu, fIdx) => {
            if (fu.dead) {
              fu.deathTimer += dt;
              fu.group.rotation.x = THREE.MathUtils.damp(fu.group.rotation.x, -Math.PI / 2, 8, dt);
              fu.group.position.y = THREE.MathUtils.damp(fu.group.position.y, 0.2, 8, dt);
              return;
            }

            fu.attackCooldown = Math.max(0, fu.attackCooldown - dt);
            const distToPlayer = Math.hypot(
              state.playerPos.x - fu.group.position.x,
              state.playerPos.z - fu.group.position.z
            );
            const hostile = isFactionHostileToPlayer(fu.faction);
            let unitMoving = false;
            let unitSprinting = false;

            if (fu.shelterState === 'going_to_bunker') {
              const wp = fu.shelterWaypoints[fu.shelterStep];
              if (!wp) {
                fu.shelterState = 'in_bunker';
              } else {
                const dx = wp.x - fu.group.position.x;
                const dz = wp.z - fu.group.position.z;
                const d = Math.hypot(dx, dz);
                if (d < 0.72) {
                  fu.shelterStep++;
                  if (fu.shelterStep >= fu.shelterWaypoints.length) {
                    fu.shelterState = 'in_bunker';
                  }
                } else {
                  unitMoving = true;
                  unitSprinting = true;
                  const isRoadPatrol = fu.shelterWaypoints.length >= 6;
                  const baseRun = isRoadPatrol ? Math.max(fu.speed * 1.55, 6.4) : fu.speed * 1.38;
                  const runSpeed = baseRun * (state.emissionPhase === 'active' ? 1.15 : 1.0);
                  fu.group.lookAt(wp.x, 0, wp.z);
                  moveEntityWithCollision(
                    fu.group.position,
                    (dx / d) * runSpeed * dt,
                    (dz / d) * runSpeed * dt,
                    0.42,
                    world.zoneColliders
                  );
                }
              }
            } else if (fu.shelterState === 'in_bunker') {
              if (state.emissionPhase === 'idle') {
                fu.shelterExitDelay -= dt;
                if (fu.shelterExitDelay <= 0) {
                  fu.shelterState = 'returning';
                  fu.shelterStep = 0;
                }
              } else if (
                hostile &&
                !playerInRookieSafeZone &&
                distToPlayer < 8.5 &&
                hasLineOfSight(
                  fu.group.position.x,
                  fu.group.position.z,
                  state.playerPos.x,
                  state.playerPos.z,
                  world.zoneColliders
                )
              ) {
                // Defend bunker only if hostile player steps inside with clear LoS
                fu.group.lookAt(state.playerPos.x, 0, state.playerPos.z);
                if (fu.attackCooldown <= 0) {
                  fu.attackCooldown = 1.0 + Math.random() * 0.75;
                  soundEngine.playGunshot('ak74m');
                  const origin = fu.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
                  const hitRoll = Math.random() < (fu.faction === 'merc' ? 0.54 : 0.42);
                  const target = hitRoll
                    ? state.playerPos.clone().add(new THREE.Vector3(0, -0.2, 0))
                    : state.playerPos
                        .clone()
                        .add(new THREE.Vector3((Math.random() - 0.5) * 3.5, 0, (Math.random() - 0.5) * 3.5));
                  const tracerCol =
                    fu.faction === 'duty'
                      ? 0xef4444
                      : fu.faction === 'freedom'
                      ? 0x84cc16
                      : fu.faction === 'merc'
                      ? 0x38bdf8
                      : 0xf59e0b;
                  spawnTracer(origin, target, tracerCol);
                  if (hitRoll) {
                    const dmg = fu.damage * (1 - armor);
                    state.hp -= dmg;
                    state.damageFlash = 0.6;
                    if (Math.random() < 0.22) state.bleeding = 1;
                  }
                }
              } else {
                const bunkerDoorX = fu.group.position.x + 2.5;
                fu.group.lookAt(bunkerDoorX, 0, fu.group.position.z);
              }
            } else if (fu.shelterState === 'returning') {
              const wp = fu.returnWaypoints[fu.shelterStep];
              if (!wp) {
                fu.shelterState = 'at_post';
              } else {
                const dx = wp.x - fu.group.position.x;
                const dz = wp.z - fu.group.position.z;
                const d = Math.hypot(dx, dz);
                if (d < 0.68) {
                  fu.shelterStep++;
                  if (fu.shelterStep >= fu.returnWaypoints.length) {
                    fu.shelterState = 'at_post';
                  }
                } else {
                  unitMoving = true;
                  fu.group.lookAt(wp.x, 0, wp.z);
                  moveEntityWithCollision(
                    fu.group.position,
                    (dx / d) * fu.speed * 0.95 * dt,
                    (dz / d) * fu.speed * 0.95 * dt,
                    0.42,
                    world.zoneColliders
                  );
                }
              }
            } else if (hostile && !playerInRookieSafeZone && distToPlayer < fu.aggroRange) {
              const hasLos = hasLineOfSight(
                fu.group.position.x,
                fu.group.position.z,
                state.playerPos.x,
                state.playerPos.z,
                world.zoneColliders
              );
              fu.group.lookAt(state.playerPos.x, 0, state.playerPos.z);
              if (distToPlayer > fu.attackRange * 0.72 || !hasLos) {
                unitMoving = true;
                unitSprinting = true;
                const dirX = (state.playerPos.x - fu.group.position.x) / (distToPlayer || 1);
                const dirZ = (state.playerPos.z - fu.group.position.z) / (distToPlayer || 1);
                moveEntityWithCollision(
                  fu.group.position,
                  dirX * fu.speed * dt,
                  dirZ * fu.speed * dt,
                  0.45,
                  world.zoneColliders
                );
              }
              if (hasLos && distToPlayer <= fu.attackRange && fu.attackCooldown <= 0) {
                fu.attackCooldown = 1.0 + Math.random() * 0.75;
                soundEngine.playGunshot('ak74m');
                const origin = fu.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
                const hitRoll = Math.random() < (fu.faction === 'merc' ? 0.54 : 0.42);
                const target = hitRoll
                  ? state.playerPos.clone().add(new THREE.Vector3(0, -0.2, 0))
                  : state.playerPos
                      .clone()
                      .add(new THREE.Vector3((Math.random() - 0.5) * 4.5, 0, (Math.random() - 0.5) * 4.5));
                const tracerCol =
                  fu.faction === 'duty'
                    ? 0xef4444
                    : fu.faction === 'freedom'
                    ? 0x84cc16
                    : fu.faction === 'merc'
                    ? 0x38bdf8
                    : 0xf59e0b;
                spawnTracer(origin, target, tracerCol);
                if (hitRoll) {
                  const dmg = fu.damage * (1 - armor);
                  state.hp -= dmg;
                  state.damageFlash = 0.6;
                  if (Math.random() < 0.22) state.bleeding = 1;
                }
              }
            } else {
              // Non-hostile guards skirmish with nearby visible mutants/rivals, otherwise hold/patrol
              let nearestEnemyPos: THREE.Vector3 | null = null;
              let nearestEnemyType: 'mutant' | 'unit' | null = null;
              let nearestEnemyIdx = -1;
              let bestDist = 30;

              if (!hostile) {
                for (let mi = 0; mi < world.mutants.length; mi++) {
                  const m = world.mutants[mi];
                  if (m.dead) continue;
                  const d = fu.group.position.distanceTo(m.group.position);
                  if (
                    d < bestDist &&
                    hasLineOfSight(
                      fu.group.position.x,
                      fu.group.position.z,
                      m.group.position.x,
                      m.group.position.z,
                      world.zoneColliders
                    )
                  ) {
                    bestDist = d;
                    nearestEnemyPos = m.group.position;
                    nearestEnemyType = 'mutant';
                    nearestEnemyIdx = mi;
                  }
                }
                for (let oi = 0; oi < world.factionUnits.length; oi++) {
                  const other = world.factionUnits[oi];
                  if (other.dead || other.faction === fu.faction) continue;
                  // Freedom, Bandits, and Mercenaries form an alliance against Duty
                  const isRival =
                    (fu.faction === 'duty' &&
                      (other.faction === 'freedom' ||
                        other.faction === 'bandit' ||
                        other.faction === 'merc')) ||
                    ((fu.faction === 'freedom' ||
                      fu.faction === 'bandit' ||
                      fu.faction === 'merc') &&
                      other.faction === 'duty');
                  if (!isRival) continue;
                  const d = fu.group.position.distanceTo(other.group.position);
                  if (
                    d < bestDist &&
                    hasLineOfSight(
                      fu.group.position.x,
                      fu.group.position.z,
                      other.group.position.x,
                      other.group.position.z,
                      world.zoneColliders
                    )
                  ) {
                    bestDist = d;
                    nearestEnemyPos = other.group.position;
                    nearestEnemyType = 'unit';
                    nearestEnemyIdx = oi;
                  }
                }
              }

              if (nearestEnemyPos !== null && nearestEnemyIdx >= 0) {
                fu.group.lookAt(nearestEnemyPos.x, 0, nearestEnemyPos.z);
                if (fu.attackCooldown <= 0) {
                  fu.attackCooldown = 1.15 + Math.random() * 0.7;
                  if (distToPlayer < 42) soundEngine.playGunshot('ak74m');
                  const origin = fu.group.position.clone().add(new THREE.Vector3(0, 1.4, 0));
                  const allyTracerCol =
                    fu.faction === 'duty'
                      ? 0xef4444
                      : fu.faction === 'freedom'
                      ? 0x84cc16
                      : fu.faction === 'merc'
                      ? 0x38bdf8
                      : 0xf59e0b;
                  spawnTracer(
                    origin,
                    nearestEnemyPos.clone().add(new THREE.Vector3(0, 1.1, 0)),
                    allyTracerCol
                  );
                  if (nearestEnemyType === 'mutant') {
                    const mTarget = world.mutants[nearestEnemyIdx];
                    mTarget.hp -= 12;
                    if (mTarget.hp <= 0) {
                      mTarget.dead = true;
                      mTarget.deathTimer = 0;
                    }
                  } else if (nearestEnemyType === 'unit') {
                    const uTarget = world.factionUnits[nearestEnemyIdx];
                    uTarget.hp -= 12;
                    if (uTarget.hp <= 0) {
                      uTarget.dead = true;
                      uTarget.deathTimer = 0;
                    }
                  }
                }
              } else if (fu.isCommander) {
                if (distToPlayer < 6) {
                  fu.group.lookAt(state.playerPos.x, 0, state.playerPos.z);
                } else {
                  fu.group.lookAt(0, 0, 0);
                }
              } else if (canTalkToFactionUnit(fu.faction) && distToPlayer < 4.2) {
                fu.group.lookAt(state.playerPos.x, 0, state.playerPos.z);
              } else {
                fu.patrolAngle += dt * 0.4;
                const targetX = fu.homeX + Math.cos(fu.patrolAngle + fIdx) * 2.2;
                const targetZ = fu.homeZ + Math.sin(fu.patrolAngle + fIdx) * 2.2;
                const dx = targetX - fu.group.position.x;
                const dz = targetZ - fu.group.position.z;
                const d = Math.hypot(dx, dz);
                if (d > 0.3) {
                  unitMoving = true;
                  fu.group.lookAt(targetX, 0, targetZ);
                  moveEntityWithCollision(
                    fu.group.position,
                    (dx / d) * fu.speed * 0.35 * dt,
                    (dz / d) * fu.speed * 0.35 * dt,
                    0.45,
                    world.zoneColliders
                  );
                }
              }
            }

            // Hard keep-out perimeter around Rookie Village
            if (Math.abs(fu.group.position.x) < 28 && fu.group.position.z > -38) {
              fu.group.position.z = -38;
            }

            const fFreq = unitSprinting ? 0.015 : 0.008;
            const fAmp = unitMoving ? (unitSprinting ? 0.5 : 0.25) : 0.02;
            const fWave = Math.sin(now * fFreq + fIdx * 1.1) * fAmp;
            fu.limbs.forEach((limb, li) => {
              const targetAngle = li % 2 === 0 ? fWave : -fWave;
              limb.rotation.x = THREE.MathUtils.damp(limb.rotation.x, targetAngle, 12, dt);
            });
          });
        } else if (state.location === 'forest') {
          state.wasInForbiddenZone = false;
          state.nearbyCampfireLine = null;
          state.radiation = Math.max(0, state.radiation - 1.2 * dt);

          const baseForestFire = state.timeOfDay === 'night' ? 18.0 : 8.0;
          world.forestFireLight.intensity =
            baseForestFire + Math.sin(now * 0.015) * 2.0 + Math.cos(now * 0.028) * 1.2;
          world.forestFireFlames.forEach((fm, fi) => {
            const s = 0.88 + Math.sin(now * 0.019 + fi * 2.1) * 0.22;
            fm.scale.set(1, s, 1);
            fm.rotation.y += dt * (fi % 2 === 0 ? 1.8 : -1.4);
          });
        } else {
          // Inside bunker: safe decontamination
          state.wasInForbiddenZone = false;
          state.nearbyCampfireLine = null;
          state.radiation = Math.max(0, state.radiation - 2.2 * dt);
        }

        // Choppable pine trees wobble, falling & regrowth across Zone & Winter Forest
        const treeLists = [world.choppableTrees, world.forestChoppableTrees];
        for (let listIdx = 0; listIdx < treeLists.length; listIdx++) {
          const treeList = treeLists[listIdx];
          for (let ti = 0; ti < treeList.length; ti++) {
            const ct = treeList[ti];
            if (ct.hitWobble > 0) {
              ct.hitWobble = Math.max(0, ct.hitWobble - dt * 1.4);
              ct.fallPivot.rotation.x = Math.sin(now * 0.05) * ct.hitWobble * 0.25;
            } else {
              ct.fallPivot.rotation.x = 0;
            }
            if (ct.felled) {
              if (ct.fallProgress < 1) {
                ct.fallProgress = Math.min(1, ct.fallProgress + dt * 1.45);
                const ease = ct.fallProgress * ct.fallProgress;
                ct.fallPivot.rotation.z = ct.fallAngle * ease;
              }
              ct.respawnTimer -= dt;
              if (ct.respawnTimer < 234) {
                ct.fallPivot.visible = false;
              }
              if (ct.respawnTimer <= 0) {
                ct.felled = false;
                ct.chopsRemaining = ct.maxChops;
                ct.fallProgress = 0;
                ct.fallPivot.rotation.set(0, 0, 0);
                ct.fallPivot.visible = true;
              }
            }
          }
        }

        // Seasonal weather particles (snow / autumn leaves / spring pollen) around player
        if ((state.location === 'zone' || state.location === 'forest') && world.seasonalParticles.visible) {
          const posAttr = world.seasonalParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          const effSeason = state.location === 'forest' ? 'winter' : propsRef.current.season;
          const fallSpeed = effSeason === 'winter' ? 2.8 : effSeason === 'autumn' ? 1.9 : 0.75;
          const windX = effSeason === 'autumn' ? 1.4 : 0.65;
          const px = state.playerPos.x;
          const pz = state.playerPos.z;
          for (let pi = 0; pi < arr.length; pi += 3) {
            arr[pi] += (windX + Math.sin(now * 0.0012 + pi) * 0.55) * dt;
            arr[pi + 1] -= fallSpeed * dt;
            arr[pi + 2] += Math.cos(now * 0.001 + pi) * 0.45 * dt;
            if (arr[pi + 1] < 0.05) arr[pi + 1] = 19.5;
            if (arr[pi] < px - 34) arr[pi] += 68;
            else if (arr[pi] > px + 34) arr[pi] -= 68;
            if (arr[pi + 2] < pz - 34) arr[pi + 2] += 68;
            else if (arr[pi + 2] > pz + 34) arr[pi + 2] -= 68;
          }
          posAttr.needsUpdate = true;
        }

        // Artifact passive effects + bleeding + 4-tier radiation damage
        let healPerSec = 0;
        let radDelta = 0;
        let bleedHealPerSec = 0;
        propsRef.current.inventory.forEach((e) => {
          const art = ITEM_CATALOG[e.itemId]?.artifact;
          if (!art) return;
          if (art.healPerSec) healPerSec += art.healPerSec * e.quantity;
          if (art.radPerSec) radDelta += art.radPerSec * e.quantity;
          if (art.bleedHealPerSec) bleedHealPerSec += art.bleedHealPerSec * e.quantity;
        });
        if (bleedHealPerSec > 0 && state.bleeding > 0) {
          state.bleeding = Math.max(0, state.bleeding - bleedHealPerSec * dt);
        }
        if (healPerSec > 0 && state.hp > 0) {
          state.hp = Math.min(state.maxHp, state.hp + healPerSec * dt);
        }
        state.radiation = Math.max(0, Math.min(100, state.radiation + radDelta * dt * 0.35));
        if (state.radiation > 75) {
          // Red level: critical radiation sickness
          state.hp -= 3.8 * dt;
        } else if (state.radiation > 50) {
          // Orange level: moderate radiation damage
          state.hp -= 1.4 * dt;
        } else if (state.radiation > 25) {
          // Yellow level: light radiation damage
          state.hp -= 0.35 * dt;
        }
        if (state.bleeding > 0) {
          state.hp -= 1.3 * dt;
        }

        // Check player death
        if (state.hp <= 0) {
          state.hp = 0;
          state.phase = 'dead';
          document.exitPointerLock?.();
          propsRef.current.onStateSync({ phase: 'dead', hp: 0 });
        }
      }

      // === UPDATE GRENADES, BOLTS & EXPLOSION FLASHES ===
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= dt;
        p.vel.y -= 14 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        if (p.mesh.position.y <= 0.08) {
          p.mesh.position.y = 0.08;
          p.vel.y = Math.abs(p.vel.y) * 0.35;
          p.vel.x *= 0.65;
          p.vel.z *= 0.65;
        }

        // Bolt triggers anomaly discharge visually
        if (p.isBolt) {
          world.anomalies.forEach((a) => {
            if (a.cooldown <= 0 && Math.hypot(p.mesh.position.x - a.x, p.mesh.position.z - a.z) < a.radius) {
              a.cooldown = 1.4;
              soundEngine.playAnomalyBeep(560);
              const flash = new THREE.Mesh(
                new THREE.SphereGeometry(a.radius * 0.65, 10, 8),
                new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 })
              );
              flash.position.set(a.x, 1.0, a.z);
              scene.add(flash);
              explosions.push({ mesh: flash, life: 0.25, maxLife: 0.25 });
            }
          });
        }

        if (p.life <= 0) {
          if (p.isGrenade) {
            spawnExplosion(p.mesh.position.clone(), p.radius, p.damage);
          }
          scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          projectiles.splice(i, 1);
        }
      }

      for (let i = explosions.length - 1; i >= 0; i--) {
        const ex = explosions[i];
        ex.life -= dt;
        const mat = ex.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, ex.life / ex.maxLife);
        if (ex.life <= 0) {
          scene.remove(ex.mesh);
          ex.mesh.geometry.dispose();
          mat.dispose();
          explosions.splice(i, 1);
        }
      }

      // Render frame
      renderer.render(scene, camera);

      // Throttled HUD update (~20 Hz)
      hudEmitTimer += dt;
      if (hudEmitTimer >= 0.05) {
        hudEmitTimer = 0;
        const wid = getActiveWeaponId();
        const wDef = ITEM_CATALOG[wid];
        const suitDef = ITEM_CATALOG[propsRef.current.equippedSuitId];
        const inv = propsRef.current.inventory;

        const medkitsCount = inv
          .filter((i) => i.itemId.startsWith('medkit_'))
          .reduce((s, i) => s + i.quantity, 0);
        const bandagesCount = inv.find((i) => i.itemId === 'bandage')?.quantity || 0;
        const grenadesCount = inv
          .filter((i) => i.itemId.startsWith('grenade_'))
          .reduce((s, i) => s + i.quantity, 0);

        const artArmorBonus = inv.reduce(
          (s, i) => s + (ITEM_CATALOG[i.itemId]?.artifact?.armorBonus || 0),
          0
        );

        propsRef.current.onHudUpdate({
          phase: state.phase,
          location: state.location,
          timeOfDay: state.timeOfDay,
          season: propsRef.current.season,
          hp: state.hp,
          maxHp: state.maxHp,
          armor: Math.min(0.9, (suitDef?.suit?.armor || 0.12) + artArmorBonus),
          stamina: state.stamina,
          radiation: state.radiation,
          bleeding: state.bleeding,
          rubles: propsRef.current.rubles,
          activeWeaponId: wid,
          activeWeaponName: wDef?.name || 'ПМм',
          magAmmo: state.magAmmoMap[wid] ?? 0,
          reserveAmmo:
            wDef?.weapon && wDef.weapon.ammoType !== 'melee'
              ? getAmmoReserve(wDef.weapon.ammoType)
              : 0,
          reloading: state.reloading,
          equippedSuitId: propsRef.current.equippedSuitId,
          equippedSuitName: suitDef?.name || 'Куртка новичка',
          hasAxe:
            Boolean(propsRef.current.equippedWeapons.axe) ||
            inv.some((i) => i.itemId === 'axe_tool'),
          winterQuestStatus: propsRef.current.winterQuestStatus,
          fireplaceLogs: propsRef.current.fireplaceLogs,
          fireplaceHeat: state.fireplaceHeat,
          fireplaceExtinguished: state.fireplaceExtinguished,
          traderDiscount: propsRef.current.traderDiscount,
          medkitsCount,
          bandagesCount,
          grenadesCount,
          activeGrenadeId: state.activeGrenadeId,
          playerFaction: propsRef.current.playerFaction,
          hostileFactions: propsRef.current.hostileFactions,
          isSprinting: state.isSprinting,
          sprintToggled: state.sprintToggled,
          flashlightOn: state.flashlightOn,
          aiming: state.aiming,
          interactPrompt: state.interactPrompt,
          interactActionType: state.interactActionType,
          anomalyProximity: state.anomalyProximity,
          radiationProximity: state.radiationProximity,
          inForbiddenZone: state.inForbiddenZone,
          nearbyCampfireLine: state.nearbyCampfireLine,
          playerX: state.playerPos.x,
          playerZ: state.playerPos.z,
          playerYaw: state.yaw,
          cutsceneSubtitle: state.cutsceneSubtitle,
          cutsceneTimer: state.cutsceneTimer,
          cutsceneMonolithKills: state.cutsceneMonolithKills,
          pointerLocked: state.pointerLocked,
          hitMarkerTimer: state.hitMarkerTimer,
          damageFlash: state.damageFlash,
          toastMessage: state.toastMessage,
          killsTotal: state.killsTotal,
          emissionPhase: state.emissionPhase,
          emissionTimer: state.emissionPhaseTimer,
          emissionSheltered: state.emissionSheltered,
        });
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      soundEngine.stopHelicopterRotor();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />;
};
