import React from 'react';
import { COMPASS_CARDINALS, getTranslations } from '../data/i18n';
import { CAMPFIRE_POS, FACTION_MAP_MARKERS, STALKER_NPCS } from '../data/stalkers';
import { HOUSE_LOCATIONS } from '../data/worldLayout';
import { formatKeyCode } from '../engine/saveSystem';
import {
  ControlMode,
  GameLanguage,
  HudSnapshot,
  KeyBindings,
  MissionGuidance,
  Waypoint,
} from '../types/game';
import {
  AlertTriangle,
  Crosshair,
  Flame,
  Flashlight,
  Flower2,
  Heart,
  Leaf,
  Moon,
  Navigation,
  Radiation,
  Shield,
  Sliders,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface PlayerHUDProps {
  hud: HudSnapshot;
  language: GameLanguage;
  controlMode: ControlMode;
  keyBindings: KeyBindings;
  activeWaypoint: Waypoint | null;
  missionGuidance: MissionGuidance;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPda: () => void;
  onOpenMenu: () => void;
  onRequestPointerLock: () => void;
}

const MINIMAP_HOUSES = HOUSE_LOCATIONS;

export const PlayerHUD: React.FC<PlayerHUDProps> = ({
  hud,
  language,
  controlMode,
  keyBindings,
  activeWaypoint,
  missionGuidance,
  muted,
  onToggleMute,
  onOpenPda,
  onOpenMenu,
  onRequestPointerLock,
}) => {
  const t = getTranslations(language);
  const compassLabels = COMPASS_CARDINALS[language] || COMPASS_CARDINALS.ru;
  const northLabel = compassLabels[0]?.label || 'С';
  const localeStr = language === 'uk' ? 'uk-UA' : language === 'en' ? 'en-US' : 'ru-RU';

  const bearing = (((-hud.playerYaw * 180) / Math.PI) % 360 + 360) % 360;

  let waypointDeltaDeg = 0;
  let waypointDist = 0;
  if (activeWaypoint && hud.location === 'zone') {
    const dx = activeWaypoint.x - hud.playerX;
    const dz = activeWaypoint.z - hud.playerZ;
    waypointDist = Math.round(Math.hypot(dx, dz));
    const targetBearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
    waypointDeltaDeg = ((targetBearing - bearing + 540) % 360) - 180;
  }

  const effectiveTarget = (() => {
    if (hud.location === 'bunker') {
      if (missionGuidance.location === 'bunker') {
        return { x: 0, z: -1.6 };
      }
      return { x: 0, z: 4.2 };
    }
    if (hud.location === 'forest') {
      return { x: 0, z: 12.5 };
    }
    return { x: missionGuidance.x, z: missionGuidance.z };
  })();

  const mdx = effectiveTarget.x - hud.playerX;
  const mdz = effectiveTarget.z - hud.playerZ;
  const missionDist = Math.round(Math.hypot(mdx, mdz));
  const missionBearing = ((Math.atan2(mdx, -mdz) * 180) / Math.PI + 360) % 360;
  const missionDeltaDeg = ((missionBearing - bearing + 540) % 360) - 180;

  const RADAR_RANGE = hud.location === 'bunker' ? 9 : hud.location === 'forest' ? 48 : 72;
  const toRadarPct = (wx: number, wz: number) => {
    const dx = wx - hud.playerX;
    const dz = wz - hud.playerZ;
    const rightDist = dx * Math.cos(hud.playerYaw) - dz * Math.sin(hud.playerYaw);
    const forwardDist = -dx * Math.sin(hud.playerYaw) - dz * Math.cos(hud.playerYaw);
    return {
      x: 50 + (rightDist / RADAR_RANGE) * 44,
      y: 50 - (forwardDist / RADAR_RANGE) * 44,
      inRange: Math.hypot(rightDist, forwardDist) <= RADAR_RANGE * 1.02,
    };
  };

  const missionArrowColor =
    missionGuidance.kind === 'take'
      ? '#facc15'
      : missionGuidance.kind === 'turnin'
      ? '#38bdf8'
      : missionGuidance.kind === 'done'
      ? '#34d399'
      : '#22c55e';

  const missionShortText =
    hud.location === 'forest'
      ? t.forestHint
      : hud.location === 'bunker' && missionGuidance.location === 'zone'
      ? t.goToExitDoor
      : missionGuidance.kind === 'take'
      ? t.takeMissionSid
      : missionGuidance.kind === 'turnin'
      ? t.turnInDocsSid
      : missionGuidance.kind === 'done'
      ? t.storyDone
      : t.toObjective;

  const isScoped =
    hud.aiming &&
    (hud.activeWeaponId === 'vss_vintorez' || hud.activeWeaponId === 'svd_sniper');

  const radTier = (() => {
    const r = hud.radiation;
    if (r <= 0.4) {
      return {
        label: t.radNorm,
        shortLabel: t.radNorm,
        iconColor: '#9ca396',
        textClass: 'text-[#9ca396]',
        barClass: 'bg-[#555b52]',
        borderClass: 'border-white/10',
        vignetteRgba: 'rgba(34, 197, 94, 0)',
      };
    }
    if (r <= 25) {
      return {
        label: t.radGreenFull,
        shortLabel: t.radGreenShort,
        iconColor: '#22c55e',
        textClass: 'text-green-400',
        barClass: 'bg-green-500',
        borderClass: 'border-green-500/60',
        vignetteRgba: 'rgba(34, 197, 94, 0.22)',
      };
    }
    if (r <= 50) {
      return {
        label: t.radYellowFull,
        shortLabel: t.radYellowShort,
        iconColor: '#facc15',
        textClass: 'text-yellow-400',
        barClass: 'bg-yellow-400',
        borderClass: 'border-yellow-400/70',
        vignetteRgba: 'rgba(250, 204, 21, 0.28)',
      };
    }
    if (r <= 75) {
      return {
        label: t.radOrangeFull,
        shortLabel: t.radOrangeShort,
        iconColor: '#f97316',
        textClass: 'text-orange-400',
        barClass: 'bg-orange-500',
        borderClass: 'border-orange-500/80',
        vignetteRgba: 'rgba(249, 115, 22, 0.34)',
      };
    }
    return {
      label: t.radRedFull,
      shortLabel: t.radRedShort,
      iconColor: '#ef4444',
      textClass: 'text-red-500',
      barClass: 'bg-red-600',
      borderClass: 'border-red-500/90',
      vignetteRgba: 'rgba(239, 68, 68, 0.42)',
    };
  })();

  const pdaKey = formatKeyCode(keyBindings.pda);
  const bandageKey = formatKeyCode(keyBindings.bandage);
  const medkitKey = formatKeyCode(keyBindings.medkit);
  const grenadeKey = formatKeyCode(keyBindings.grenade);
  const lightKey = formatKeyCode(keyBindings.flashlight);
  const moveKeysHint = `${formatKeyCode(keyBindings.moveForward)}${formatKeyCode(
    keyBindings.moveLeft
  )}${formatKeyCode(keyBindings.moveBackward)}${formatKeyCode(keyBindings.moveRight)} · ${formatKeyCode(
    keyBindings.sprint
  )}`;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none">
      {/* Damage red vignette */}
      {hud.damageFlash > 0.01 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 120px 45px rgba(185, 28, 28, ${Math.min(0.85, hud.damageFlash)})`,
          }}
        />
      )}

      {/* Radiation edge tint matching current 4-tier level */}
      {hud.radiation > 0.4 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 90px 24px ${radTier.vignetteRgba}`,
          }}
        />
      )}

      {/* Active Emission crimson-violet edge vignette when exposed */}
      {hud.emissionPhase === 'active' && !hud.emissionSheltered && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: 'inset 0 0 130px 44px rgba(190, 24, 93, 0.42)',
          }}
        />
      )}

      {/* Sniper Scope Overlay */}
      {isScoped && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[420px] h-[420px] rounded-full border-[60px] border-black/95 shadow-[0_0_0_9999px_rgba(0,0,0,0.88)] relative flex items-center justify-center">
            <div className="absolute inset-x-0 h-[1px] bg-black/80" />
            <div className="absolute inset-y-0 w-[1px] bg-black/80" />
            <div className="w-2 h-2 rounded-full bg-red-500/80" />
          </div>
        </div>
      )}

      {/* TOP BAR: Location + Compass + Mute/PDA quick triggers */}
      <div className="absolute top-2 sm:top-3 inset-x-2 sm:inset-x-4 flex items-start justify-between gap-2 sm:gap-4">
        <div className="bg-[#111411]/90 border border-white/10 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded text-[11px] sm:text-xs max-w-[58vw] sm:max-w-none">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display text-sm tracking-wide text-[#d4a348]">
              {hud.location === 'bunker'
                ? t.bunkerTitle
                : hud.location === 'forest'
                ? t.forestTitle
                : t.zoneTitle}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                hud.playerFaction === 'duty'
                  ? 'bg-red-950/80 border-red-500/50 text-red-300'
                  : hud.playerFaction === 'freedom'
                  ? 'bg-lime-950/80 border-lime-500/50 text-lime-300'
                  : 'bg-[#1c211c] border-white/15 text-[#c8cfc6]'
              }`}
            >
              {hud.playerFaction === 'duty'
                ? t.factionDuty
                : hud.playerFaction === 'freedom'
                ? t.factionFreedom
                : t.factionLoner}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-mono-num px-1.5 py-0.5 rounded border ${
                hud.timeOfDay === 'night'
                  ? 'bg-[#141d2e] border-sky-400/40 text-sky-300'
                  : 'bg-[#262216] border-amber-400/40 text-amber-300'
              }`}
            >
              {hud.timeOfDay === 'night' ? (
                <>
                  <Moon className="w-3 h-3" />
                  <span>{t.nightLabel}</span>
                </>
              ) : (
                <>
                  <Sun className="w-3 h-3" />
                  <span>{t.dayLabel}</span>
                </>
              )}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-mono-num px-1.5 py-0.5 rounded border ${
                hud.season === 'winter'
                  ? 'bg-sky-950/80 border-sky-400/50 text-sky-200'
                  : hud.season === 'autumn'
                  ? 'bg-amber-950/75 border-amber-500/40 text-amber-200'
                  : hud.season === 'spring'
                  ? 'bg-emerald-950/75 border-emerald-500/40 text-emerald-200'
                  : 'bg-[#1c2319] border-lime-500/35 text-lime-200'
              }`}
            >
              {hud.season === 'winter' ? (
                <>
                  <Snowflake className="w-3 h-3" />
                  <span>{t.seasonWinter}</span>
                </>
              ) : hud.season === 'autumn' ? (
                <>
                  <Leaf className="w-3 h-3" />
                  <span>{t.seasonAutumn}</span>
                </>
              ) : hud.season === 'spring' ? (
                <>
                  <Flower2 className="w-3 h-3" />
                  <span>{t.seasonSpring}</span>
                </>
              ) : (
                <>
                  <Sun className="w-3 h-3" />
                  <span>{t.seasonSummer}</span>
                </>
              )}
            </span>
          </div>
          <div className="text-[#9ca396] font-mono-num mt-0.5 flex flex-wrap items-center gap-x-2">
            <span>
              {hud.rubles.toLocaleString(localeStr)} RU · {t.eliminatedStat}: {hud.killsTotal}
            </span>
            {hud.season === 'winter' && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] ${
                  hud.fireplaceExtinguished
                    ? 'bg-red-950/80 border-red-500/50 text-red-300'
                    : hud.fireplaceHeat <= 20
                    ? 'bg-orange-950/80 border-orange-400/60 text-orange-300 animate-pulse'
                    : hud.fireplaceHeat >= 99.5
                    ? 'bg-emerald-950/75 border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
                }`}
              >
                <Flame className="w-3 h-3 shrink-0" />
                <span>
                  {hud.fireplaceExtinguished
                    ? `0% · ${t.fireplaceExtinguishedShort}`
                    : `${Math.round(hud.fireplaceHeat)}%`}
                </span>
                {(hud.winterQuestStatus !== 'available' || hud.fireplaceLogs > 0) && (
                  <span className="text-[#cbd2c7]">
                    · {hud.fireplaceLogs}/{hud.fireplaceLogs >= 6 ? 12 : 6}
                  </span>
                )}
                {hud.traderDiscount > 0 && (
                  <span className="text-emerald-300 font-semibold">
                    (-{Math.round(hud.traderDiscount * 100)}%)
                  </span>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Tactical Compass */}
        <div className="bg-[#111411]/90 border border-white/10 px-4 py-1.5 rounded w-80 hidden md:flex flex-col items-center">
          <div className="relative w-full h-5 overflow-hidden text-[11px] font-mono-num text-[#a6aba0]">
            {compassLabels.map((c) => {
              const delta = ((c.deg - bearing + 540) % 360) - 180;
              if (Math.abs(delta) > 75) return null;
              const pct = 50 + (delta / 75) * 48;
              return (
                <span
                  key={c.label}
                  className={`absolute top-0 -translate-x-1/2 ${
                    c.label === northLabel ? 'text-[#d4a348] font-bold' : ''
                  }`}
                  style={{ left: `${pct}%` }}
                >
                  {c.label}
                </span>
              );
            })}
            {activeWaypoint && hud.location === 'zone' && (
              <span
                className="absolute top-0 -translate-x-1/2 text-emerald-400 font-bold"
                style={{
                  left: `${50 + (Math.max(-72, Math.min(72, waypointDeltaDeg)) / 75) * 48}%`,
                }}
              >
                ◆
              </span>
            )}
          </div>
          {activeWaypoint && hud.location === 'zone' ? (
            <div className="text-[11px] text-emerald-400 font-mono-num truncate max-w-full">
              {t.targetPrefix}: {activeWaypoint.label} ({waypointDist} м)
            </div>
          ) : (
            <div className="text-[11px] text-[#7c8278]">
              {hud.location === 'bunker'
                ? t.exitDoorHint
                : hud.location === 'forest'
                ? t.forestHint
                : `${t.openPdaHint} [${pdaKey}]`}
            </div>
          )}
        </div>

        {/* Top-Right Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={onOpenPda}
            className="bg-[#111411]/90 hover:bg-[#1c211c] border border-white/15 px-3 py-2 rounded text-xs text-[#e5e2d9] cursor-pointer whitespace-nowrap"
          >
            {t.pdaBtn} {controlMode === 'pc' ? `[${pdaKey}]` : ''}
          </button>
          <button
            onClick={onOpenMenu}
            className="flex items-center gap-1.5 bg-[#111411]/90 hover:bg-[#1c211c] border border-white/15 px-3 py-2 rounded text-xs text-[#e5e2d9] cursor-pointer whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5 text-[#d4a348]" />
            <span>{t.menuBtn}</span>
          </button>
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="bg-[#111411]/90 hover:bg-[#1c211c] border border-white/15 p-2 rounded text-[#e5e2d9] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* TACTICAL MINIMAP WITH DIRECTIONAL MISSION ARROW (TOP LEFT) */}
      <div className="absolute top-[90px] sm:top-[74px] left-2 sm:left-4 w-28 sm:w-44 bg-[#101511]/92 border border-white/12 rounded overflow-hidden">
        <div className="relative h-24 sm:h-36 overflow-hidden border-b border-white/10">
          <div className="absolute inset-2 rounded-full border border-emerald-500/15" />
          <div className="absolute inset-7 rounded-full border border-emerald-500/10" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/5" />
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/5" />

          {hud.location === 'zone' ? (
            <>
              {MINIMAP_HOUSES.map((h, i) => {
                const p = toRadarPct(h.x, h.z);
                if (!p.inRange) return null;
                return (
                  <div
                    key={i}
                    className="absolute w-2.5 h-2 bg-[#7a6b5d] border border-[#a89684] -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  />
                );
              })}

              {(() => {
                const b = toRadarPct(0, 5.5);
                if (!b.inRange) return null;
                return (
                  <div
                    className="absolute w-2.5 h-2.5 bg-amber-500 border border-amber-200 rounded-xs -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  />
                );
              })()}

              {(() => {
                const cf = toRadarPct(CAMPFIRE_POS.x, CAMPFIRE_POS.z);
                if (!cf.inRange) return null;
                return (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-orange-400"
                    style={{ left: `${cf.x}%`, top: `${cf.y}%` }}
                  >
                    <Flame className="w-3 h-3" />
                  </div>
                );
              })()}

              {STALKER_NPCS.map((npc) => {
                const np = toRadarPct(npc.x, npc.z);
                if (!np.inRange) return null;
                return (
                  <div
                    key={npc.id}
                    className="absolute w-1.5 h-1.5 rounded-full bg-emerald-400 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${np.x}%`, top: `${np.y}%` }}
                  />
                );
              })}

              {FACTION_MAP_MARKERS.map((fc) => {
                const fp = toRadarPct(fc.x, fc.z);
                if (!fp.inRange) return null;
                const dotClass =
                  fc.faction === 'duty'
                    ? 'bg-red-500 border-white'
                    : fc.faction === 'freedom'
                    ? 'bg-lime-400 border-black'
                    : fc.faction === 'merc'
                    ? 'bg-sky-400 border-white'
                    : fc.faction === 'monolith'
                    ? 'bg-cyan-400 border-white'
                    : 'bg-amber-600 border-white';
                return (
                  <div
                    key={fc.id}
                    className={`absolute w-2.5 h-2.5 rounded-xs border -translate-x-1/2 -translate-y-1/2 ${dotClass}`}
                    style={{ left: `${fp.x}%`, top: `${fp.y}%` }}
                  />
                );
              })}
              {hud.season === 'winter' &&
                (() => {
                  const fc = toRadarPct(14.2, -5.2);
                  if (!fc.inRange) return null;
                  return (
                    <div
                      className="absolute w-2.5 h-2.5 rounded-xs bg-sky-400 border border-white -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${fc.x}%`, top: `${fc.y}%` }}
                    />
                  );
                })()}
            </>
          ) : hud.location === 'forest' ? (
            (() => {
              const car = toRadarPct(0, 12.5);
              const fire = toRadarPct(-3.8, 7.6);
              const cabin = toRadarPct(-24, -24);
              return (
                <>
                  {cabin.inRange && (
                    <div
                      className="absolute w-2.5 h-2 bg-[#7a6b5d] border border-[#d6e3ed] -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${cabin.x}%`, top: `${cabin.y}%` }}
                    />
                  )}
                  {fire.inRange && (
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 text-orange-400"
                      style={{ left: `${fire.x}%`, top: `${fire.y}%` }}
                    >
                      <Flame className="w-3 h-3" />
                    </div>
                  )}
                  {car.inRange && (
                    <div
                      className="absolute w-3 h-2 rounded-xs bg-sky-400 border border-white -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${car.x}%`, top: `${car.y}%` }}
                    />
                  )}
                </>
              );
            })()
          ) : (
            (() => {
              const sid = toRadarPct(0, -1.6);
              const door = toRadarPct(0, 4.2);
              return (
                <>
                  <div
                    className="absolute w-2.5 h-2.5 rounded-full bg-amber-400 border border-white -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${sid.x}%`, top: `${sid.y}%` }}
                  />
                  <div
                    className="absolute w-3 h-1.5 bg-emerald-400 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${door.x}%`, top: `${door.y}%` }}
                  />
                </>
              );
            })()
          )}

          {activeWaypoint && hud.location === 'zone' && (
            <div
              className="absolute left-1/2 top-1/2 w-0 h-0"
              style={{ transform: `rotate(${waypointDeltaDeg}deg)` }}
            >
              <div className="absolute left-1/2 -translate-x-1/2 -top-11 sm:-top-13 text-emerald-400 text-[10px] font-bold leading-none">
                ◆
              </div>
            </div>
          )}

          {missionGuidance.kind !== 'done' && (
            <div
              className="absolute left-1/2 top-1/2 w-0 h-0"
              style={{ transform: `rotate(${missionDeltaDeg}deg)` }}
            >
              <div className="absolute left-1/2 -translate-x-1/2 -top-11 sm:-top-13 flex flex-col items-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={missionArrowColor}
                  className="drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]"
                >
                  <polygon points="12,2 20,20 12,15.5 4,20" />
                </svg>
              </div>
            </div>
          )}

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#38bdf8">
              <polygon points="12,3 19,20 12,16 5,20" />
            </svg>
          </div>

          <span className="absolute top-1 right-1.5 text-[9px] font-mono-num text-[#8f998f]">
            {hud.location === 'bunker'
              ? t.bunkerTag
              : hud.location === 'forest'
              ? t.forestTag
              : t.radarTag}
          </span>
        </div>

        <div className="px-2 py-1.5 text-[10px] leading-tight bg-[#0d120e]">
          <div className="flex items-center justify-between gap-1 font-mono-num">
            <span className="flex items-center gap-1 font-semibold" style={{ color: missionArrowColor }}>
              <Navigation
                className="w-3 h-3 shrink-0"
                style={{ transform: `rotate(${missionDeltaDeg - 45}deg)` }}
              />
              <span>
                {t.missionLabel} {missionGuidance.stepNumber}/{missionGuidance.totalSteps}
              </span>
            </span>
            {missionGuidance.kind !== 'done' && (
              <span className="text-[#c8cfc6]">{missionDist} м</span>
            )}
          </div>
          <div className="text-[#aeb7ac] truncate mt-0.5">{missionShortText}</div>
        </div>
      </div>

      {/* EMISSION ALERT BANNER */}
      {hud.emissionPhase !== 'idle' && (
        <div
          className={`absolute ${
            hud.inForbiddenZone || hud.radiation > 0.4 ? 'top-[132px]' : 'top-16'
          } left-1/2 -translate-x-1/2 px-4 py-2 rounded border flex items-center gap-3 max-w-[92vw] ${
            hud.emissionSheltered
              ? 'bg-[#121a14]/95 border-emerald-500/70'
              : hud.emissionPhase === 'active'
              ? 'bg-[#2a0b16]/95 border-rose-500'
              : 'bg-[#211018]/95 border-amber-500/80'
          }`}
        >
          <AlertTriangle
            className={`w-5 h-5 shrink-0 ${
              hud.emissionSheltered
                ? 'text-emerald-400'
                : hud.emissionPhase === 'active'
                ? 'text-rose-400'
                : 'text-amber-400'
            }`}
          />
          <div className="text-left min-w-0">
            <div
              className={`text-xs font-bold tracking-wide uppercase ${
                hud.emissionSheltered
                  ? 'text-emerald-300'
                  : hud.emissionPhase === 'active'
                  ? 'text-rose-300'
                  : 'text-amber-300'
              }`}
            >
              {hud.emissionPhase === 'warning'
                ? `${t.emissionWarning} · ${Math.ceil(hud.emissionTimer)} s`
                : `${t.emissionActive} · ${Math.ceil(hud.emissionTimer)} s`}
            </div>
            <div className="text-[11px] text-[#e5e2d9]">
              {hud.emissionSheltered ? t.emissionSheltered : t.emissionSeekShelter}
            </div>
          </div>
        </div>
      )}

      {/* FORBIDDEN ZONE & RADIATION LEVEL ALERT BANNER */}
      {(hud.inForbiddenZone || hud.radiation > 0.4) && hud.location === 'zone' && (
        <div
          className={`absolute top-16 left-1/2 -translate-x-1/2 bg-[#111411]/95 border ${radTier.borderClass} px-4 py-2 rounded flex items-center gap-3`}
        >
          <Radiation className="w-6 h-6 shrink-0" style={{ color: radTier.iconColor }} />
          <div className="text-left">
            <div className={`text-xs font-bold tracking-wide uppercase ${radTier.textClass}`}>
              {hud.inForbiddenZone ? t.forbiddenZoneRad : t.radContamination}
            </div>
            <div className="text-[11px] font-mono-num text-[#d5d8cf] flex items-center gap-2">
              <span className={radTier.textClass}>{radTier.label}</span>
              <span>·</span>
              <span>{Math.round(hud.radiation)}%</span>
              {hud.inForbiddenZone && (
                <span className="text-[#9ca396] hidden sm:inline">· {t.leaveSector}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CENTER CROSSHAIR + INTERACT + CLICK TO LOCK */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {!isScoped && (
          <div className="relative flex items-center justify-center">
            <Crosshair
              className={`w-6 h-6 transition-transform duration-75 ${
                hud.aiming ? 'scale-75 text-amber-300' : 'text-white/75'
              }`}
            />
            {hud.hitMarkerTimer > 0 && (
              <span className="absolute text-red-500 font-bold text-lg leading-none">✕</span>
            )}
          </div>
        )}

        {hud.interactPrompt && (controlMode === 'pc' || !hud.interactActionType) && (
          <div className="mt-10 bg-[#111411]/92 border border-[#d4a348]/60 px-4 py-2 rounded text-xs sm:text-sm text-[#f5e6c8] font-medium text-center max-w-[80vw]">
            {hud.interactPrompt}
          </div>
        )}

        {!hud.pointerLocked && controlMode === 'pc' && (
          <div className="pointer-events-auto mt-6 flex flex-col items-center gap-1.5">
            <button
              onClick={onRequestPointerLock}
              className="bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] px-4 py-2 rounded text-xs font-semibold cursor-pointer shadow-lg"
            >
              {t.clickForFps}
            </button>
            <div className="bg-[#111411]/85 px-2.5 py-1 rounded text-[11px] text-[#b5b8ae]">
              {moveKeysHint} · {t.fpsQuickHint}
            </div>
          </div>
        )}
      </div>

      {/* TOAST NOTIFICATION */}
      {hud.toastMessage && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 bg-[#161a15]/95 border border-[#d4a348]/50 px-4 py-2 rounded text-xs text-[#f0ede4] font-medium">
          {hud.toastMessage}
        </div>
      )}

      {/* ANOMALY / RADIATION DETECTOR */}
      {(hud.anomalyProximity > 0.1 || hud.bleeding > 0) && (
        <div className="absolute bottom-32 left-4 bg-[#111411]/90 border border-white/10 px-3 py-2 rounded flex flex-col gap-1.5 text-xs">
          {hud.anomalyProximity > 0.1 && (
            <div className="flex items-center gap-2 text-amber-400 font-mono-num">
              <span>{t.anomalyDetector}</span>
              <span className="font-bold">
                {hud.anomalyProximity > 0.7 ? t.dangerClose : t.nearby}
              </span>
            </div>
          )}
          {hud.bleeding > 0 && (
            <div className="text-red-400 font-medium">
              {t.bleedingHint} [{bandageKey}]
            </div>
          )}
        </div>
      )}

      {/* NEARBY CAMPFIRE LIVE SPEECH / ANECDOTE / GUITAR SUBTITLE */}
      {hud.nearbyCampfireLine && hud.location === 'zone' && (
        <div className="absolute bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 max-w-lg w-[90%] bg-[#121611]/92 border border-amber-500/45 px-4 py-2 rounded text-center text-xs text-[#f5e7c9] shadow-lg">
          <span className="text-amber-400 font-semibold mr-1.5">{t.campfireTag}</span>
          <span>{hud.nearbyCampfireLine}</span>
        </div>
      )}

      {/* BOTTOM LEFT: VITALS & SUIT */}
      <div
        className={`absolute bottom-2 left-2 bg-[#111411]/92 border border-white/10 rounded ${
          controlMode === 'mobile'
            ? 'p-2 w-40 sm:w-48'
            : 'sm:bottom-4 sm:left-4 p-2 sm:p-3.5 w-44 sm:w-72'
        }`}
      >
        <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#b5b8ae] mb-1 sm:mb-1.5">
          <span className="truncate">{hud.equippedSuitName}</span>
          <span className="font-mono-num text-[#e5e2d9]">
            {Math.round(hud.hp)}/{hud.maxHp}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
          <Heart className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <div className="flex-1 h-2 bg-[#232723] rounded-sm overflow-hidden">
            <div
              className="h-full bg-red-600 transition-all duration-100"
              style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
            />
          </div>
        </div>

        {controlMode === 'pc' && (
          <div className="hidden sm:flex items-center gap-2 mb-2">
            <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <div className="flex-1 h-1.5 bg-[#232723] rounded-sm overflow-hidden">
              <div
                className="h-full bg-sky-500"
                style={{ width: `${Math.round(hud.armor * 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-mono-num text-[#9ca396] w-9 text-right">
              {Math.round(hud.armor * 100)}%
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:gap-3 text-[10px] sm:text-[11px] font-mono-num">
          <div>
            <div className="flex justify-between text-[#9ca396] mb-0.5">
              <span className={hud.isSprinting ? 'text-amber-300 font-bold' : ''}>
                {hud.isSprinting ? t.sprintHud : t.staminaHud}
              </span>
              <span>{Math.round(hud.stamina)}%</span>
            </div>
            <div className="h-1.5 bg-[#232723] rounded-sm overflow-hidden">
              <div
                className={`h-full ${hud.isSprinting ? 'bg-amber-300' : 'bg-amber-400'}`}
                style={{ width: `${Math.max(0, Math.min(100, hud.stamina))}%` }}
              />
            </div>
          </div>

          <div>
            <div className={`flex justify-between mb-0.5 ${radTier.textClass}`}>
              <span className="flex items-center gap-1 font-semibold">
                <Radiation className="w-3.5 h-3.5 shrink-0" style={{ color: radTier.iconColor }} />
                <span>{radTier.shortLabel}</span>
              </span>
              <span>{Math.round(hud.radiation)}%</span>
            </div>
            <div className="h-1.5 bg-[#232723] rounded-sm overflow-hidden grid grid-cols-4 gap-[1px]">
              <div
                className={`h-full ${hud.radiation > 0 ? 'bg-green-500' : 'bg-transparent'}`}
                style={{ opacity: hud.radiation > 0 ? Math.min(1, hud.radiation / 25) : 0 }}
              />
              <div
                className={`h-full ${hud.radiation > 25 ? 'bg-yellow-400' : 'bg-transparent'}`}
                style={{ opacity: hud.radiation > 25 ? Math.min(1, (hud.radiation - 25) / 25) : 0 }}
              />
              <div
                className={`h-full ${hud.radiation > 50 ? 'bg-orange-500' : 'bg-transparent'}`}
                style={{ opacity: hud.radiation > 50 ? Math.min(1, (hud.radiation - 50) / 25) : 0 }}
              />
              <div
                className={`h-full ${hud.radiation > 75 ? 'bg-red-600' : 'bg-transparent'}`}
                style={{ opacity: hud.radiation > 75 ? Math.min(1, (hud.radiation - 75) / 25) : 0 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT: WEAPON, AMMO & QUICK SLOTS */}
      <div
        className={`absolute bottom-2 right-2 bg-[#111411]/92 border border-white/10 rounded text-right ${
          controlMode === 'mobile'
            ? 'p-2 w-40 sm:w-48'
            : 'sm:bottom-4 sm:right-4 p-2 sm:p-3.5 w-44 sm:w-72'
        }`}
      >
        <div className="text-[11px] sm:text-xs text-[#d4a348] font-medium truncate">
          {hud.activeWeaponName}
        </div>
        <div className="font-mono-num text-lg sm:text-2xl font-bold text-[#f0ede4] mt-0.5">
          {hud.activeWeaponId === 'chainsaw' ? (
            <span className="text-xs sm:text-sm text-orange-300">{t.chainsawMeleeHud}</span>
          ) : hud.activeWeaponId === 'axe_tool' ? (
            <span className="text-xs sm:text-sm text-amber-300">{t.axeMeleeHud}</span>
          ) : hud.reloading ? (
            <span className="text-xs sm:text-sm text-amber-400">{t.reloadingHud}</span>
          ) : (
            <>
              {hud.magAmmo}{' '}
              <span className="text-xs sm:text-sm font-normal text-[#8e9488]">/ {hud.reserveAmmo}</span>
            </>
          )}
        </div>

        {controlMode === 'pc' && (
          <div className="hidden sm:grid mt-2.5 pt-2 border-t border-white/10 grid-cols-4 gap-1.5 text-center text-[11px] font-mono-num">
            <div className="bg-[#1b1f1b] px-1.5 py-1 rounded">
              <div className="text-[#9ca396]">
                [{medkitKey}] {t.medkitHud}
              </div>
              <div className="text-[#e5e2d9] font-semibold">{hud.medkitsCount}</div>
            </div>
            <div className="bg-[#1b1f1b] px-1.5 py-1 rounded">
              <div className="text-[#9ca396]">
                [{bandageKey}] {t.bandageHud}
              </div>
              <div className="text-[#e5e2d9] font-semibold">{hud.bandagesCount}</div>
            </div>
            <div className="bg-[#1b1f1b] px-1.5 py-1 rounded">
              <div className="text-[#9ca396]">
                [{grenadeKey}] {t.grenadeHud}
              </div>
              <div className="text-[#e5e2d9] font-semibold">{hud.grenadesCount}</div>
            </div>
            <div className="bg-[#1b1f1b] px-1.5 py-1 rounded flex flex-col items-center justify-center">
              <div className="text-[#9ca396]">
                [{lightKey}] {t.lightHud}
              </div>
              <Flashlight
                className={`w-3.5 h-3.5 mt-0.5 ${
                  hud.flashlightOn ? 'text-amber-300' : 'text-[#555b52]'
                }`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
