import type { MidiEvent } from "../midi/types";

type ChannelCounts = Map<number, number>;

export class KeyboardState {
  private readonly held = new Map<number, ChannelCounts>();

  apply(event: MidiEvent): Set<number> {
    if (event.type === "note-on") this.noteOn(event.note, event.channel);
    if (event.type === "note-off") this.noteOff(event.note, event.channel);
    return this.activeNotes();
  }

  activeNotes(): Set<number> {
    const notes = new Set<number>();
    for (const [note, channels] of this.held) {
      if ([...channels.values()].some((count) => count > 0)) notes.add(note);
    }
    return notes;
  }

  reset(): void {
    this.held.clear();
  }

  private noteOn(note: number, channel: number): void {
    const channels = this.held.get(note) ?? new Map<number, number>();
    channels.set(channel, (channels.get(channel) ?? 0) + 1);
    this.held.set(note, channels);
  }

  private noteOff(note: number, channel: number): void {
    const channels = this.held.get(note);
    const count = channels?.get(channel) ?? 0;
    if (count === 0) return;
    if (count > 1) {
      channels?.set(channel, count - 1);
      return;
    }
    channels?.delete(channel);
    if (channels?.size === 0) this.held.delete(note);
  }
}
