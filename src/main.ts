import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { PhysicalPosition, PhysicalSize, getCurrentWindow } from "@tauri-apps/api/window";
import { renderKeyboard, updateKeyboard } from "./keyboard/render";
import { KeyboardState } from "./keyboard/state";
import type { MidiConnectionStatus, MidiEvent, MidiInputDevice } from "./midi/types";
import { loadSettings, RANGE_PRESETS, saveSettings } from "./settings/settings";
import type { BackgroundMode, RangePreset } from "./settings/settings";
import "./styles/main.css";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Application root was not found");

let settings = loadSettings();
const keyboardState = new KeyboardState();
let devices: MidiInputDevice[] = [];
let connection: MidiConnectionStatus = { connected: false, deviceId: null, deviceName: null, error: null };
let errorMessage = "";
let fullscreen = false;
let windowSaveTimer: number | undefined;

app.innerHTML = `
  <header class="app-header">
    <div>
      <p class="eyebrow">Native MIDI display</p>
      <h1>MIDI Keyboard Visualizer</h1>
    </div>
    <div class="header-actions">
      <button id="settings-toggle" class="secondary" type="button">Hide settings</button>
      <button id="obs-toggle" class="primary" type="button">Enter OBS mode</button>
    </div>
  </header>
  <section id="settings-panel" class="settings-panel" aria-label="Visualizer settings">
    <fieldset>
      <legend>MIDI input</legend>
      <div class="control-row wide">
        <label for="midi-device">Device</label>
        <select id="midi-device"><option value="">No MIDI inputs found</option></select>
        <button id="refresh-devices" class="secondary" type="button">Refresh</button>
      </div>
      <p id="connection-status" class="status" role="status"></p>
      <p id="error-message" class="error" role="alert" hidden></p>
    </fieldset>
    <fieldset>
      <legend>Keyboard</legend>
      <div class="control-grid">
        <label>Range
          <select id="range-preset">
            <option value="88">88 keys · A0–C8</option><option value="76">76 keys · E1–G7</option>
            <option value="61">61 keys · C2–C7</option><option value="custom">Custom</option>
          </select>
        </label>
        <label>First MIDI note <input id="range-start" type="number" min="0" max="127" /></label>
        <label>Last MIDI note <input id="range-end" type="number" min="0" max="127" /></label>
        <label>Highlight <input id="highlight-color" type="color" /></label>
        <label>Opacity <input id="highlight-opacity" type="range" min="0.25" max="1" step="0.01" /></label>
        <label>Middle C label
          <select id="middle-c"><option value="3">C3</option><option value="4">C4</option><option value="5">C5</option></select>
        </label>
      </div>
      <div class="checks">
        <label><input id="show-labels" type="checkbox" /> Octave labels</label>
        <label><input id="velocity-sensitive" type="checkbox" /> Velocity intensity</label>
        <label><input id="release-fade" type="checkbox" /> Short release fade</label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Display</legend>
      <div class="control-grid">
        <label>Background
          <select id="background-mode"><option value="normal">Normal</option><option value="transparent">Transparent</option>
            <option value="chroma">Chroma green</option><option value="custom">Custom color</option></select>
        </label>
        <label>Custom color <input id="background-color" type="color" /></label>
      </div>
      <div class="checks">
        <label><input id="always-on-top" type="checkbox" /> Always on top</label>
        <label><input id="borderless" type="checkbox" /> Borderless</label>
      </div>
    </fieldset>
  </section>
  <section class="keyboard-stage" aria-label="Piano keyboard">
    <div id="keyboard" class="piano-keyboard"></div>
  </section>
  <nav id="obs-controls" class="obs-controls" aria-label="OBS mode controls">
    <button id="exit-obs" type="button">Exit OBS mode</button>
    <button id="fullscreen-toggle" type="button">Fullscreen</button>
  </nav>
`;

const keyboard = requiredElement<HTMLElement>("#keyboard");

function render(): void {
  document.body.classList.toggle("obs-mode", settings.obsMode);
  document.body.classList.toggle("settings-hidden", !settings.settingsVisible);
  applyBackground(settings.backgroundMode);
  requiredElement<HTMLElement>("#settings-panel").hidden = !settings.settingsVisible || settings.obsMode;
  requiredElement<HTMLElement>("#obs-controls").hidden = !settings.obsMode;
  requiredElement<HTMLElement>("#settings-toggle").textContent = settings.settingsVisible ? "Hide settings" : "Show settings";
  requiredElement<HTMLElement>("#obs-toggle").textContent = settings.obsMode ? "Exit OBS mode" : "Enter OBS mode";
  syncControls();
  renderKeyboard(keyboard, settings, keyboardState);
  renderDeviceControls();
}

