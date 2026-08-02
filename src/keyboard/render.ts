import { countWhiteKeys, generateKeyboardRange, isC, midiNoteName } from "./geometry";
import type { AppSettings } from "../settings/settings";
import type { KeyboardState } from "./state";

export function renderKeyboard(container: HTMLElement, settings: AppSettings, state: KeyboardState): void {
  const keys = generateKeyboardRange(settings.rangeStart, settings.rangeEnd);
  const whiteCount = countWhiteKeys(keys);
  const blackWidth = 0.62;
  container.style.setProperty("--white-count", String(whiteCount));
  container.style.setProperty("--highlight-color", settings.highlightColor);
  container.classList.toggle("release-fade", settings.releaseFade);
  container.innerHTML = `
    <div class="white-keys">
      ${keys.filter((key) => !key.black).map((key) => keyMarkup(key.note, false, settings)).join("")}
    </div>
    <div class="black-keys" aria-hidden="true">
      ${keys.filter((key) => key.black).map((key) => {
        const left = ((key.whiteIndex - blackWidth / 2) / whiteCount) * 100;
        return keyMarkup(key.note, true, settings, left, (blackWidth / whiteCount) * 100);
      }).join("")}
    </div>
  `;
  updateKeyboard(container, settings, state);
}

export function updateKeyboard(container: HTMLElement, settings: AppSettings, state: KeyboardState): void {
  const active = state.activeNotes();
  container.querySelectorAll<HTMLElement>("[data-note]").forEach((key) => {
    const note = Number(key.dataset.note);
    const pressed = active.has(note);
    key.classList.toggle("pressed", pressed);
    const velocityFactor = settings.velocitySensitive ? 0.35 + (state.velocity(note) / 127) * 0.65 : 1;
    key.style.setProperty("--highlight-opacity", String(settings.highlightOpacity * velocityFactor));
  });
}

function keyMarkup(
  note: number,
  black: boolean,
  settings: AppSettings,
  left?: number,
  width?: number,
): string {
  const label = settings.showOctaveLabels && isC(note)
    ? `<span class="key-label">${midiNoteName(note, settings.middleCOctave)}</span>`
    : "";
  const position = left === undefined ? "" : ` style="left:${left}%;width:${width}%"`;
  return `<div class="piano-key ${black ? "black-key" : "white-key"}" data-note="${note}"${position} aria-label="${midiNoteName(note, settings.middleCOctave)}">${label}</div>`;
}
