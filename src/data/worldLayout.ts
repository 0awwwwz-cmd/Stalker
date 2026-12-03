export const ZONE_BOUNDS = {
  forbiddenX: 156,
  forbiddenNorthZ: -296,
  forbiddenSouthZ: 16,
  clampX: 180,
  clampMinZ: -318,
  clampMaxZ: 26,
  pdaMinX: -174,
  pdaMaxX: 174,
  pdaMinZ: -312,
  pdaMaxZ: 24,
} as const;

export const FACTION_BASES = {
  bandit: { x: 92, z: -72, half: 17.5 },
  freedom: { x: -92, z: -110, half: 17.5 },
  duty: { x: 104, z: -152, half: 17.5 },
  merc: { x: -108, z: -206, half: 19.0 },
  monolith: { x: 6, z: -264, half: 24.0 }, // ЧАЭС
} as const;

export interface RoadSegmentDef {
  id: string;
  label: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  kind: 'trunk' | 'branch';
}

export const ROAD_SEGMENTS: RoadSegmentDef[] = [
  // Main North-South Trunk Highway (Rookie Village -> ЧАЭС)
  {
    id: 'road_trunk_main',
    label: 'Северный тракт на ЧАЭС',
    x1: 6,
    z1: 14,
    x2: 6,
    z2: -241.5,
    width: 7.6,
    kind: 'trunk',
  },
  // Short spur from Sidorovich Bunker entrance to main road
  {
    id: 'road_bunker_spur',
    label: 'Подъезд к бункеру Сидоровича',
    x1: 0,
    z1: 3.5,
    x2: 6,
    z2: 3.5,
    width: 4.4,
    kind: 'branch',
  },
  // Bandit Base road (East branch at z=-50 -> North gate at 92, -54.5)
  {
    id: 'road_bandit_east',
    label: 'Дорога на базу бандитов',
    x1: 6,
    z1: -50,
    x2: 92,
    z2: -50,
    width: 5.8,
    kind: 'branch',
  },
  {
    id: 'road_bandit_gate',
    label: 'Подъезд к базе бандитов',
    x1: 92,
    z1: -50,
    x2: 92,
    z2: -56.0,
    width: 6.4,
    kind: 'branch',
  },
  // Freedom Base road (West branch at z=-88 -> North gate at -92, -92.5)
  {
    id: 'road_freedom_west',
    label: 'Дорога на базу «Свободы»',
    x1: 6,
    z1: -88,
    x2: -92,
    z2: -88,
    width: 5.8,
    kind: 'branch',
  },
  {
    id: 'road_freedom_gate',
    label: 'Подъезд к базе «Свободы»',
    x1: -92,
    z1: -88,
    x2: -92,
    z2: -94.0,
    width: 6.4,
    kind: 'branch',
  },
  // Duty Base road (East branch at z=-130 -> North gate at 104, -134.5)
  {
    id: 'road_duty_east',
    label: 'Дорога на базу «Долга»',
    x1: 6,
    z1: -130,
    x2: 104,
    z2: -130,
    width: 5.8,
    kind: 'branch',
  },
  {
    id: 'road_duty_gate',
    label: 'Подъезд к базе «Долга»',
    x1: 104,
    z1: -130,
    x2: 104,
    z2: -136.0,
    width: 6.4,
    kind: 'branch',
  },
  // Mercenary Base road (West branch at z=-182 -> North gate at -108, -187.0)
  {
    id: 'road_merc_west',
    label: 'Дорога на базу наёмников',
    x1: 6,
    z1: -182,
    x2: -108,
    z2: -182,
    width: 5.8,
    kind: 'branch',
  },
  {
    id: 'road_merc_gate',
    label: 'Подъезд к базе наёмников',
    x1: -108,
    z1: -182,
    x2: -108,
    z2: -188.5,
    width: 6.6,
    kind: 'branch',
  },
];

export interface SignBoardSpec {
  arrow: 'up' | 'left' | 'right' | 'down';
  text: string;
  accent: string;
}

export interface RoadSignpostDef {
  id: string;
  x: number;
  z: number;
  rotY: number;
  boards: SignBoardSpec[];
}