function syncControls(): void {
  setValue("#range-preset", settings.rangePreset);
  setValue("#range-start", settings.rangeStart);
  setValue("#range-end", settings.rangeEnd);
  setValue("#highlight-color", settings.highlightColor);
  setValue("#highlight-opacity", settings.highlightOpacity);
  setValue("#middle-c", settings.middleCOctave);
  setChecked("#show-labels", settings.showOctaveLabels);
  setChecked("#velocity-sensitive", settings.velocitySensitive);
  setChecked("#release-fade", settings.releaseFade);
  setValue("#background-mode", settings.backgroundMode);
  setValue("#background-color", settings.backgroundColor);
  setChecked("#always-on-top", settings.alwaysOnTop);
  setChecked("#borderless", settings.borderless);
  requiredElement<HTMLInputElement>("#range-start").disabled = settings.rangePreset !== "custom";
  requiredElement<HTMLInputElement>("#range-end").disabled = settings.rangePreset !== "custom";
  requiredElement<HTMLInputElement>("#background-color").disabled = settings.backgroundMode !== "custom";
}

function renderDeviceControls(): void {
  const select = requiredElement<HTMLSelectElement>("#midi-device");
  const selectedName = connection.deviceName ?? settings.selectedDeviceName;
  select.innerHTML = devices.length === 0
    ? `<option value="">No MIDI inputs found</option>`
    : `<option value="">Select a MIDI input…</option>${devices.map((device) => `<option value="${escapeHtml(device.id)}"${device.name === selectedName ? " selected" : ""}>${escapeHtml(device.name)}</option>`).join("")}`;
  const status = requiredElement<HTMLElement>("#connection-status");
  status.className = `status ${connection.connected ? "connected" : ""}`;
  status.textContent = connection.connected ? `Connected to ${connection.deviceName}` : "Not connected";
  const error = requiredElement<HTMLElement>("#error-message");
  error.textContent = errorMessage;
  error.hidden = errorMessage.length === 0;
}

function applyBackground(mode: BackgroundMode): void {
  const color = mode === "transparent" ? "transparent" : mode === "chroma" ? "#00ff00" : mode === "custom" ? settings.backgroundColor : "#16181d";
  document.documentElement.style.setProperty("--app-background", color);
  document.body.dataset.background = mode;
}

function persistAndRender(): void {
  saveSettings(settings);
  render();
}

async function refreshDevices(reconnect = false): Promise<void> {
  if (!isTauri()) {
    errorMessage = "Native MIDI is available when the app runs through Tauri.";
    renderDeviceControls();
    return;
  }
  try {
    devices = await invoke<MidiInputDevice[]>("list_midi_inputs");
    errorMessage = "";
    if (connection.connected && !devices.some((device) => device.name === connection.deviceName)) {
      await invoke("disconnect_midi_input");
      connection = emptyConnection();
      keyboardState.reset();
      errorMessage = "The MIDI device was disconnected. Reconnect it and refresh the list.";
    } else if (reconnect && !connection.connected && settings.selectedDeviceName) {
      const previous = devices.find((device) => device.name === settings.selectedDeviceName);
      if (previous) await connectDevice(previous.id);
    }
  } catch (error) {
    errorMessage = `Could not list MIDI inputs: ${errorText(error)}`;
  }
  renderDeviceControls();
}

async function connectDevice(deviceId: string): Promise<void> {
  if (!deviceId) {
    await disconnectDevice();
    return;
  }
  try {
    connection = await invoke<MidiConnectionStatus>("connect_midi_input", { deviceId });
    settings = { ...settings, selectedDeviceName: connection.deviceName };
    errorMessage = "";
    saveSettings(settings);
  } catch (error) {
    connection = emptyConnection();
    errorMessage = `Could not connect: ${errorText(error)}`;
  }
  renderDeviceControls();
}

async function disconnectDevice(): Promise<void> {
  if (isTauri()) await invoke("disconnect_midi_input").catch(() => undefined);
  connection = emptyConnection();
  keyboardState.reset();
  updateKeyboard(keyboard, settings, keyboardState);
  renderDeviceControls();
}

async function applyWindowSettings(): Promise<void> {
  if (!isTauri()) return;
  const window = getCurrentWindow();
  await Promise.all([
    window.setAlwaysOnTop(settings.alwaysOnTop),
    window.setDecorations(!settings.borderless),
  ]).catch((error: unknown) => { errorMessage = `Could not update window: ${errorText(error)}`; });
}

