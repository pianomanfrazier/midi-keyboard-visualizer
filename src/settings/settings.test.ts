import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, validateSettings } from "./settings";

describe("settings", () => {
  it("uses defaults for malformed data", () => {
    expect(validateSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings({ getItem: () => "not json" })).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.highlightColor).toBe("#0072b2");
  });

  it("keeps valid fields and normalizes ranges", () => {
    const settings = validateSettings({
      rangePreset: "custom",
      rangeStart: 100,
      rangeEnd: 24,
      highlightColor: "#abcdef",
      highlightOpacity: 0.5,
      keyboardHeight: 180,
      windowWidth: 1200,
      windowHeight: 640,
      windowX: 80,
      windowY: 40,
    });
    expect(settings.rangeStart).toBe(24);
    expect(settings.rangeEnd).toBe(100);
    expect(settings.highlightColor).toBe("#abcdef");
    expect(settings.highlightOpacity).toBe(0.5);
    expect(settings.keyboardHeight).toBe(180);
    expect([settings.windowWidth, settings.windowHeight, settings.windowX, settings.windowY]).toEqual([1200, 640, 80, 40]);
  });

  it("rejects invalid colors, opacity, and notes", () => {
    const settings = validateSettings({ highlightColor: "red", highlightOpacity: 2, keyboardHeight: 500, rangeStart: -1 });
    expect(settings.highlightColor).toBe(DEFAULT_SETTINGS.highlightColor);
    expect(settings.highlightOpacity).toBe(DEFAULT_SETTINGS.highlightOpacity);
    expect(settings.keyboardHeight).toBe(DEFAULT_SETTINGS.keyboardHeight);
    expect(settings.rangeStart).toBe(DEFAULT_SETTINGS.rangeStart);
  });

  it("loads and saves settings through the supplied storage", () => {
    let stored = "";
    saveSettings(DEFAULT_SETTINGS, { setItem: (_key, value) => { stored = value; } });
    expect(loadSettings({ getItem: () => stored })).toEqual(DEFAULT_SETTINGS);
  });

  it("remains usable when storage access fails", () => {
    expect(loadSettings({ getItem: () => { throw new Error("unavailable"); } })).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(DEFAULT_SETTINGS, { setItem: () => { throw new Error("unavailable"); } })).not.toThrow();
  });
});
