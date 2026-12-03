import React, { useRef } from 'react';
import { getTranslations, SEASON_ORDER } from '../data/i18n';
import { formatKeyCode } from '../engine/saveSystem';
import {
  ControlMode,
  GameLanguage,
  GameSeason,
  GraphicsQuality,
  HudSnapshot,
  KeyBindings,
  SaveSlotData,
} from '../types/game';
import {
  Crosshair,
  Flower2,
  Leaf,
  LogOut,
  Monitor,
  Radio,
  SkipForward,
  Sliders,
  Smartphone,
  Snowflake,
  Sun,
} from 'lucide-react';

interface IntroCutsceneHUDProps {
  hud: HudSnapshot;
  language: GameLanguage;
  season: GameSeason;
  controlMode: ControlMode;
  graphicsQuality: GraphicsQuality;
  keyBindings: KeyBindings;
  latestSave: SaveSlotData | null;
  onChangeSeason: (s: GameSeason) => void;
  onChangeControlMode: (mode: ControlMode) => void;
  onChangeGraphics: (q: GraphicsQuality) => void;
  onContinueSave: () => void;
  onOpenSettings: () => void;
  onStartCutscene: () => void;
  onSkipToBunker: () => void;
  onExitToMainMenu?: () => void;
  onLook: (dx: number, dy: number) => void;
  onFireStart: () => void;
  onFireEnd: () => void;
}

