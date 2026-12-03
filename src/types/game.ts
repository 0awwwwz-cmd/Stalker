export type GamePhase =
  | 'title'
  | 'cutscene_battle'
  | 'cutscene_heli'
  | 'cutscene_crash'
  | 'cutscene_wakeup'
  | 'playing'
  | 'dead'
  | 'victory';

export type LocationId = 'bunker' | 'zone' | 'forest';
export type TimeOfDay = 'day' | 'night';
export type GameSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type WinterQuestStatus = 'available' | 'active' | 'completed';
export type PlayerFaction = 'loner' | 'duty' | 'freedom';
export type FactionUnitKind = 'duty' | 'freedom' | 'bandit' | 'merc';

export type ItemCategory =
  | 'weapon'
  | 'suit'
  | 'food'
  | 'medkit'
  | 'bandage'
  | 'grenade'
  | 'ammo'
  | 'artifact'
  | 'document'
  | 'key'
  | 'resource';

export type WeaponSlotId = 'pistol' | 'primary' | 'axe';

export interface WeaponStats {
  slot: WeaponSlotId;
  damage: number;
  fireRate: number; // shots per second
  magSize: number;
  reloadTime: number; // seconds
  spread: number;
  range: number;
  automatic: boolean;
  ammoType: string; // ammo item id
  pellets?: number;
  zoomFov?: number;
  modelStyle: 'pm' | 'toz34' | 'aks74u' | 'ak74m' | 'vss' | 'svd' | 'gauss' | 'axe' | 'chainsaw';
}

export interface SuitStats {
  armor: number; // 0 to 0.85 damage reduction
  anomalyResist: number; // 0 to 0.85
  radResist: number; // 0 to 0.9
  maxWeightBonus?: number;
  colorHex: string;
}

export interface ConsumableStats {
  heal?: number;
  stopBleed?: boolean;
  radCure?: number;
  stamina?: number;
}

export interface GrenadeStats {
  damage: number;
  radius: number;
  fuseTime: number;
}

export interface ArtifactStats {
  radPerSec?: number;
  healPerSec?: number;
  armorBonus?: number;
  staminaBonus?: number;
  bleedHealPerSec?: number;
}

export interface GameItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  price: number;
  sellPrice: number;
  weight: number;
  stackable: boolean;
  weapon?: WeaponStats;
  suit?: SuitStats;
  consumable?: ConsumableStats;
  grenade?: GrenadeStats;
  artifact?: ArtifactStats;
  traderTier?: number; // 1 = starter, 2 = after first doc, 3 = after second doc
  requiresAllStoryQuests?: boolean;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  magAmmo?: number; // for weapons
}

export type MutantType = 'blind_dog' | 'bloodsucker' | 'snork' | 'monolith';

export type AnomalyType = 'electro' | 'burner' | 'vortex' | 'acid';

export interface StashDef {
  id: string;
  name: string;
  hint: string;
  x: number;
  y: number;
  z: number;
  dangerLevel: 'Низкая' | 'Средняя' | 'Высокая' | 'Смертельная';
  loot: { itemId: string; quantity: number }[];
  discovered: boolean;
  looted: boolean;
}

export interface QuestDef {
  id: string;
  title: string;
  giver: string;
  description: string;
  targetType: 'document' | 'kill' | 'artifact';
  targetId: string; // document itemId, mutant/faction type, or artifact itemId
  requiredCount: number;
  progress?: number;
  faction?: 'duty' | 'freedom';
  grantsFaction?: 'duty' | 'freedom';
  rewardRubles: number;
  rewardItemId?: string;
  unlockTier?: number;
  markerX: number;
  markerZ: number;
  status: 'available' | 'active' | 'ready_to_turn_in' | 'completed';
}

export interface Waypoint {
  id: string;
  label: string;
  x: number;
  z: number;
  kind: 'stash' | 'quest' | 'bunker';
}

export type StalkerPropKind = 'none' | 'guitar' | 'sausage' | 'bread' | 'vodka';

export interface StalkerNpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  z: number;
  isCampfire: boolean;
  variant: 'rookie' | 'zarya' | 'bandit_coat';
  stories: string[];
  tips: string[];
  loot: { itemId: string; quantity: number }[];
}

export interface CorpseLootData {
  corpseId: string;
  corpseName: string;
  corpseRole: string;
  items: InventoryEntry[];
}

