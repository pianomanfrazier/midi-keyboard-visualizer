const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);

export type PianoKey = {
  note: number;
  black: boolean;
  whiteIndex: number;
};

export function isBlackKey(note: number): boolean {
  return BLACK_PITCH_CLASSES.has(normalizedPitchClass(note));
}

export function isWhiteKey(note: number): boolean {
  return !isBlackKey(note);
}

export function generateKeyboardRange(start: number, end: number): PianoKey[] {
  const safeStart = clampNote(Math.min(start, end));
  const safeEnd = clampNote(Math.max(start, end));
  let whiteIndex = 0;

  return Array.from({ length: safeEnd - safeStart + 1 }, (_, index) => {
    const note = safeStart + index;
    const black = isBlackKey(note);
    const key = { note, black, whiteIndex };
    if (!black) whiteIndex += 1;
    return key;
  });
}

export function midiNoteName(note: number, middleCOctave = 4): string {
  const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const pitchClass = normalizedPitchClass(note);
  const octave = Math.floor(note / 12) - 1 + (middleCOctave - 4);
  return `${names[pitchClass]}${octave}`;
}

export function isC(note: number): boolean {
  return normalizedPitchClass(note) === 0;
}

export function countWhiteKeys(keys: readonly PianoKey[]): number {
  return keys.reduce((count, key) => count + (key.black ? 0 : 1), 0);
}

function normalizedPitchClass(note: number): number {
  return ((Math.trunc(note) % 12) + 12) % 12;
}

function clampNote(note: number): number {
  return Math.min(127, Math.max(0, Math.trunc(note)));
}
