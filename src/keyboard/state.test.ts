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

  it("keeps released notes sustained and preserves physically held notes", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 0 });
    state.apply({ type: "note-on", note: 64, velocity: 100, channel: 0 });
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });
    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    expect(state.activeNotes()).toEqual(new Set([60, 64]));
    expect(state.apply({ type: "control-change", controller: 64, value: 0, channel: 0 })).toEqual(new Set([64]));
  });

  it("keeps channels independent", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 0 });
    state.apply({ type: "note-on", note: 60, velocity: 100, channel: 1 });
    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    expect(state.activeNotes()).toEqual(new Set([60]));
  });

  it("ignores unmatched note-offs while sustain is active", () => {
    const state = new KeyboardState();
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });
    expect(state.apply({ type: "note-off", note: 72, velocity: 0, channel: 0 })).toEqual(new Set());
  });

  it("applies sustain independently to each MIDI channel", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 80, channel: 0 });
    state.apply({ type: "note-on", note: 64, velocity: 90, channel: 1 });
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });

    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    state.apply({ type: "note-off", note: 64, velocity: 0, channel: 1 });
    expect(state.activeNotes()).toEqual(new Set([60]));

    expect(state.apply({ type: "control-change", controller: 64, value: 63, channel: 0 })).toEqual(new Set());
  });

  it("clears notes, sustain, and remembered velocity on reset", () => {
    const state = new KeyboardState();
    state.apply({ type: "note-on", note: 60, velocity: 42, channel: 0 });
    state.apply({ type: "control-change", controller: 64, value: 127, channel: 0 });
    state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 });
    expect(state.velocity(60)).toBe(42);

    state.reset();
    expect(state.activeNotes()).toEqual(new Set());
    expect(state.velocity(60)).toBe(127);
    expect(state.apply({ type: "note-off", note: 60, velocity: 0, channel: 0 })).toEqual(new Set());
  });
});
