import { GameLanguage, GameSeason, GameSettings, KeyBindings, SaveSlotData } from '../types/game';

const SETTINGS_KEY = 'zona_perimeter_settings_v1';
const SAVES_KEY = 'zona_perimeter_saves_v1';

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  moveForward: 'KeyW',
  moveBackward: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  sprint: 'ShiftLeft',
  crouch: 'KeyC',
  jump: 'Space',
  interact: 'KeyE',
  reload: 'KeyR',
  aim: 'KeyV',
  grenade: 'KeyG',
  bolt: 'KeyQ',
  medkit: 'KeyH',
  bandage: 'KeyB',
  flashlight: 'KeyF',
  pda: 'Tab',
  weapon1: 'Digit1',
  weapon2: 'Digit2',
  weapon3: 'Digit3',
};

export function formatKeyCode(code: string): string {
  if (!code) return '?';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num${code.slice(6)}`;
  switch (code) {
    case 'ShiftLeft':
      return 'LShift';
    case 'ShiftRight':
      return 'RShift';
    case 'ControlLeft':
      return 'LCtrl';
    case 'ControlRight':
      return 'RCtrl';
    case 'AltLeft':
      return 'LAlt';
    case 'AltRight':
      return 'RAlt';
    case 'Space':
      return 'Space';
    case 'Tab':
      return 'Tab';
    case 'CapsLock':
      return 'Caps';
    case 'Enter':
      return 'Enter';
    case 'Backspace':
      return 'Bksp';
    case 'ArrowUp':
      return '↑';
    case 'ArrowDown':
      return '↓';
    case 'ArrowLeft':
      return '←';
    case 'ArrowRight':
      return '→';
    case 'Backquote':
      return '`';
    case 'BracketLeft':
      return '[';
    case 'BracketRight':
      return ']';
    case 'Semicolon':
      return ';';
    case 'Quote':
      return "'";
    case 'Comma':
      return ',';
    case 'Period':
      return '.';
    case 'Slash':
      return '/';
    default:
      return code;
  }
}

export function detectDefaultControlMode(): 'pc' | 'mobile' {
  if (typeof window === 'undefined') return 'pc';
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const smallScreen = window.innerWidth <= 900;
  return hasTouch && smallScreen ? 'mobile' : 'pc';
}

function sanitizeLanguage(lang: unknown): GameLanguage {
  return lang === 'uk' || lang === 'en' ? lang : 'ru';
}

function sanitizeSeason(season: unknown): GameSeason {
  return season === 'spring' || season === 'summer' || season === 'autumn' || season === 'winter'
    ? season
    : 'summer';
}

function sanitizeKeyBindings(raw: unknown): KeyBindings {
  const result: KeyBindings = { ...DEFAULT_KEY_BINDINGS };
  if (!raw || typeof raw !== 'object') return result;
  const obj = raw as Record<string, unknown>;
  (Object.keys(DEFAULT_KEY_BINDINGS) as (keyof KeyBindings)[]).forEach((k) => {
    const val = obj[k];
    if (typeof val === 'string' && val.length > 0 && val.length <= 24) {
      result[k] = val;
    }
  });
  return result;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const sens =
        typeof parsed.mouseSensitivity === 'number' && Number.isFinite(parsed.mouseSensitivity)
          ? Math.max(0.3, Math.min(2.5, parsed.mouseSensitivity))
          : 1.0;
      return {
        controlMode: parsed.controlMode === 'mobile' ? 'mobile' : 'pc',
        graphicsQuality:
          parsed.graphicsQuality === 'low' ||
          parsed.graphicsQuality === 'medium' ||
          parsed.graphicsQuality === 'high'
            ? parsed.graphicsQuality
            : 'medium',
        muted: Boolean(parsed.muted),
        language: sanitizeLanguage(parsed.language),
        season: sanitizeSeason(parsed.season),
        mouseSensitivity: sens,
        keyBindings: sanitizeKeyBindings(parsed.keyBindings),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    controlMode: detectDefaultControlMode(),
    graphicsQuality: 'medium',
    muted: false,
    language: 'ru',
    season: 'summer',
    mouseSensitivity: 1.0,
    keyBindings: { ...DEFAULT_KEY_BINDINGS },
  };
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadAllSaves(): Record<string, SaveSlotData> {
  try {
    const raw = localStorage.getItem(SAVES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeSaveSlot(data: SaveSlotData): Record<string, SaveSlotData> {
  const all = loadAllSaves();
  all[data.slotId] = data;
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  return all;
}

export function deleteSaveSlot(slotId: string): Record<string, SaveSlotData> {
  const all = loadAllSaves();
  delete all[slotId];
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  return all;
}

export function getLatestSave(): SaveSlotData | null {
  const all = loadAllSaves();
  const list = Object.values(all);
  if (list.length === 0) return null;
  list.sort((a, b) => b.savedAt - a.savedAt);
  return list[0];
}
