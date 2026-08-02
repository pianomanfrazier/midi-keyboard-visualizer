import type { MidiEvent } from "../midi/types";

type ChannelCounts = Map<number, number>;

export class KeyboardState {
  private readonly held = new Map<number, ChannelCounts>();
  private readonly sustained = new Map<number, Set<number>>();
  private readonly sustainChannels = new Set<number>();
  private readonly velocities = new Map<number, number>();

  apply(event: MidiEvent): Set<number> {
    if (event.type === "note-on") this.noteOn(event.note, event.channel, event.velocity);
    if (event.type === "note-off") this.noteOff(event.note, event.channel);
    if (event.type === "control-change" && event.controller === 64) {
      this.setSustain(event.channel, event.value >= 64);
    }
    return this.activeNotes();
  }

  activeNotes(): Set<number> {
    const notes = new Set<number>();
    for (const [note, channels] of this.held) {
      if ([...channels.values()].some((count) => count > 0)) notes.add(note);
    }
    for (const [note, channels] of this.sustained) {
      if (channels.size > 0) notes.add(note);
    }
    return notes;
  }

  velocity(note: number): number {
    return this.velocities.get(note) ?? 127;
  }

  reset(): void {
    this.held.clear();
    this.sustained.clear();
    this.sustainChannels.clear();
    this.velocities.clear();
  }

  private noteOn(note: number, channel: number, velocity: number): void {
    const channels = this.held.get(note) ?? new Map<number, number>();
    channels.set(channel, (channels.get(channel) ?? 0) + 1);
    this.held.set(note, channels);
    this.sustained.get(note)?.delete(channel);
    this.velocities.set(note, velocity);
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
    if (this.sustainChannels.has(channel)) {
      const sustainedChannels = this.sustained.get(note) ?? new Set<number>();
      sustainedChannels.add(channel);
      this.sustained.set(note, sustainedChannels);
    }
    this.cleanVelocity(note);
  }

  private setSustain(channel: number, active: boolean): void {
    if (active) {
      this.sustainChannels.add(channel);
      return;
    }
    this.sustainChannels.delete(channel);
    for (const [note, channels] of this.sustained) {
      channels.delete(channel);
      if (channels.size === 0) this.sustained.delete(note);
      this.cleanVelocity(note);
    }
  }

  private cleanVelocity(note: number): void {
    if (!this.held.has(note) && !this.sustained.has(note)) this.velocities.delete(note);
  }
}