export const ROAD_SIGNPOSTS: RoadSignpostDef[] = [
  {
    id: 'sign_village_exit',
    x: 10.8,
    z: -20,
    rotY: -0.25,
    boards: [
      { arrow: 'up', text: 'СЕВЕРНЫЙ ТРАКТ В ГЛУБЬ ЗОНЫ', accent: '#eab308' },
      { arrow: 'right', text: 'БАЗА БАНДИТОВ · БАЗА «ДОЛГА»', accent: '#ef4444' },
      { arrow: 'left', text: 'БАЗА «СВОБОДЫ» · НАЁМНИКИ', accent: '#84cc16' },
      { arrow: 'up', text: 'ДАЛЕКО НА СЕВЕР: ЧАЭС («МОНОЛИТ»)', accent: '#22d3ee' },
    ],
  },
  {
    id: 'sign_junction_bandit',
    x: 11.2,
    z: -45.5,
    rotY: -0.32,
    boards: [
      { arrow: 'right', text: 'ДОРОГА НА БАЗУ БАНДИТОВ', accent: '#f59e0b' },
      { arrow: 'up', text: 'ДАЛЬШЕ: «СВОБОДА» · «ДОЛГ» · ЧАЭС', accent: '#d1d5db' },
    ],
  },
  {
    id: 'sign_gate_bandit',
    x: 87.2,
    z: -45.8,
    rotY: -Math.PI / 2 - 0.25,
    boards: [
      { arrow: 'left', text: 'БАЗА БАНДИТОВ (ПРЯМО К ВОРОТАМ)', accent: '#f59e0b' },
    ],
  },
  {
    id: 'sign_junction_freedom',
    x: 0.8,
    z: -83.5,
    rotY: 0.32,
    boards: [
      { arrow: 'left', text: 'ДОРОГА НА БАЗУ «СВОБОДЫ»', accent: '#84cc16' },
      { arrow: 'up', text: 'ДАЛЬШЕ: «ДОЛГ» · НАЁМНИКИ · ЧАЭС', accent: '#d1d5db' },
    ],
  },
  {
    id: 'sign_gate_freedom',
    x: -87.2,
    z: -83.8,
    rotY: Math.PI / 2 + 0.25,
    boards: [
      { arrow: 'right', text: 'БАЗА «СВОБОДЫ» (ВОРОТА РЯДОМ)', accent: '#84cc16' },
    ],
  },
  {
    id: 'sign_junction_duty',
    x: 11.2,
    z: -125.5,
    rotY: -0.32,
    boards: [
      { arrow: 'right', text: 'ДОРОГА НА БАЗУ «ДОЛГА»', accent: '#ef4444' },
      { arrow: 'up', text: 'ДАЛЬШЕ: НАЁМНИКИ · ЧАЭС', accent: '#d1d5db' },
    ],
  },
  {
    id: 'sign_gate_duty',
    x: 99.2,
    z: -125.8,
    rotY: -Math.PI / 2 - 0.25,
    boards: [
      { arrow: 'left', text: 'УКРЕПБАЗА «ДОЛГА»', accent: '#ef4444' },
    ],
  },
  {
    id: 'sign_junction_merc',
    x: 0.8,
    z: -177.5,
    rotY: 0.32,
    boards: [
      { arrow: 'left', text: 'ДОРОГА НА БАЗУ НАЁМНИКОВ', accent: '#38bdf8' },
      { arrow: 'up', text: 'ПРЯМО: ЧАЭС («МОНОЛИТ»)', accent: '#22d3ee' },
    ],
  },
  {
    id: 'sign_gate_merc',
    x: -103.2,
    z: -177.8,
    rotY: Math.PI / 2 + 0.25,
    boards: [
      { arrow: 'right', text: 'БАЗА НАЁМНИКОВ «СИНДИКАТА»', accent: '#38bdf8' },
    ],
  },
  {
    id: 'sign_approach_monolith',
    x: 11.2,
    z: -216,
    rotY: -0.25,
    boards: [
      { arrow: 'up', text: 'ОПАСНО: ЧАЭС · САРКОФАГ «МОНОЛИТА»', accent: '#22d3ee' },
      { arrow: 'down', text: 'НАЗАД: КОРДОН · ДЕРЕВНЯ НОВИЧКОВ', accent: '#eab308' },
    ],
  },
];

export const HOUSE_LOCATIONS: {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
  ruined: boolean;
  label: string;
}[] = [
  { x: -16, z: -24, w: 9.5, d: 7.5, rot: 0.12, ruined: false, label: 'Деревня · Дом 1' },
  { x: 22, z: -28, w: 9.0, d: 7.0, rot: -0.25, ruined: true, label: 'Деревня · Руины' },
  { x: -32, z: -66, w: 10.0, d: 8.0, rot: 0.4, ruined: true, label: 'Заброшенный хутор' },
  { x: 44, z: -96, w: 9.5, d: 7.5, rot: -0.35, ruined: false, label: 'Старый склад' },
  { x: -54, z: -142, w: 11.0, d: 8.5, rot: 0.15, ruined: true, label: 'Старый КПП' },
  { x: 42, z: -196, w: 11.5, d: 9.0, rot: -0.1, ruined: true, label: 'Хутор кровососов' },
];

export const RADIATION_POCKET_ZONES = [
  { id: 'rad_pocket_1', label: 'Могильник техники', x: 70, z: -102, radius: 15 },
  { id: 'rad_pocket_2', label: 'Радиоактивный овраг', x: -70, z: -52, radius: 14 },
  { id: 'rad_pocket_3', label: 'Ядовитая лощина', x: 72, z: -216, radius: 16 },
];

export const ANOMALY_ZONE_LABELS = [
  { x: 65, z: -24, label: 'Аномальное поле' },
  { x: -34, z: -42, label: 'Жарки' },
  { x: -24, z: -116, label: 'Электры' },
  { x: 34, z: -166, label: 'Воронки' },
];
