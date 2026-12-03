import React, { useEffect, useState } from 'react';
import {
  getTranslations,
  KEY_ACTION_LABELS,
  LANGUAGE_OPTIONS,
  SEASON_ORDER,
} from '../data/i18n';
import { DEFAULT_KEY_BINDINGS, formatKeyCode } from '../engine/saveSystem';
import {
  ControlMode,
  GameLanguage,
  GameSeason,
  GraphicsQuality,
  KeyBindings,
  SaveSlotData,
} from '../types/game';
import {
  Flower2,
  Globe,
  HardDrive,
  Keyboard,
  Leaf,
  LogOut,
  Monitor,
  RotateCcw,
  Sliders,
  Smartphone,
  Snowflake,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface SettingsSaveModalProps {
  inGame: boolean;
  language: GameLanguage;
  season: GameSeason;
  controlMode: ControlMode;
  graphicsQuality: GraphicsQuality;
  mouseSensitivity: number;
  keyBindings: KeyBindings;
  saves: Record<string, SaveSlotData>;
  onChangeLanguage: (lang: GameLanguage) => void;
  onChangeSeason: (season: GameSeason) => void;
  onChangeControlMode: (mode: ControlMode) => void;
  onChangeGraphics: (q: GraphicsQuality) => void;
  onChangeSensitivity: (val: number) => void;
  onChangeKeyBindings: (kb: KeyBindings) => void;
  onSaveSlot: (slotId: string, label: string) => void;
  onLoadSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onExitToMainMenu?: () => void;
  onClose: () => void;
}

const KEY_ORDER: (keyof KeyBindings)[] = [
  'moveForward',
  'moveBackward',
  'moveLeft',
  'moveRight',
  'sprint',
  'crouch',
  'jump',
  'interact',
  'reload',
  'aim',
  'grenade',
  'bolt',
  'medkit',
  'bandage',
  'flashlight',
  'pda',
  'weapon1',
  'weapon2',
  'weapon3',
];

export const SettingsSaveModal: React.FC<SettingsSaveModalProps> = ({
  inGame,
  language,
  season,
  controlMode,
  graphicsQuality,
  mouseSensitivity,
  keyBindings,
  saves,
  onChangeLanguage,
  onChangeSeason,
  onChangeControlMode,
  onChangeGraphics,
  onChangeSensitivity,
  onChangeKeyBindings,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onExitToMainMenu,
  onClose,
}) => {
  const t = getTranslations(language);
  const actionLabels = KEY_ACTION_LABELS[language] || KEY_ACTION_LABELS.ru;
  const [listeningKey, setListeningKey] = useState<keyof KeyBindings | null>(null);

  useEffect(() => {
    if (!listeningKey) return;

    const handleCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setListeningKey(null);
        return;
      }
      const nextCode = e.code;
      const updated: KeyBindings = { ...keyBindings };
      const prevCode = updated[listeningKey];
      // Swap if another action already uses this key so nothing becomes unbound
      (Object.keys(updated) as (keyof KeyBindings)[]).forEach((k) => {
        if (k !== listeningKey && updated[k] === nextCode) {
          updated[k] = prevCode;
        }
      });
      updated[listeningKey] = nextCode;
      onChangeKeyBindings(updated);
      setListeningKey(null);
    };

    window.addEventListener('keydown', handleCapture, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleCapture, { capture: true });
    };
  }, [listeningKey, keyBindings, onChangeKeyBindings]);

  const autoSave = saves['auto'];
  const manualSlots = [
    { id: 'slot_1', label: `${t.slotLabel} 1` },
    { id: 'slot_2', label: `${t.slotLabel} 2` },
    { id: 'slot_3', label: `${t.slotLabel} 3` },
  ];

  const localeStr = language === 'uk' ? 'uk-UA' : language === 'en' ? 'en-US' : 'ru-RU';

  const formatDate = (ts: number) => {
    try {
      return new Date(ts).toLocaleString(localeStr, {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const renderSlotRow = (slotId: string, defaultLabel: string, allowManualSave: boolean) => {
    const data = saves[slotId];
    return (
      <div
        key={slotId}
        className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#1a1f1a] border border-white/10 rounded"
      >
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[#f0ede4]">
            {data ? data.label : defaultLabel}
          </div>
          {data ? (
            <div className="text-xs text-[#9ca396] font-mono-num mt-0.5">
              {data.engine.location === 'bunker'
                ? t.bunkerFull
                : data.engine.location === 'forest'
                ? t.forestFull
                : t.zoneFull}{' '}
              · {Math.round(data.engine.hp)} HP · {data.rubles.toLocaleString(localeStr)} RU ·{' '}
              {formatDate(data.savedAt)}
            </div>
          ) : (
            <div className="text-xs text-[#6e746a] mt-0.5">{t.emptySlot}</div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {allowManualSave && inGame && (
            <button
              onClick={() => onSaveSlot(slotId, defaultLabel)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>{t.saveBtn}</span>
            </button>
          )}
          {data && (
            <>
              <button
                onClick={() => onLoadSlot(slotId)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.loadBtn}</span>
              </button>
              <button
                onClick={() => onDeleteSlot(slotId)}
                aria-label="Delete save"
                className="p-1.5 bg-[#262b26] hover:bg-red-900/60 border border-white/10 rounded text-[#a6aba0] hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 md:p-8">
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#141714] border border-[#3a4038] rounded flex flex-col overflow-hidden text-[#e5e2d9]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-4 bg-[#1b1f1b] border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-[#d4a348]" />
            <h2 className="font-display text-xl sm:text-2xl tracking-wide text-[#d4a348]">
              {t.settingsTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {inGame && onExitToMainMenu && (
              <button
                onClick={onExitToMainMenu}
                className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 bg-[#2b1a1a] hover:bg-[#3e2222] border border-red-500/35 text-red-200 rounded text-xs font-medium cursor-pointer whitespace-nowrap transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.exitToMainMenu}</span>
                <span className="sm:hidden">{t.exitToMenuShort}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#262b26] hover:bg-[#323832] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              <span>{inGame ? t.backToGame : t.close}</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Language Selection */}
          <div>
            <h3 className="text-sm font-semibold text-[#f0ede4] mb-1.5 flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#d4a348]" />
              <span>{t.languageTitle}</span>
            </h3>
            <p className="text-xs text-[#9ca396] mb-3">{t.languageDesc}</p>
            <div className="grid grid-cols-3 gap-2.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onChangeLanguage(opt.id)}
                  className={`py-2.5 px-3 rounded border text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    language === opt.id
                      ? 'bg-[#222920] border-[#d4a348] text-[#f0ede4]'
                      : 'bg-[#191d19] border-white/10 text-[#9ca396] hover:border-white/25'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Season of the Year Selection */}
          <div>
            <h3 className="text-sm font-semibold text-[#f0ede4] mb-1.5 flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-[#d4a348]" />
              <span>{t.seasonTitle}</span>
            </h3>
            <p className="text-xs text-[#9ca396] mb-3">{t.seasonDesc}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded border text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                      season === s
                        ? s === 'winter'
                          ? 'bg-[#1a2733] border-sky-400 text-sky-100'
                          : 'bg-[#222920] border-[#d4a348] text-[#f0ede4]'
                        : 'bg-[#191d19] border-white/10 text-[#9ca396] hover:border-white/25'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Control Mode */}
          <div>
            <h3 className="text-sm font-semibold text-[#f0ede4] mb-1.5">
              {t.controlModeTitle}
            </h3>
            <p className="text-xs text-[#9ca396] mb-3">{t.controlModeDesc}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onChangeControlMode('pc')}
                className={`flex items-center gap-3 p-3.5 rounded border text-left cursor-pointer transition-colors ${
                  controlMode === 'pc'
                    ? 'bg-[#222920] border-[#d4a348] text-[#f0ede4]'
                    : 'bg-[#191d19] border-white/10 text-[#9ca396] hover:border-white/25'
                }`}
              >
                <Monitor className="w-5 h-5 text-[#d4a348] shrink-0" />
                <div>
                  <div className="text-sm font-semibold">{t.pcTitle}</div>
                  <div className="text-xs text-[#8e9488]">{t.pcDesc}</div>
                </div>
              </button>

              <button
                onClick={() => onChangeControlMode('mobile')}
                className={`flex items-center gap-3 p-3.5 rounded border text-left cursor-pointer transition-colors ${
                  controlMode === 'mobile'
                    ? 'bg-[#222920] border-[#d4a348] text-[#f0ede4]'
                    : 'bg-[#191d19] border-white/10 text-[#9ca396] hover:border-white/25'
                }`}
              >
                <Smartphone className="w-5 h-5 text-[#d4a348] shrink-0" />
                <div>
                  <div className="text-sm font-semibold">{t.mobileTitle}</div>
                  <div className="text-xs text-[#8e9488]">{t.mobileDesc}</div>
                </div>
              </button>
            </div>
          </div>

          {/* Look Sensitivity Slider */}
          <div className="p-4 bg-[#181c18] border border-white/10 rounded">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <h3 className="text-sm font-semibold text-[#f0ede4]">{t.sensitivityTitle}</h3>
              <span className="text-xs font-mono-num font-bold text-[#d4a348]">
                {mouseSensitivity.toFixed(1)}×
              </span>
            </div>
            <p className="text-xs text-[#9ca396] mb-3">{t.sensitivityDesc}</p>
            <input
              type="range"
              min={0.3}
              max={2.5}
              step={0.1}
              value={mouseSensitivity}
              onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
              className="w-full accent-[#d4a348] cursor-pointer"
            />
          </div>

          {/* Customizable Keybindings */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <h3 className="text-sm font-semibold text-[#f0ede4] flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-[#d4a348]" />
                <span>{t.keybindingsTitle}</span>
              </h3>
              <button
                onClick={() => {
                  setListeningKey(null);
                  onChangeKeyBindings({ ...DEFAULT_KEY_BINDINGS });
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#222722] hover:bg-[#2d352d] border border-white/12 rounded text-xs text-[#d4a348] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetDefaults}</span>
              </button>
            </div>
            <p className="text-xs text-[#9ca396] mb-3">{t.keybindingsDesc}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {KEY_ORDER.map((action) => {
                const isListening = listeningKey === action;
                return (
                  <div
                    key={action}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-[#181c18] border border-white/10 rounded text-xs"
                  >
                    <span className="text-[#dce0d6] truncate">{actionLabels[action]}</span>
                    <button
                      onClick={() => setListeningKey(isListening ? null : action)}
                      className={`px-3 py-1.5 rounded font-mono-num font-semibold min-w-[82px] text-center cursor-pointer transition-colors ${
                        isListening
                          ? 'bg-[#c28b2c] text-[#0d0f0d] animate-pulse'
                          : 'bg-[#232923] hover:bg-[#303830] text-[#f0ede4] border border-white/12'
                      }`}
                    >
                      {isListening ? t.pressKeyPrompt : formatKeyCode(keyBindings[action])}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Graphics Quality */}
          <div>
            <h3 className="text-sm font-semibold text-[#f0ede4] mb-2">
              {t.graphicsTitle}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ['low', t.gfxLow, t.gfxLowDesc],
                  ['medium', t.gfxMed, t.gfxMedDesc],
                  ['high', t.gfxHigh, t.gfxHighDesc],
                ] as [GraphicsQuality, string, string][]
              ).map(([q, title, desc]) => (
                <button
                  key={q}
                  onClick={() => onChangeGraphics(q)}
                  className={`p-3 rounded border text-left cursor-pointer transition-colors ${
                    graphicsQuality === q
                      ? 'bg-[#222920] border-[#d4a348] text-[#f0ede4]'
                      : 'bg-[#191d19] border-white/10 text-[#9ca396] hover:border-white/25'
                  }`}
                >
                  <div className="text-sm font-semibold">{title}</div>
                  <div className="text-[11px] text-[#8e9488] mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Saves Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#f0ede4]">{t.savesTitle}</h3>
              {inGame && (
                <button
                  onClick={() => onSaveSlot('slot_1', `${t.slotLabel} 1`)}
                  className="px-3 py-1.5 bg-[#233023] hover:bg-[#2d402d] border border-emerald-500/40 rounded text-xs text-emerald-300 cursor-pointer"
                >
                  {t.quickSaveSlot1}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {autoSave && renderSlotRow('auto', t.autosaveLabel, false)}
              {manualSlots.map((s) => renderSlotRow(s.id, s.label, true))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