export const IntroCutsceneHUD: React.FC<IntroCutsceneHUDProps> = ({
  hud,
  language,
  season,
  controlMode,
  graphicsQuality,
  keyBindings,
  latestSave,
  onChangeSeason,
  onChangeControlMode,
  onChangeGraphics,
  onContinueSave,
  onOpenSettings,
  onStartCutscene,
  onSkipToBunker,
  onExitToMainMenu,
  onLook,
  onFireStart,
  onFireEnd,
}) => {
  const t = getTranslations(language);
  const lookPointerId = useRef<number | null>(null);
  const lastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const firePointerId = useRef<number | null>(null);
  const lastFirePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const moveKeysSummary = `${formatKeyCode(keyBindings.moveForward)}${formatKeyCode(
    keyBindings.moveLeft
  )}${formatKeyCode(keyBindings.moveBackward)}${formatKeyCode(
    keyBindings.moveRight
  )} · ${formatKeyCode(keyBindings.sprint)} · ${formatKeyCode(keyBindings.crouch)}`;

  if (hud.phase === 'title') {
    return (
      <div className="absolute inset-0 z-30 flex flex-col justify-between bg-[#0a0c0a]/90 text-[#e5e2d9] p-6 md:p-12 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <span className="font-display text-xl tracking-wider text-[#d4a348] uppercase">
            {t.gameTitle}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#9ca396] font-mono-num hidden sm:inline">
              {t.sectorTag}
            </span>
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#1a1e1a] hover:bg-[#252b25] border border-white/15 rounded text-xs text-[#e5e2d9] cursor-pointer whitespace-nowrap"
            >
              <Sliders className="w-3.5 h-3.5 text-[#d4a348]" />
              <span>{t.settingsAndSaves}</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl my-auto py-4">
          <p className="text-xs tracking-widest text-[#d4a348] uppercase mb-2.5">
            {t.titleSubtitle}
          </p>
          <h1
            className="font-display text-3xl md:text-5xl font-bold tracking-tight text-[#f0ede4] mb-4 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {t.titleHeadline}
          </h1>
          <p className="text-sm md:text-base text-[#b8bcb2] leading-relaxed mb-6 max-w-xl">
            {t.titleBody}
          </p>

          {/* Quick Control Mode, Graphics & Season Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 max-w-3xl">
            <div className="bg-[#131713] border border-white/10 p-3 rounded">
              <div className="text-xs text-[#9ca396] mb-2">{t.controlsLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => onChangeControlMode('pc')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded text-xs cursor-pointer transition-colors ${
                    controlMode === 'pc'
                      ? 'bg-[#c28b2c] text-[#0d0f0d] font-semibold'
                      : 'bg-[#1c211c] text-[#b5b8ae] hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>{t.pcMouse}</span>
                </button>
                <button
                  onClick={() => onChangeControlMode('mobile')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded text-xs cursor-pointer transition-colors ${
                    controlMode === 'mobile'
                      ? 'bg-[#c28b2c] text-[#0d0f0d] font-semibold'
                      : 'bg-[#1c211c] text-[#b5b8ae] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{t.phone}</span>
                </button>
              </div>
            </div>

            <div className="bg-[#131713] border border-white/10 p-3 rounded">
              <div className="text-xs text-[#9ca396] mb-2">{t.graphicsLabel}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['low', t.gfxLow],
                    ['medium', t.gfxMed],
                    ['high', t.gfxHigh],
                  ] as [GraphicsQuality, string][]
                ).map(([q, label]) => (
                  <button
                    key={q}
                    onClick={() => onChangeGraphics(q)}
                    className={`py-2 px-2 rounded text-xs cursor-pointer transition-colors ${
                      graphicsQuality === q
                        ? 'bg-[#c28b2c] text-[#0d0f0d] font-semibold'
                        : 'bg-[#1c211c] text-[#b5b8ae] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#131713] border border-white/10 p-3 rounded">
              <div className="text-xs text-[#9ca396] mb-2">{t.seasonTitle}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {SEASON_ORDER.map((s) => {
                  const label =
                    s === 'spring'
                      ? t.seasonSpring
                      : s === 'summer'
                      ? t.seasonSummer
                      : s === 'autumn'
                      ? t.seasonAutumn
                      : t.seasonWinter;
                  const Icon =
                    s === 'spring'
                      ? Flower2
                      : s === 'summer'
                      ? Sun
                      : s === 'autumn'
                      ? Leaf
                      : Snowflake;
                  return (
                    <button
                      key={s}
                      onClick={() => onChangeSeason(s)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs cursor-pointer transition-colors ${
                        season === s
                          ? s === 'winter'
                            ? 'bg-sky-500 text-[#08121b] font-semibold'
                            : 'bg-[#c28b2c] text-[#0d0f0d] font-semibold'
                          : 'bg-[#1c211c] text-[#b5b8ae] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {latestSave && (
              <button
                onClick={onContinueSave}
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-sm tracking-wide rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.continueBtn} ({latestSave.engine.location === 'bunker' ? t.bunkerShort : latestSave.engine.location === 'forest' ? t.forestShort : t.zoneShort} · {latestSave.rubles} RU)
              </button>
            )}
            <button
              onClick={onStartCutscene}
              className="px-6 py-3.5 bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] font-semibold text-sm tracking-wide rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.newGameCutscene}
            </button>
            <button
              onClick={onSkipToBunker}
              className="px-5 py-3.5 bg-[#1a1e1a] hover:bg-[#252b25] border border-white/15 text-[#d6d3ca] text-sm font-medium rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.skipToBunkerBtn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-white/10 pt-5 text-xs text-[#9ca396]">
          <div>
            <div className="text-[#e5e2d9] font-medium mb-1">{t.cardMovement}</div>
            <div>{moveKeysSummary}</div>
          </div>
          <div>
            <div className="text-[#e5e2d9] font-medium mb-1">{t.cardCombat}</div>
            <div>
              LMB / {formatKeyCode(keyBindings.aim)} · {formatKeyCode(keyBindings.reload)} ·{' '}
              {formatKeyCode(keyBindings.grenade)}
            </div>
          </div>
          <div>
            <div className="text-[#e5e2d9] font-medium mb-1">{t.cardSurvival}</div>
            <div>
              {formatKeyCode(keyBindings.medkit)} ({t.medkitHud}) ·{' '}
              {formatKeyCode(keyBindings.bandage)} ({t.bandageHud}) ·{' '}
              {formatKeyCode(keyBindings.bolt)} · {formatKeyCode(keyBindings.flashlight)}
            </div>
          </div>
          <div>
            <div className="text-[#e5e2d9] font-medium mb-1">{t.cardPda}</div>
            <div>
              {formatKeyCode(keyBindings.pda)} — {t.pdaBtn} · {formatKeyCode(keyBindings.interact)} —{' '}
              {t.takeBtn}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Cutscene active phases
  const isBattle = hud.phase === 'cutscene_battle';
  const isHeli = hud.phase === 'cutscene_heli';
  const isCrash = hud.phase === 'cutscene_crash';
  const isWakeup = hud.phase === 'cutscene_wakeup';

  let blackOpacity = 0;
  if (isCrash) {
    blackOpacity = Math.min(1, Math.max(0, (hud.cutsceneTimer - 2.2) / 1.8));
  } else if (isWakeup) {
    blackOpacity = Math.max(0, 1 - hud.cutsceneTimer / 2.2);
  }

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between">
      {blackOpacity > 0.01 && (
        <div
          className="absolute inset-0 bg-black transition-opacity duration-75"
          style={{ opacity: blackOpacity }}
        />
      )}

      {/* Top letterbox bar */}
      <div className="relative z-10 h-16 bg-black/95 px-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3 text-xs text-[#b5b8ae] font-mono-num">
          <Radio className="w-4 h-4 text-[#d4a348]" />
          <span>
            {isBattle && t.cutsceneBattleTag}
            {isHeli && t.cutsceneHeliTag}
            {isCrash && t.cutsceneCrashTag}
            {isWakeup && t.cutsceneWakeupTag}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onExitToMainMenu && (
            <button
              onClick={onExitToMainMenu}
              className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 bg-[#251919] hover:bg-[#382121] border border-red-500/30 rounded text-xs text-red-200 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.exitToMenuShort}</span>
            </button>
          )}
          <button
            onClick={onSkipToBunker}
            className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 bg-[#1e221e] hover:bg-[#2c322c] border border-white/15 rounded text-xs text-[#e5e2d9] cursor-pointer whitespace-nowrap"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>{t.skip}</span>
          </button>
        </div>
      </div>

      {/* Mobile touch-look & Fire button during battle cutscene */}
      {isBattle && controlMode === 'mobile' && (
        <>
          <div
            className="absolute inset-x-0 top-16 bottom-24 z-15 pointer-events-auto touch-none"
            onPointerDown={(e) => {
              if (lookPointerId.current !== null) return;
              lookPointerId.current = e.pointerId;
              lastLookPos.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (lookPointerId.current !== e.pointerId) return;
              const dx = e.clientX - lastLookPos.current.x;
              const dy = e.clientY - lastLookPos.current.y;
              lastLookPos.current = { x: e.clientX, y: e.clientY };
              onLook(dx * 1.15, dy * 1.15);
            }}
            onPointerUp={(e) => {
              if (lookPointerId.current === e.pointerId) lookPointerId.current = null;
            }}
            onPointerCancel={(e) => {
              if (lookPointerId.current === e.pointerId) lookPointerId.current = null;
            }}
          />

          <button
            onPointerDown={(e) => {
              firePointerId.current = e.pointerId;
              lastFirePos.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
              onFireStart();
            }}
            onPointerMove={(e) => {
              if (firePointerId.current !== e.pointerId) return;
              const dx = e.clientX - lastFirePos.current.x;
              const dy = e.clientY - lastFirePos.current.y;
              lastFirePos.current = { x: e.clientX, y: e.clientY };
              onLook(dx * 1.1, dy * 1.1);
            }}
            onPointerUp={(e) => {
              if (firePointerId.current === e.pointerId) {
                firePointerId.current = null;
                onFireEnd();
              }
            }}
            onPointerCancel={(e) => {
              if (firePointerId.current === e.pointerId) {
                firePointerId.current = null;
                onFireEnd();
              }
            }}
            className="pointer-events-auto touch-none absolute bottom-28 right-5 z-20 w-20 h-20 rounded-full bg-red-700/90 active:bg-red-500 border-2 border-red-300/70 text-white flex flex-col items-center justify-center shadow-lg"
            aria-label={t.fireBtn}
          >
            <Crosshair className="w-7 h-7" />
            <span className="text-[10px] font-bold mt-0.5">{t.fireBtn}</span>
          </button>
        </>
      )}

      {/* Interactive crosshair during Monolith battle */}
      {isBattle && (
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          <Crosshair className="w-7 h-7 text-amber-400/80 mb-14" />
          <div className="bg-black/75 border border-amber-500/40 px-4 py-2 rounded text-xs text-amber-200 font-mono-num text-center max-w-[85vw]">
            {controlMode === 'mobile'
              ? `${t.cutsceneHintMobile} ${hud.cutsceneMonolithKills}`
              : `${t.cutsceneHintPc} ${hud.cutsceneMonolithKills}`}
          </div>
        </div>
      )}

      {/* Crash warning overlay */}
      {isCrash && blackOpacity < 0.7 && (
        <div className="relative z-10 mx-auto my-auto bg-red-950/80 border border-red-500/60 px-6 py-3 rounded text-center">
          <div className="font-display text-2xl tracking-wider text-red-400 uppercase">
            {t.crashAlert}
          </div>
        </div>
      )}

      {/* Bottom letterbox bar with subtitle */}
      <div className="relative z-10 min-h-24 bg-black/95 px-6 py-4 flex items-center justify-center border-t border-white/10">
        <p className="text-center text-base md:text-lg text-[#f0ede4] max-w-3xl leading-snug">
          {hud.cutsceneSubtitle}
        </p>
      </div>
    </div>
  );
};
