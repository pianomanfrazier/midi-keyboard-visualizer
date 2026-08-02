import { describe, expect, it } from "vitest";
import { generateKeyboardRange, isBlackKey, isWhiteKey, midiNoteName } from "./geometry";

describe("keyboard geometry", () => {
  it("identifies white and black pitch classes", () => {
    expect([60, 62, 64, 65, 67, 69, 71].every(isWhiteKey)).toBe(true);
    expect([61, 63, 66, 68, 70].every(isBlackKey)).toBe(true);
  });

  it("generates an inclusive, ordered range with white positions", () => {
    expect(generateKeyboardRange(60, 64)).toEqual([
      { note: 60, black: false, whiteIndex: 0 },
      { note: 61, black: true, whiteIndex: 1 },
      { note: 62, black: false, whiteIndex: 1 },
      { note: 63, black: true, whiteIndex: 2 },
      { note: 64, black: false, whiteIndex: 2 },
    ]);
  });

  it("names MIDI notes using MIDI note 60 as middle C4", () => {
    expect(midiNoteName(60)).toBe("C4");
    expect(midiNoteName(61)).toBe("C♯4");
    expect(midiNoteName(72)).toBe("C5");
  });
});