export interface MissionGuidance {
  kind: 'take' | 'objective' | 'turnin' | 'done';
  title: string;
  instruction: string;
  x: number;
  z: number;
  location: LocationId;
  stepNumber: number;
  totalSteps: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  location: LocationId;
  timeOfDay: TimeOfDay;
  season: GameSeason;
  hasAxe: boolean;
  winterQuestStatus: WinterQuestStatus;
  fireplaceLogs: number;
  fireplaceHeat: number;
  fireplaceExtinguished: boolean;
  traderDiscount: number;
  hp: number;
  maxHp: number;
  armor: number;
  stamina: number;
  radiation: number;
  bleeding: number;
  rubles: number;
  activeWeaponId: string;
  activeWeaponName: string;
  magAmmo: number;
  reserveAmmo: number;
  reloading: boolean;
  equippedSuitId: string;
  equippedSuitName: string;
  medkitsCount: number;
  bandagesCount: number;
  grenadesCount: number;
  activeGrenadeId: string;
  playerFaction: PlayerFaction;
  hostileFactions: { duty: boolean; freedom: boolean };
  isSprinting: boolean;
  sprintToggled: boolean;
  flashlightOn: boolean;
  aiming: boolean;
  interactPrompt: string | null;
  interactActionType:
    | 'trader'
    | 'door_to_zone'
    | 'door_to_bunker'
    | 'stash'
    | 'artifact'
    | 'document'
    | 'stalker'
    | 'faction_leader'
    | 'corpse'
    | 'sleep'
    | 'painting'
    | 'locker'
    | 'fireplace'
    | 'axe_pickup'
    | 'car_to_forest'
    | 'car_to_zone'
    | null;
  anomalyProximity: number; // 0 to 1
  radiationProximity: number; // 0 to 1
  inForbiddenZone: boolean;
  nearbyCampfireLine: string | null;
  emissionPhase: 'idle' | 'warning' | 'active';
  emissionTimer: number;
  emissionSheltered: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number; // radians
  cutsceneSubtitle: string;
  cutsceneTimer: number;
  cutsceneMonolithKills: number;
  pointerLocked: boolean;
  hitMarkerTimer: number;
  damageFlash: number;
  toastMessage: string | null;
  killsTotal: number;
}

export type ControlMode = 'pc' | 'mobile';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type GameLanguage = 'ru' | 'uk' | 'en';

export interface KeyBindings {
  moveForward: string;
  moveBackward: string;
  moveLeft: string;
  moveRight: string;
  sprint: string;
  crouch: string;
  jump: string;
  interact: string;
  reload: string;
  aim: string;
  grenade: string;
  bolt: string;
  medkit: string;
  bandage: string;
  flashlight: string;
  pda: string;
  weapon1: string;
  weapon2: string;
  weapon3: string;
}

export interface GameSettings {
  controlMode: ControlMode;
  graphicsQuality: GraphicsQuality;
  muted: boolean;
  language: GameLanguage;
  season: GameSeason;
  mouseSensitivity: number;
  keyBindings: KeyBindings;
}

export interface EngineSaveState {
  location: LocationId;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  playerPitch: number;
  hp: number;
  stamina: number;
  radiation: number;
  bleeding: number;
  activeSlot: 'pistol' | 'primary' | 'axe';
  magAmmoMap: Record<string, number>;
  killsTotal: number;
  collectedArtifactIds: string[];
  deadMutantIds: string[];
  deadStalkerIds?: string[];
  deadFactionUnitIds?: string[];
  timeOfDay?: TimeOfDay;
  playerFaction?: PlayerFaction;
  hostileFactions?: { duty: boolean; freedom: boolean };
  secretPaintingStashLooted?: boolean;
  bunkerLockerOpened?: boolean;
  winterQuestStatus?: WinterQuestStatus;
  fireplaceLogs?: number;
  fireplaceHeat?: number;
  fireplaceExtinguished?: boolean;
  fireplace100RewardAvailable?: boolean;
}

export interface SaveSlotData {
  slotId: string;
  label: string;
  savedAt: number;
  rubles: number;
  traderTier: number;
  inventory: InventoryEntry[];
  equippedWeapons: { pistol: string; primary: string; axe?: string };
  equippedSuitId: string;
  stashes: StashDef[];
  quests: QuestDef[];
  activeWaypoint: Waypoint | null;
  engine: EngineSaveState;
}

