import React, { useRef, useState } from 'react';
import { getTranslations } from '../data/i18n';
import { GameLanguage, HudSnapshot } from '../types/game';
import {
  Crosshair,
  Eye,
  Flashlight,
  Hand,
  RefreshCw,
} from 'lucide-react';

interface MobileControlsProps {
  hud: HudSnapshot;
  language: GameLanguage;
  onMove: (x: number, y: number, sprint: boolean) => void;
  onLook: (dx: number, dy: number) => void;
  onFireStart: () => void;
  onFireEnd: () => void;
  onToggleAim: () => void;
  onReload: () => void;
  onJump: () => void;
  onInteract: () => void;
  onThrowGrenade: () => void;
  onThrowBolt: () => void;
  onUseMedkit: () => void;
  onUseBandage: () => void;
  onToggleFlashlight: () => void;
  onSwitchWeapon: () => void;
  onToggleSprint: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  language,
  onMove,
  onLook,
  onFireStart,
  onFireEnd,
  onToggleAim,
  onReload,
  onJump,
  onInteract,
  onThrowGrenade,
  onThrowBolt,
  onUseMedkit,
  onUseBandage,
  onToggleFlashlight,
  onSwitchWeapon,
  onToggleSprint,
}) => {
  const t = getTranslations(language);

  const leftZoneRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef<{ x: number; y: number } | null>(null);
  const [joyVisual, setJoyVisual] = useState<{
    active: boolean;
    ox: number;
    oy: number;
    kx: number;
    ky: number;
    sprinting: boolean;
  }>({ active: false, ox: 0, oy: 0, kx: 0, ky: 0, sprinting: false });

  const lookPointerId = useRef<number | null>(null);
  const lastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const firePointerId = useRef<number | null>(null);
  const lastFirePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const MAX_RADIUS = 48;

  const updateFloatingJoystick = (clientX: number, clientY: number) => {
    const zone = leftZoneRef.current;
    const origin = joyOrigin.current;
    if (!zone || !origin) return;
    const rect = zone.getBoundingClientRect();

    let dx = clientX - origin.x;
    let dy = clientY - origin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }

    let normX = dx / MAX_RADIUS;
    let normY = -dy / MAX_RADIUS;
    if (Math.hypot(normX, normY) < 0.1) {
      normX = 0;
      normY = 0;
    }

    const sprint = dist > MAX_RADIUS * 0.72 && normY > 0.35;
    setJoyVisual({
      active: true,
      ox: origin.x - rect.left,
      oy: origin.y - rect.top,
      kx: dx,
      ky: dy,
      sprinting: sprint,
    });
    onMove(normX, normY, sprint);
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    joyOrigin.current = null;
    setJoyVisual({ active: false, ox: 0, oy: 0, kx: 0, ky: 0, sprinting: false });
    onMove(0, 0, false);
  };

  return (
    <div className="absolute inset-0 z-15 pointer-events-none select-none touch-none">
      {/* LEFT DYNAMIC JOYSTICK ZONE */}
      <div
        ref={leftZoneRef}
        className="absolute top-48 left-0 right-[54%] bottom-16 pointer-events-auto touch-none"
        onPointerDown={(e) => {
          if (joyPointerId.current !== null) return;
          joyPointerId.current = e.pointerId;
          joyOrigin.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFloatingJoystick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (joyPointerId.current !== e.pointerId) return;
          updateFloatingJoystick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (joyPointerId.current === e.pointerId) {
            resetJoystick();
          }
        }}
        onPointerCancel={(e) => {
          if (joyPointerId.current === e.pointerId) {
            resetJoystick();
          }
        }}
      >
        {!joyVisual.active && (
          <div className="absolute bottom-6 left-5 w-28 h-28 rounded-full bg-[#111411]/55 border-2 border-white/18 flex items-center justify-center pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-[#c28b2c]/70 border border-white/35" />
          </div>
        )}

        {joyVisual.active && (
          <div
            className={`absolute w-28 h-28 -ml-14 -mt-14 rounded-full bg-[#111411]/70 border-2 flex items-center justify-center pointer-events-none ${
              joyVisual.sprinting ? 'border-amber-400/80' : 'border-white/25'
            }`}
            style={{ left: `${joyVisual.ox}px`, top: `${joyVisual.oy}px` }}
          >
            {joyVisual.sprinting && (
              <span className="absolute -top-5 text-[10px] font-bold tracking-wider text-amber-300 bg-black/75 px-1.5 py-0.5 rounded">
                {t.mobRun}
              </span>
            )}
            <div
              className="w-11 h-11 rounded-full bg-[#c28b2c]/90 border border-white/50 shadow-md"
              style={{
                transform: `translate(${joyVisual.kx}px, ${joyVisual.ky}px)`,
              }}
            />
          </div>
        )}
      </div>

      {/* RIGHT-SIDE TOUCH LOOK SURFACE */}
      <div
        className="absolute top-14 right-0 bottom-0 left-[46%] pointer-events-auto touch-none"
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
          if (lookPointerId.current === e.pointerId) {
            lookPointerId.current = null;
          }
        }}
        onPointerCancel={(e) => {
          if (lookPointerId.current === e.pointerId) {
            lookPointerId.current = null;
          }
        }}
      />

      {/* SPRINT TOGGLE BUTTON */}
      <button
        onClick={onToggleSprint}
        className={`pointer-events-auto absolute bottom-36 left-4 px-3.5 py-2 rounded-full border text-[11px] font-bold tracking-wide shadow-md ${
          hud.sprintToggled || hud.isSprinting
            ? 'bg-amber-500 border-amber-200 text-black'
            : 'bg-[#141814]/88 border-white/20 text-[#e5e2d9]'
        }`}
      >
        {hud.sprintToggled ? t.mobRunOn : t.mobRun}
      </button>

      {/* INTERACT BUTTON */}
      {hud.interactPrompt && hud.interactActionType && (
        <button
          onClick={onInteract}
          className="pointer-events-auto absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2.5 bg-[#c28b2c] active:bg-[#e0a642] text-[#0d0f0d] font-semibold text-xs sm:text-sm rounded shadow-lg max-w-[60vw]"
        >
          <Hand className="w-4 h-4 shrink-0" />
          <span className="truncate">{hud.interactPrompt.replace(/^\[[^\]]+\]\s*/, '')}</span>
        </button>
      )}

      {/* TOP-RIGHT COMPACT UTILITY STRIP */}
      <div className="pointer-events-auto absolute top-14 right-2 sm:right-4 grid grid-cols-3 gap-1.5">
        <button
          onClick={onUseMedkit}
          className="w-10 h-10 rounded bg-[#141814]/88 active:bg-[#273027] border border-white/15 text-[10px] font-mono-num text-red-300 flex flex-col items-center justify-center"
        >
          <span>{t.mobMed}</span>
          <span className="text-[9px] text-white/80">{hud.medkitsCount}</span>
        </button>
        <button
          onClick={onUseBandage}
          className="w-10 h-10 rounded bg-[#141814]/88 active:bg-[#273027] border border-white/15 text-[10px] font-mono-num text-amber-200 flex flex-col items-center justify-center"
        >
          <span>{t.mobBand}</span>
          <span className="text-[9px] text-white/80">{hud.bandagesCount}</span>
        </button>
        <button
          onClick={onThrowGrenade}
          className="w-10 h-10 rounded bg-[#141814]/88 active:bg-[#273027] border border-white/15 text-[10px] font-mono-num text-emerald-300 flex flex-col items-center justify-center"
        >
          <span>{t.mobGren}</span>
          <span className="text-[9px] text-white/80">{hud.grenadesCount}</span>
        </button>
        <button
          onClick={onThrowBolt}
          className="w-10 h-10 rounded bg-[#141814]/88 active:bg-[#273027] border border-white/15 text-[10px] text-sky-300 flex items-center justify-center"
        >
          {t.mobBolt}
        </button>
        <button
          onClick={onToggleFlashlight}
          className={`w-10 h-10 rounded border border-white/15 flex items-center justify-center ${
            hud.flashlightOn ? 'bg-amber-500/85 text-black' : 'bg-[#141814]/88 text-[#b5b8ae]'
          }`}
          aria-label="Flashlight"
        >
          <Flashlight className="w-4 h-4" />
        </button>
        <button
          onClick={onSwitchWeapon}
          className="w-10 h-10 rounded bg-[#141814]/88 active:bg-[#273027] border border-white/15 text-[10px] text-[#e5e2d9] flex items-center justify-center"
        >
          {t.mobGun}
        </button>
      </div>

      {/* RIGHT THUMB COMBAT CLUSTER */}
      <div className="pointer-events-auto absolute bottom-20 right-3 sm:right-5 flex items-end gap-2.5">
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onReload}
              className="w-11 h-11 rounded-full bg-[#141814]/88 active:bg-[#273027] border border-white/20 text-[#e5e2d9] flex items-center justify-center"
              aria-label="Reload"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onJump}
              className="px-3 h-11 rounded-full bg-[#141814]/88 active:bg-[#273027] border border-white/20 text-[11px] font-medium text-[#e5e2d9]"
            >
              {t.mobJump}
            </button>
          </div>
          <button
            onClick={onToggleAim}
            className={`w-14 h-14 rounded-full border flex flex-col items-center justify-center ${
              hud.aiming
                ? 'bg-amber-500 border-amber-200 text-black'
                : 'bg-[#141814]/88 border-white/25 text-[#e5e2d9]'
            }`}
            aria-label={t.mobAim}
          >
            <Eye className="w-5 h-5" />
            <span className="text-[9px] font-semibold mt-0.5">{t.mobAim}</span>
          </button>
        </div>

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
          className="w-20 h-20 rounded-full bg-red-700/90 active:bg-red-500 border-2 border-red-300/65 text-white flex flex-col items-center justify-center shadow-lg touch-none"
          aria-label={t.mobFire}
        >
          <Crosshair className="w-7 h-7" />
          <span className="text-[10px] font-bold mt-0.5">{t.mobFire}</span>
        </button>
      </div>
    </div>
  );
};