function bindControls(): void {
  requiredElement("#settings-toggle").addEventListener("click", () => {
    settings = { ...settings, settingsVisible: !settings.settingsVisible };
    persistAndRender();
  });
  requiredElement("#obs-toggle").addEventListener("click", toggleObs);
  requiredElement("#exit-obs").addEventListener("click", toggleObs);
  requiredElement("#refresh-devices").addEventListener("click", () => { void refreshDevices(true); });
  requiredElement<HTMLSelectElement>("#midi-device").addEventListener("change", (event) => {
    void connectDevice((event.currentTarget as HTMLSelectElement).value);
  });
  requiredElement<HTMLSelectElement>("#range-preset").addEventListener("change", (event) => {
    const preset = (event.currentTarget as HTMLSelectElement).value as RangePreset;
    const range = preset === "custom" ? [settings.rangeStart, settings.rangeEnd] : RANGE_PRESETS[preset];
    settings = { ...settings, rangePreset: preset, rangeStart: range[0], rangeEnd: range[1] };
    persistAndRender();
  });
  bindNumber("#range-start", (value) => { settings = { ...settings, rangeStart: Math.min(value, settings.rangeEnd) }; });
  bindNumber("#range-end", (value) => { settings = { ...settings, rangeEnd: Math.max(value, settings.rangeStart) }; });
  bindString("#highlight-color", (value) => { settings = { ...settings, highlightColor: value }; });
  bindNumber("#highlight-opacity", (value) => { settings = { ...settings, highlightOpacity: value }; });
  bindNumber("#middle-c", (value) => { settings = { ...settings, middleCOctave: value as 3 | 4 | 5 }; });
  bindCheck("#show-labels", (value) => { settings = { ...settings, showOctaveLabels: value }; });
  bindCheck("#velocity-sensitive", (value) => { settings = { ...settings, velocitySensitive: value }; });
  bindCheck("#release-fade", (value) => { settings = { ...settings, releaseFade: value }; });
  bindString("#background-mode", (value) => { settings = { ...settings, backgroundMode: value as BackgroundMode }; });
  bindString("#background-color", (value) => { settings = { ...settings, backgroundColor: value }; });
  bindCheck("#always-on-top", (value) => { settings = { ...settings, alwaysOnTop: value }; void applyWindowSettings(); });
  bindCheck("#borderless", (value) => { settings = { ...settings, borderless: value }; void applyWindowSettings(); });
  requiredElement("#fullscreen-toggle").addEventListener("click", () => {
    fullscreen = !fullscreen;
    if (isTauri()) void getCurrentWindow().setFullscreen(fullscreen);
    requiredElement("#fullscreen-toggle").textContent = fullscreen ? "Exit fullscreen" : "Fullscreen";
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && settings.obsMode) toggleObs();
  });
}

function toggleObs(): void {
  settings = { ...settings, obsMode: !settings.obsMode };
  persistAndRender();
}

function bindString(selector: string, update: (value: string) => void): void {
  requiredElement<HTMLInputElement | HTMLSelectElement>(selector).addEventListener("input", (event) => {
    update((event.currentTarget as HTMLInputElement).value); persistAndRender();
  });
}
function bindNumber(selector: string, update: (value: number) => void): void {
  bindString(selector, (value) => update(Number(value)));
}
function bindCheck(selector: string, update: (value: boolean) => void): void {
  requiredElement<HTMLInputElement>(selector).addEventListener("change", (event) => {
    update((event.currentTarget as HTMLInputElement).checked); persistAndRender();
  });
}

function setValue(selector: string, value: string | number): void {
  requiredElement<HTMLInputElement | HTMLSelectElement>(selector).value = String(value);
}
function setChecked(selector: string, value: boolean): void {
  requiredElement<HTMLInputElement>(selector).checked = value;
}
function requiredElement<T extends Element = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required element not found: ${selector}`);
  return element;
}
function emptyConnection(): MidiConnectionStatus {
  return { connected: false, deviceId: null, deviceName: null, error: null };
}
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
function isTauri(): boolean {
  return "__TAURI_INTERNALS__" in window;
}
function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character] ?? character);
}

async function initializeNativeIntegration(): Promise<void> {
  if (!isTauri()) { await refreshDevices(); return; }
  try {
    const window = getCurrentWindow();
    if (settings.windowWidth && settings.windowHeight) await window.setSize(new PhysicalSize(settings.windowWidth, settings.windowHeight));
    if (settings.windowX !== null && settings.windowY !== null) await window.setPosition(new PhysicalPosition(settings.windowX, settings.windowY));
    await applyWindowSettings();
    await listen<MidiEvent>("midi-event", ({ payload }) => {
      keyboardState.apply(payload);
      updateKeyboard(keyboard, settings, keyboardState);
    });
    await window.onResized(({ payload }) => scheduleWindowSave(payload.width, payload.height));
    await window.onMoved(({ payload }) => {
      settings = { ...settings, windowX: payload.x, windowY: payload.y };
      scheduleWindowSave();
    });
    connection = await invoke<MidiConnectionStatus>("get_midi_connection_status");
    await refreshDevices(true);
    globalThis.setInterval(() => { void refreshDevices(true); }, 3000);
  } catch (error) {
    errorMessage = `Native integration error: ${errorText(error)}`;
    renderDeviceControls();
  }
}

function scheduleWindowSave(width?: number, height?: number): void {
  if (width && height) settings = { ...settings, windowWidth: width, windowHeight: height };
  window.clearTimeout(windowSaveTimer);
  windowSaveTimer = window.setTimeout(() => saveSettings(settings), 200);
}

bindControls();
render();
void initializeNativeIntegration();
