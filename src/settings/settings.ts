export type RangePreset = "88" | "76" | "61" | "custom";
export type BackgroundMode = "normal" | "transparent" | "chroma" | "custom";

export type AppSettings = {
  selectedDeviceName: string | null;
  rangePreset: RangePreset;
  rangeStart: number;
  rangeEnd: number;
  highlightColor: string;
  highlightOpacity: number;
  velocitySensitive: boolean;
  releaseFade: boolean;
  middleCOctave: 3 | 4 | 5;
  showOctaveLabels: boolean;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  alwaysOnTop: boolean;
  borderless: boolean;
  obsMode: boolean;
  settingsVisible: boolean;
  windowWidth: number | null;
  windowHeight: number | null;
  windowX: number | null;
  windowY: number | null;
};

export const RANGE_PRESETS: Record<Exclude<RangePreset, "custom">, readonly [number, number]> = {
  "88": [21, 108],
  "76": [28, 103],
  "61": [36, 96],
};

export const DEFAULT_SETTINGS: AppSettings = {
  selectedDeviceName: null,
  rangePreset: "88",
  rangeStart: 21,
  rangeEnd: 108,
  highlightColor: "#36d399",
  highlightOpacity: 0.92,
  velocitySensitive: false,
  releaseFade: false,
  middleCOctave: 4,
  showOctaveLabels: true,
  backgroundMode: "normal",
  backgroundColor: "#16181d",
  alwaysOnTop: false,
  borderless: false,
  obsMode: false,
  settingsVisible: true,
  windowWidth: null,
  windowHeight: null,
  windowX: null,
  windowY: null,
};

const STORAGE_KEY = "midi-keyboard-visualizer.settings.v1";

export function validateSettings(value: unknown): AppSettings {
  if (!isRecord(value)) return { ...DEFAULT_SETTINGS };
  const preset = isOneOf(value.rangePreset, ["88", "76", "61", "custom"] as const)
    ? value.rangePreset
    : DEFAULT_SETTINGS.rangePreset;
  let rangeStart = validNote(value.rangeStart, DEFAULT_SETTINGS.rangeStart);
  let rangeEnd = validNote(value.rangeEnd, DEFAULT_SETTINGS.rangeEnd);
  if (rangeStart > rangeEnd) [rangeStart, rangeEnd] = [rangeEnd, rangeStart];

  return {
    selectedDeviceName: typeof value.selectedDeviceName === "string" ? value.selectedDeviceName : null,
    rangePreset: preset,
    rangeStart,
    rangeEnd,
    highlightColor: validColor(value.highlightColor, DEFAULT_SETTINGS.highlightColor),
    highlightOpacity: validNumber(value.highlightOpacity, 0, 1, DEFAULT_SETTINGS.highlightOpacity),
    velocitySensitive: validBoolean(value.velocitySensitive, DEFAULT_SETTINGS.velocitySensitive),
    releaseFade: validBoolean(value.releaseFade, DEFAULT_SETTINGS.releaseFade),
    middleCOctave: isOneOf(value.middleCOctave, [3, 4, 5] as const) ? value.middleCOctave : 4,
    showOctaveLabels: validBoolean(value.showOctaveLabels, DEFAULT_SETTINGS.showOctaveLabels),
    backgroundMode: isOneOf(value.backgroundMode, ["normal", "transparent", "chroma", "custom"] as const)
      ? value.backgroundMode
      : DEFAULT_SETTINGS.backgroundMode,
    backgroundColor: validColor(value.backgroundColor, DEFAULT_SETTINGS.backgroundColor),
    alwaysOnTop: validBoolean(value.alwaysOnTop, false),
    borderless: validBoolean(value.borderless, false),
    obsMode: validBoolean(value.obsMode, false),
    settingsVisible: validBoolean(value.settingsVisible, true),
    windowWidth: optionalNumber(value.windowWidth),
    windowHeight: optionalNumber(value.windowHeight),
    windowX: optionalNumber(value.windowX),
    windowY: optionalNumber(value.windowY),
  };
}

export function loadSettings(storage: Pick<Storage, "getItem"> = localStorage): AppSettings {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? validateSettings(JSON.parse(raw) as unknown) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings, storage: Pick<Storage, "setItem"> = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable; settings remain usable for this session.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOneOf<const T>(value: unknown, values: readonly T[]): value is T {
  return values.includes(value as T);
}

function validBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function validNote(value: unknown, fallback: number): number {
  return Math.round(validNumber(value, 0, 127, fallback));
}

function validNumber(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
}

function validColor(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function optionalNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}
