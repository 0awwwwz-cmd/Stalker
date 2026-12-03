import React, { useEffect, useState } from 'react';
import { ITEM_CATALOG } from '../data/catalog';
import { getTranslations } from '../data/i18n';
import { CAMPFIRE_POS, FACTION_MAP_MARKERS, STALKER_NPCS } from '../data/stalkers';
import {
  ANOMALY_ZONE_LABELS,
  HOUSE_LOCATIONS,
  RADIATION_POCKET_ZONES,
  ROAD_SEGMENTS,
  ROAD_SIGNPOSTS,
  ZONE_BOUNDS,
} from '../data/worldLayout';
import { formatKeyCode } from '../engine/saveSystem';
import {
  GameLanguage,
  GameSeason,
  InventoryEntry,
  LocationId,
  MissionGuidance,
  QuestDef,
  StashDef,
  Waypoint,
  WinterQuestStatus,
} from '../types/game';
import {
  Backpack,
  Check,
  Compass,
  Crosshair,
  Flame,
  KeyRound,
  MapPin,
  Navigation,
  Radiation,
  ScrollText,
  Shield,
  X,
} from 'lucide-react';

interface PdaModalProps {
  language: GameLanguage;
  season: GameSeason;
  winterQuestStatus: WinterQuestStatus;
  fireplaceLogs: number;
  fireplaceHeat: number;
  fireplaceExtinguished: boolean;
  traderDiscount: number;
  pdaKeyCode: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  location: LocationId;
  stashes: StashDef[];
  quests: QuestDef[];
  inventory: InventoryEntry[];
  equippedWeapons: { pistol: string; primary: string; axe?: string };
  equippedSuitId: string;
  activeWaypoint: Waypoint | null;
  missionGuidance: MissionGuidance;
  onSelectWaypoint: (wp: Waypoint) => void;
  onEquipItem: (itemId: string) => void;
  onUseConsumable: (itemId: string) => void;
  onClose: () => void;
}

type PdaTab = 'map' | 'quests' | 'inventory';

const HOUSE_MAP_MARKERS = HOUSE_LOCATIONS;
const ANOMALY_ZONES = ANOMALY_ZONE_LABELS;
const FORBIDDEN_RAD_ZONES = RADIATION_POCKET_ZONES;

