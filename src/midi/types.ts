export type MidiNoteEvent = {
  type: "note-on" | "note-off";
  note: number;
  velocity: number;
  channel: number;
};

export type MidiControlEvent = {
  type: "control-change";
  controller: number;
  value: number;
  channel: number;
};

export type MidiEvent = MidiNoteEvent | MidiControlEvent;

export type MidiInputDevice = { id: string; name: string };

export type MidiConnectionStatus = {
  connected: boolean;
  deviceId: string | null;
  deviceName: string | null;
  error: string | null;
};
