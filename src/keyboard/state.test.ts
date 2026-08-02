import { describe, expect, it } from "vitest";
import { KeyboardState } from "./state";

describe("KeyboardState", () => {
  it("tracks repeated note-ons until matching note-offs arrive", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 80, channel: 0 });
    state.apply({ type: "note-on", note: 60, velocity: 90, channel: 0 });
    expect(state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 })).toEqual(new Set([60]));
    expect(state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 })).toEqual(new Set());
  });

  it("shows only physically held notes when sustain messages arrive", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 0 });
    state.apply({ type: "note-on", note: 64, velocity: 100, channel: 0 });
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });
    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    expect(state.activeNotes()).toEqual(new Set([64]));
    expect(state.apply({ type: "control-change", controller: 64, value: 0, channel: 0 })).toEqual(new Set([64]));
  });

  it("keeps channels independent", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 0 });
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 1 });
    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    expect(state.activeNotes()).toEqual(new Set([60]));
  });

  it("ignores unmatched note-offs and control changes", () => {
    const state = new KeyboardState();
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });
    expect(state.apply({ type: "note-off", note: 72, velocity: 0, channel: 0 })).toEqual(new Set());
  });

  it("clears physically held notes on reset", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 42, channel: 0 });

    state.reset();
    expect(state.activeNotes()).toEqual(new Set());
    expect(state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 })).toEqual(new Set());
  });
});