export const PdaModal: React.FC<PdaModalProps> = ({
  language,
  season,
  winterQuestStatus,
  fireplaceLogs,
  fireplaceHeat,
  fireplaceExtinguished,
  traderDiscount,
  pdaKeyCode,
  playerX,
  playerZ,
  playerYaw,
  location,
  stashes,
  quests,
  inventory,
  equippedWeapons,
  equippedSuitId,
  activeWaypoint,
  missionGuidance,
  onSelectWaypoint,
  onEquipItem,
  onUseConsumable,
  onClose,
}) => {
  const t = getTranslations(language);
  const localeStr = language === 'uk' ? 'uk-UA' : language === 'en' ? 'en-US' : 'ru-RU';
  const pdaKeyLabel = formatKeyCode(pdaKeyCode);

  const [tab, setTab] = useState<PdaTab>('map');
  const [selectedStashId, setSelectedStashId] = useState<string | null>(
    stashes.find((s) => !s.looted)?.id ?? stashes[0]?.id ?? null
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.code === 'Escape' ||
        e.code === pdaKeyCode ||
        (pdaKeyCode === 'Tab' && e.code === 'KeyP')
      ) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pdaKeyCode, onClose]);

  const spanX = ZONE_BOUNDS.pdaMaxX - ZONE_BOUNDS.pdaMinX;
  const spanZ = ZONE_BOUNDS.pdaMaxZ - ZONE_BOUNDS.pdaMinZ;
  const toPctX = (wx: number) =>
    Math.max(3, Math.min(97, ((wx - ZONE_BOUNDS.pdaMinX) / spanX) * 100));
  const toPctY = (wz: number) =>
    Math.max(3, Math.min(97, ((wz - ZONE_BOUNDS.pdaMinZ) / spanZ) * 100));

  const mapPlayerX = location === 'bunker' || location === 'forest' ? 0 : playerX;
  const mapPlayerZ = location === 'bunker' ? 7 : location === 'forest' ? -5 : playerZ;
  const mapTargetX = missionGuidance.location === 'bunker' ? 0 : missionGuidance.x;
  const mapTargetZ = missionGuidance.location === 'bunker' ? 7 : missionGuidance.z;

  const pxPct = toPctX(mapPlayerX);
  const pyPct = toPctY(mapPlayerZ);
  const txPct = toPctX(mapTargetX);
  const tyPct = toPctY(mapTargetZ);

  const playerBearingDeg = (((-playerYaw * 180) / Math.PI) % 360 + 360) % 360;
  const missionArrowDeg =
    (Math.atan2(txPct - pxPct, -(tyPct - pyPct)) * 180) / Math.PI;
  const missionColor =
    missionGuidance.kind === 'take'
      ? '#facc15'
      : missionGuidance.kind === 'turnin'
      ? '#38bdf8'
      : '#22c55e';

  const selectedStash = stashes.find((s) => s.id === selectedStashId) || null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/82 p-1.5 sm:p-4 md:p-8">
      <div className="w-full max-w-5xl h-[94vh] sm:h-[85vh] bg-[#101613] border-2 border-[#394b3e] rounded flex flex-col overflow-hidden text-[#dce4dc]">
        {/* PDA Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 bg-[#151e18] border-b border-[#2c3b30]">
          <div className="flex items-center gap-3">
            <Compass className="w-5 h-5 text-emerald-400" />
            <span className="font-display text-xl tracking-wide text-emerald-300">
              {t.pdaTitle}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-[#0c110e] p-1 rounded border border-white/10">
            <button
              onClick={() => setTab('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer whitespace-nowrap ${
                tab === 'map'
                  ? 'bg-emerald-600 text-black font-semibold'
                  : 'text-[#9bb09f] hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t.tabMap}</span>
            </button>
            <button
              onClick={() => setTab('quests')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer whitespace-nowrap ${
                tab === 'quests'
                  ? 'bg-emerald-600 text-black font-semibold'
                  : 'text-[#9bb09f] hover:text-white'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>{t.tabQuests}</span>
            </button>
            <button
              onClick={() => setTab('inventory')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer whitespace-nowrap ${
                tab === 'inventory'
                  ? 'bg-emerald-600 text-black font-semibold'
                  : 'text-[#9bb09f] hover:text-white'
              }`}
            >
              <Backpack className="w-3.5 h-3.5" />
              <span>{t.tabInventory}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1d2821] hover:bg-[#27362c] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span>
              {t.closeTab} [{pdaKeyLabel}]
            </span>
          </button>
        </div>

        {/* TAB 1: MAP & SECRET STASHES */}
        {tab === 'map' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 min-h-0">
            <div className="lg:col-span-2 relative bg-[#121a14] border-b lg:border-b-0 lg:border-r border-[#2c3b30] overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #3c5442 1px, transparent 1px), linear-gradient(to bottom, #3c5442 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />

              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {ROAD_SEGMENTS.map((seg) => (
                  <line
                    key={seg.id}
                    x1={toPctX(seg.x1)}
                    y1={toPctY(seg.z1)}
                    x2={toPctX(seg.x2)}
                    y2={toPctY(seg.z2)}
                    stroke="#363c38"
                    strokeWidth={seg.kind === 'trunk' ? '1.35' : '0.95'}
                    strokeLinecap="round"
                  />
                ))}
                {ROAD_SEGMENTS.map((seg) => (
                  <line
                    key={`${seg.id}_dash`}
                    x1={toPctX(seg.x1)}
                    y1={toPctY(seg.z1)}
                    x2={toPctX(seg.x2)}
                    y2={toPctY(seg.z2)}
                    stroke="#8f865d"
                    strokeWidth="0.22"
                    strokeDasharray="1.1 1.1"
                    strokeOpacity="0.65"
                  />
                ))}
              </svg>

              {ROAD_SIGNPOSTS.filter(
                (s) => s.id.startsWith('sign_junction_') || s.id === 'sign_village_exit'
              ).map((sp) => (
                <div
                  key={sp.id}
                  title={sp.boards.map((b) => b.text).join(' / ')}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-amber-300/80 border border-black rounded-xs pointer-events-none"
                  style={{ left: `${toPctX(sp.x)}%`, top: `${toPctY(sp.z)}%` }}
                />
              ))}

              {HOUSE_MAP_MARKERS.map((h) => (
                <div
                  key={h.label}
                  title={h.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{ left: `${toPctX(h.x)}%`, top: `${toPctY(h.z)}%` }}
                >
                  <div className="w-3.5 h-2.5 bg-[#5a4e44] border border-[#8e7d6e]" />
                  <span className="text-[9px] text-[#9aa89b] mt-0.5 whitespace-nowrap">
                    {h.label}
                  </span>
                </div>
              ))}

              <div
                className="absolute border-2 border-dashed border-red-500/45 pointer-events-none"
                style={{
                  left: `${toPctX(-ZONE_BOUNDS.forbiddenX)}%`,
                  top: `${toPctY(ZONE_BOUNDS.forbiddenNorthZ)}%`,
                  width: `${toPctX(ZONE_BOUNDS.forbiddenX) - toPctX(-ZONE_BOUNDS.forbiddenX)}%`,
                  height: `${
                    toPctY(ZONE_BOUNDS.forbiddenSouthZ) - toPctY(ZONE_BOUNDS.forbiddenNorthZ)
                  }%`,
                }}
              >
                <span className="absolute -top-4 left-2 text-[10px] text-red-400/85 font-semibold whitespace-nowrap">
                  {t.forbiddenBorder}
                </span>
              </div>

              {FORBIDDEN_RAD_ZONES.map((rz) => (
                <div
                  key={rz.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${toPctX(rz.x)}%`, top: `${toPctY(rz.z)}%` }}
                >
                  <div className="w-9 h-9 rounded-full border border-red-500/50 bg-red-500/15 flex items-center justify-center">
                    <Radiation className="w-4 h-4 text-yellow-400" />
                  </div>
                  <span className="text-[10px] text-orange-300/90 whitespace-nowrap mt-0.5">
                    {rz.label}
                  </span>
                </div>
              ))}

              {ANOMALY_ZONES.map((a) => (
                <div
                  key={a.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${toPctX(a.x)}%`, top: `${toPctY(a.z)}%` }}
                >
                  <div className="w-8 h-8 rounded-full border border-amber-500/40 bg-amber-500/10" />
                  <span className="text-[10px] text-amber-400/80 whitespace-nowrap">
                    {a.label}
                  </span>
                </div>
              ))}

              <div
                title={t.campfireLabel}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                style={{ left: `${toPctX(CAMPFIRE_POS.x)}%`, top: `${toPctY(CAMPFIRE_POS.z)}%` }}
              >
                <div className="w-5 h-5 rounded-full bg-orange-500/20 border border-orange-400/70 flex items-center justify-center">
                  <Flame className="w-3 h-3 text-orange-400" />
                </div>
                <span className="text-[10px] text-orange-300 mt-0.5 whitespace-nowrap">
                  {t.campfireLabel}
                </span>
              </div>

              {STALKER_NPCS.filter((s) => !s.isCampfire).map((npc) => (
                <div
                  key={npc.id}
                  title={`${npc.name} (${npc.role})`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${toPctX(npc.x)}%`, top: `${toPctY(npc.z)}%` }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white/80" />
                  <span className="text-[9px] text-emerald-200/85 whitespace-nowrap">
                    {npc.name.split(' ')[0]}
                  </span>
                </div>
              ))}

              {FACTION_MAP_MARKERS.map((fm) => {
                const isTracked = activeWaypoint?.id === fm.id;
                const badgeClass =
                  fm.faction === 'duty'
                    ? 'bg-red-600 border-red-200 text-red-300'
                    : fm.faction === 'freedom'
                    ? 'bg-lime-500 border-lime-200 text-lime-300'
                    : fm.faction === 'bandit'
                    ? 'bg-amber-600 border-amber-200 text-amber-300'
                    : fm.faction === 'monolith'
                    ? 'bg-cyan-500 border-white text-cyan-300'
                    : 'bg-sky-600 border-sky-200 text-sky-300';
                const [dotBg, dotBorder, txtColor] = badgeClass.split(' ');
                return (
                  <button
                    key={fm.id}
                    onClick={() =>
                      onSelectWaypoint({
                        id: fm.id,
                        label: fm.label,
                        x: fm.x,
                        z: fm.z,
                        kind: 'quest',
                      })
                    }
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
                    style={{ left: `${toPctX(fm.x)}%`, top: `${toPctY(fm.z)}%` }}
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-sm border transition-transform ${dotBg} ${dotBorder} ${
                        isTracked ? 'scale-125 ring-2 ring-white/80' : 'group-hover:scale-110'
                      }`}
                    />
                    <span className={`text-[10px] font-semibold mt-0.5 whitespace-nowrap bg-black/75 px-1 rounded ${txtColor}`}>
                      {fm.label}
                    </span>
                  </button>
                );
              })}

              <button
                onClick={() =>
                  onSelectWaypoint({
                    id: 'wp_bunker',
                    label: t.bunkerFull,
                    x: 0,
                    z: 5.5,
                    kind: 'bunker',
                  })
                }
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer"
                style={{ left: `${toPctX(0)}%`, top: `${toPctY(7)}%` }}
              >
                <div className="w-4 h-4 bg-amber-500 border border-amber-200 rounded-sm" />
                <span className="text-[11px] font-semibold text-amber-300 mt-0.5 whitespace-nowrap">
                  {t.bunkerFull}
                </span>
              </button>

              {season === 'winter' && (
                <button
                  onClick={() =>
                    onSelectWaypoint({
                      id: 'wp_forest_car',
                      label: t.forestShort,
                      x: 14.2,
                      z: -5.2,
                      kind: 'quest',
                    })
                  }
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer"
                  style={{ left: `${toPctX(14.2)}%`, top: `${toPctY(-5.2)}%` }}
                >
                  <div className="w-3.5 h-3.5 bg-sky-500 border border-white rounded-xs" />
                  <span className="text-[10px] font-semibold text-sky-300 mt-0.5 whitespace-nowrap bg-black/75 px-1 rounded">
                    {t.forestShort}
                  </span>
                </button>
              )}

              {stashes.map((s) => {
                const isSelected = s.id === selectedStashId;
                const isTracked = activeWaypoint?.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStashId(s.id)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
                    style={{ left: `${toPctX(s.x)}%`, top: `${toPctY(s.z)}%` }}
                  >
                    <div
                      className={`w-3.5 h-3.5 rotate-45 border transition-transform ${
                        s.looted
                          ? 'bg-[#353d37] border-[#5b665d]'
                          : isTracked || isSelected
                          ? 'bg-emerald-400 border-white scale-125'
                          : 'bg-emerald-600 border-emerald-200 group-hover:scale-110'
                      }`}
                    />
                    <span
                      className={`text-[10px] mt-1 whitespace-nowrap px-1 rounded ${
                        s.looted
                          ? 'text-[#6c756e] line-through'
                          : isSelected
                          ? 'bg-black/80 text-emerald-300 font-semibold'
                          : 'text-emerald-200/80'
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                );
              })}

              {missionGuidance.kind !== 'done' && (
                <>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <line
                      x1={pxPct}
                      y1={pyPct}
                      x2={txPct}
                      y2={tyPct}
                      stroke={missionColor}
                      strokeWidth="0.65"
                      strokeDasharray="1.8 1.4"
                      strokeOpacity="0.85"
                    />
                  </svg>

                  {Math.hypot(txPct - pxPct, tyPct - pyPct) > 8 && (
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                      style={{
                        left: `${(pxPct + txPct) * 0.5}%`,
                        top: `${(pyPct + tyPct) * 0.5}%`,
                        transform: `translate(-50%, -50%) rotate(${missionArrowDeg}deg)`,
                      }}
                    >
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill={missionColor}
                        className="drop-shadow-[0_0_5px_rgba(0,0,0,0.95)]"
                      >
                        <polygon points="12,2 20,20 12,15.5 4,20" />
                      </svg>
                    </div>
                  )}

                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                    style={{ left: `${txPct}%`, top: `${tyPct}%` }}
                  >
                    <div
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center bg-black/75"
                      style={{ borderColor: missionColor }}
                    >
                      <Navigation
                        className="w-3.5 h-3.5"
                        style={{
                          color: missionColor,
                          transform: `rotate(${missionArrowDeg - 45}deg)`,
                        }}
                      />
                    </div>
                    <span
                      className="text-[10px] font-bold bg-black/85 px-1.5 py-0.5 rounded mt-0.5 whitespace-nowrap border border-white/15"
                      style={{ color: missionColor }}
                    >
                      {missionGuidance.kind === 'take'
                        ? t.acceptQuestBtn
                        : missionGuidance.kind === 'turnin'
                        ? t.turnInDocsBtn
                        : `${t.targetPrefix} (${missionGuidance.stepNumber}/${missionGuidance.totalSteps})`}
                    </span>
                  </div>
                </>
              )}

              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                style={{ left: `${pxPct}%`, top: `${pyPct}%` }}
              >
                <div style={{ transform: `rotate(${playerBearingDeg}deg)` }}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="#38bdf8"
                    className="drop-shadow-[0_0_4px_rgba(0,0,0,0.95)]"
                  >
                    <polygon points="12,2 19,20 12,16 5,20" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold text-sky-300 bg-black/75 px-1 rounded mt-0.5">
                  {t.youLabel}
                </span>
              </div>

              <div className="absolute top-3 left-3 right-3 bg-[#0c120e]/92 border border-white/15 rounded px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: missionColor }}>
                    <span>
                      {t.storyRoute} ({missionGuidance.stepNumber}/{missionGuidance.totalSteps}):
                    </span>
                    <span className="text-[#f0ede4] truncate">{missionGuidance.title}</span>
                  </div>
                  <div className="text-[11px] text-[#aebcae] truncate">
                    {missionGuidance.instruction}
                  </div>
                </div>
                {missionGuidance.kind !== 'done' && (
                  <button
                    onClick={() =>
                      onSelectWaypoint({
                        id: 'mission_guidance_wp',
                        label: missionGuidance.title,
                        x: mapTargetX,
                        z: mapTargetZ,
                        kind: missionGuidance.location === 'bunker' ? 'bunker' : 'quest',
                      })
                    }
                    className="px-2.5 py-1 bg-[#1e2d22] hover:bg-[#293d2e] border border-emerald-500/40 rounded text-[11px] text-emerald-300 cursor-pointer shrink-0"
                  >
                    {t.trackCompass}
                  </button>
                )}
              </div>

              {location === 'forest' && (
                <div className="absolute bottom-3 left-3 bg-[#0e1b24]/95 border border-sky-400/50 rounded px-3 py-1.5 text-xs text-sky-200 pointer-events-none">
                  <span className="font-semibold text-sky-300">{t.forestTitle}</span>
                  <span className="text-[#b8cddc] ml-2">{t.forestHint}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col p-5 bg-[#121914] overflow-y-auto">
              <h3 className="font-display text-lg text-emerald-300 mb-3">{t.secretStashes}</h3>
              <div className="space-y-2 mb-5">
                {stashes.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStashId(s.id)}
                    className={`w-full text-left p-2.5 rounded border text-xs cursor-pointer transition-colors ${
                      s.id === selectedStashId
                        ? 'bg-[#1a271f] border-emerald-500/60'
                        : 'bg-[#151e18] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={s.looted ? 'line-through text-[#6b756d]' : 'font-medium text-[#e5ede5]'}>
                        {s.name}
                      </span>
                      <span className="text-[11px] font-mono-num text-amber-400/90 shrink-0">
                        {s.looted ? t.lootedLabel : s.dangerLevel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {selectedStash && (
                <div className="mt-auto p-4 bg-[#162019] border border-emerald-500/30 rounded">
                  <div className="text-sm font-semibold text-emerald-300">{selectedStash.name}</div>
                  <p className="text-xs text-[#aebcae] mt-1.5 leading-relaxed">
                    {selectedStash.hint}
                  </p>
                  <div className="text-xs text-[#88998a] mt-3 mb-1.5 font-medium">
                    {t.expectedLoot}
                  </div>
                  <ul className="space-y-1 text-xs text-[#dce4dc] mb-4">
                    {selectedStash.loot.map((l, idx) => (
                      <li key={idx} className="flex justify-between font-mono-num">
                        <span className="truncate">{ITEM_CATALOG[l.itemId]?.name}</span>
                        <span className="text-emerald-400 shrink-0 ml-2">×{l.quantity}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() =>
                      onSelectWaypoint({
                        id: selectedStash.id,
                        label: selectedStash.name,
                        x: selectedStash.x,
                        z: selectedStash.z,
                        kind: 'stash',
                      })
                    }
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs rounded cursor-pointer"
                  >
                    {activeWaypoint?.id === selectedStash.id ? t.waypointSet : t.setWaypoint}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: QUESTS */}
        {tab === 'quests' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {season === 'winter' && (
              <div className="p-4 bg-[#1d1812] border border-amber-500/40 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="font-display text-lg text-amber-300 flex items-center gap-2">
                      <Flame className="w-4 h-4" />
                      <span>{t.winterFireplaceQuestTitle}</span>
                    </h4>
                    <span className="text-xs font-mono-num text-amber-200">
                      {winterQuestStatus === 'completed'
                        ? `${t.winterDiscountBadge} (-${Math.round(traderDiscount * 100)}%)`
                        : `${t.winterQuestActiveLabel}: ${fireplaceLogs}/6`}
                    </span>
                    <span
                      className={`text-xs font-mono-num px-2 py-0.5 rounded border ${
                        fireplaceExtinguished
                          ? 'bg-red-950/80 border-red-500/50 text-red-300'
                          : 'bg-black/40 border-amber-500/30 text-amber-200'
                      }`}
                    >
                      {fireplaceExtinguished
                        ? t.fireplaceExtinguishedFull
                        : `${t.fireplaceHeatLabel}: ${Math.round(fireplaceHeat)}%`}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbbba0] mt-1.5 max-w-2xl leading-relaxed">
                    {t.winterFireplaceQuestDesc}
                  </p>
                </div>
                <button
                  onClick={() => {
                    onSelectWaypoint({
                      id: 'winter_fireplace_wp',
                      label: t.winterFireplaceQuestTitle,
                      x: 0,
                      z: 5.1,
                      kind: 'bunker',
                    });
                    setTab('map');
                  }}
                  className="px-4 py-2 bg-[#2e2418] hover:bg-[#3d3020] border border-amber-500/40 rounded text-xs text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.showOnMap}
                </button>
              </div>
            )}
            {quests.map((q) => {
              const hasDoc =
                q.targetType === 'document' &&
                inventory.some(
                  (i) => i.itemId === q.targetId && i.quantity >= q.requiredCount
                );
              const killProgress = Math.min(q.requiredCount, q.progress || 0);
              const isKillReady =
                q.targetType === 'kill' &&
                q.status !== 'completed' &&
                killProgress >= q.requiredCount;

              const statusText =
                q.status === 'completed'
                  ? t.statusDone
                  : hasDoc
                  ? t.docsFoundHint
                  : isKillReady
                  ? `${t.readyTurnInHint} ${q.giver} (${killProgress}/${q.requiredCount})`
                  : q.targetType === 'kill' && q.status === 'active'
                  ? `${t.activeHint} (${killProgress}/${q.requiredCount})`
                  : q.status === 'available'
                  ? killProgress > 0 && q.targetType === 'kill'
                    ? `${t.availableHint} ${q.giver} (${killProgress}/${q.requiredCount})`
                    : `${t.availableHint} ${q.giver}`
                  : t.activeArrowHint;

              return (
                <div
                  key={q.id}
                  className="p-4 bg-[#151e18] border border-white/10 rounded flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="font-display text-lg text-[#f0ede4]">{q.title}</h4>
                      <span className="text-xs font-mono-num text-amber-400">{statusText}</span>
                    </div>
                    <p className="text-xs text-[#a8b8a8] mt-1.5 max-w-2xl leading-relaxed">
                      {q.description}
                    </p>
                    <div className="text-xs font-mono-num text-emerald-400 mt-2">
                      {t.rewardLabel} {q.rewardRubles.toLocaleString(localeStr)} RU
                      {q.rewardItemId ? ` + ${ITEM_CATALOG[q.rewardItemId]?.name}` : ''}
                    </div>
                  </div>

                  {q.status !== 'completed' && (
                    <button
                      onClick={() => {
                        onSelectWaypoint({
                          id: q.id,
                          label: q.title,
                          x: q.markerX,
                          z: q.markerZ,
                          kind: 'quest',
                        });
                        setTab('map');
                      }}
                      className="px-4 py-2 bg-[#233227] hover:bg-[#2d4233] border border-emerald-500/40 rounded text-xs text-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t.showOnMap}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: INVENTORY */}
        {tab === 'inventory' && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {inventory.map((entry) => {
                const def = ITEM_CATALOG[entry.itemId];
                if (!def) return null;
                const isEquipped =
                  entry.itemId === equippedWeapons.pistol ||
                  entry.itemId === equippedWeapons.primary ||
                  entry.itemId === equippedWeapons.axe ||
                  entry.itemId === equippedSuitId;
                const canEquip = def.category === 'weapon' || def.category === 'suit';
                const canUse =
                  def.category === 'medkit' ||
                  def.category === 'bandage' ||
                  def.category === 'food';

                return (
                  <div
                    key={entry.itemId}
                    className="p-3.5 bg-[#151e18] border border-white/10 rounded flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#f0ede4] flex items-center gap-2">
                        {def.category === 'weapon' && (
                          <Crosshair className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                        {def.category === 'suit' && (
                          <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        )}
                        {def.category === 'key' && (
                          <KeyRound className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        )}
                        <span className="truncate">{def.name}</span>
                        {entry.quantity > 1 && (
                          <span className="font-mono-num text-xs text-emerald-400">
                            ×{entry.quantity}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#8f9f90] mt-0.5 line-clamp-2">
                        {def.description}
                      </div>
                    </div>

                    {canEquip && (
                      <button
                        onClick={() => onEquipItem(entry.itemId)}
                        disabled={isEquipped}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#232d25] disabled:text-emerald-400 text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                      >
                        {isEquipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> {t.equippedLabel}
                          </>
                        ) : (
                          t.equipBtn
                        )}
                      </button>
                    )}

                    {canUse && (
                      <button
                        onClick={() => onUseConsumable(entry.itemId)}
                        className="px-3 py-1.5 bg-[#c28b2c] hover:bg-[#d49d3b] text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t.useBtn}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
