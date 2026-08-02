# MIDI Keyboard Visualizer — Project Specification

## Project Summary

Build a lightweight desktop MIDI keyboard visualizer intended for screen capture in OBS.

The application should receive live MIDI input from a connected keyboard and display the corresponding pressed keys on an on-screen piano keyboard. It should be fast, visually clean, easy to configure, and substantially lighter than running MuseScore solely for MIDI visualization.

This is a standalone desktop application built with Tauri.

## Primary Use Case

The user connects a USB MIDI keyboard, launches the application, selects the MIDI input device, and captures the application window in OBS while teaching or recording piano videos.

The application does not generate audio, record MIDI, display notation, or edit MIDI files.

## Technology

Use:

* Tauri 2
* Rust for native MIDI input
* `midir` for MIDI device access
* TypeScript
* Vite
* Plain HTML and CSS

Do not introduce Vue, React, Svelte, a backend, a database, or a large state-management library unless there is a clear technical need.

Prefer simple, boring, maintainable implementations.

## Supported Platform

Initial development target:

* Linux Mint

The architecture should remain portable to:

* Windows
* macOS

Do not add platform-specific behavior unless necessary.

## Core Architecture

Use native MIDI input rather than relying on the browser Web MIDI API.

Data flow:

```text
MIDI keyboard
    ↓
Rust midir input
    ↓
Tauri event
    ↓
TypeScript application state
    ↓
HTML/CSS piano keyboard
```

Rust is responsible for:

* Enumerating MIDI input devices
* Opening and closing MIDI connections
* Parsing incoming MIDI messages
* Emitting normalized MIDI events to the frontend
* Reporting connection errors

The frontend is responsible for:

* Rendering the keyboard
* Tracking visible key states
* Displaying settings
* Applying configurable colors
* Saving user preferences
* Managing OBS-oriented presentation modes

## Version 1 Requirements

### MIDI Device Selection

The application must:

* List available MIDI input devices
* Allow the user to select a device
* Connect to the selected device
* Clearly display connection status
* Handle device disconnection without crashing
* Allow the device list to be refreshed
* Automatically reconnect to the previously selected device when possible

Do not silently select an arbitrary device when multiple devices are available.

### MIDI Message Support

Version 1 must support:

* Note On
* Note Off
* Note On with velocity zero as Note Off
* Sustain pedal using MIDI Control Change 64
* All 16 MIDI channels

Normalize incoming events before sending them to the frontend.

Suggested event shapes:

```ts
type MidiNoteEvent = {
  type: "note-on" | "note-off";
  note: number;
  velocity: number;
  channel: number;
};

type MidiControlEvent = {
  type: "control-change";
  controller: number;
  value: number;
  channel: number;
};
```

The application does not need to display MIDI channel information in the primary interface.

### Sustain Behavior

When sustain is active:

* Released notes remain visually highlighted
* Sustained notes are cleared when the sustain pedal is released
* Notes physically held when the pedal is released remain highlighted

Track physical key state separately from sustained visual state.

### Piano Keyboard

Render a horizontal piano keyboard using regular HTML elements and CSS.

Do not use a canvas unless HTML and CSS prove insufficient.

The keyboard must:

* Display white and black keys with realistic relative placement
* Highlight notes immediately when Note On is received
* Remove highlights correctly after Note Off and sustain processing
* Scale horizontally with the application window
* Remain visually usable at common OBS capture sizes
* Avoid layout movement when notes are pressed

Default range:

```text
A0 through C8
```

This corresponds to a standard 88-key piano.

Allow the visible range to be configured using MIDI note numbers or musical note selectors.

At minimum, provide presets for:

* 88 keys: A0–C8
* 76 keys: E1–G7
* 61 keys: C2–C7
* Custom range

The application does not need to hide notes received outside the visible range from its internal state, but those notes do not need to be rendered.

### Octave Labels

Lightly label each visible C key.

Examples:

```text
C1
C2
C3
C4
```

Labels should:

* Appear near the bottom of the white key
* Be subtle enough not to distract
* Remain readable in OBS
* Be hidden through a setting if desired

MIDI octave naming differs between applications. Provide a configurable octave-number offset.

Default convention:

```text
MIDI note 60 = C4
```

Provide presets that allow MIDI note 60 to be labeled:

* C3
* C4
* C5

Store the selected convention in application settings.

### Highlight Appearance

Provide a color picker for the pressed-key highlight color.

Apply the highlight color to both white and black keys while maintaining clear contrast.

Settings must include:

* Highlight color
* Highlight opacity
* Optional velocity-sensitive intensity
* Optional short release fade

Version 1 may default velocity-sensitive intensity and release fade to disabled.

Pressed keys must remain unmistakably visible regardless of whether the underlying key is white or black.

### Display Settings

Provide settings for:

* Visible keyboard range
* Pressed-key highlight color
* Highlight opacity
* Octave-label convention
* Show or hide octave labels
* Background mode
* Always-on-top behavior
* Show or hide the settings panel

Background modes:

* Normal solid background
* Transparent
* Chroma green
* Custom background color

Transparency support may depend on Tauri window configuration and Linux compositor behavior. Implement it where practical without blocking the rest of the application.

### OBS Mode

Provide a presentation mode intended for OBS capture.

When OBS mode is active:

* Hide configuration controls
* Show only the piano keyboard
* Remove unnecessary padding
* Use the selected background mode
* Preserve keyboard scaling
* Allow exiting OBS mode with a visible hover control or keyboard shortcut

Suggested shortcut:

```text
Escape
```

Also provide:

* Borderless window option
* Always-on-top option
* Fullscreen toggle

Do not make the window click-through in version 1.

### Saved Preferences

Persist settings locally.

Remember:

* Selected MIDI device identifier or name
* Window size
* Window position when practical
* Visible keyboard range
* Highlight color
* Highlight opacity
* Octave-label convention
* Background mode
* Custom background color
* OBS mode preferences
* Always-on-top setting

Use a lightweight local settings mechanism.

Do not add a database.

The application must remain usable if saved settings are missing, malformed, or refer to a disconnected MIDI device.

## User Interface

Use a simple layout with two states.

### Configuration View

The configuration view contains:

* MIDI device selector
* Refresh button
* Connection status
* Keyboard range controls
* Highlight color picker
* Background controls
* Octave-label controls
* OBS mode button
* Live keyboard preview

### OBS View

The OBS view contains:

* Piano keyboard
* Selected background
* No permanent configuration panel

A small control may appear when the mouse moves over the window.

The interface should feel like a focused utility, not a full music-production application.

## Visual Design

Use a restrained and professional appearance.

Requirements:

* Clear white and black piano keys
* Thin, consistent borders
* No decorative gradients unless subtle
* No heavy shadows
* No unnecessary animations
* No musical-note icons or novelty graphics
* Controls should be compact
* Keyboard should receive most of the available screen space

The display must remain legible when captured at 1920×1080 and scaled down within an OBS scene.

## Keyboard Geometry

Model keys by MIDI note number.

Determine whether each MIDI note is a black key using pitch class:

```ts
const blackPitchClasses = new Set([1, 3, 6, 8, 10]);
```

Pitch classes:

```text
0  C
1  C#/Db
2  D
3  D#/Eb
4  E
5  F
6  F#/Gb
7  G
8  G#/Ab
9  A
10 A#/Bb
11 B
```

White keys should determine the keyboard’s total horizontal width.

Black keys should be absolutely positioned relative to neighboring white keys.

Keep keyboard geometry logic separate from MIDI event handling.

## Rust MIDI Layer

Create a small MIDI service responsible for connection lifecycle.

Suggested commands:

```rust
list_midi_inputs
connect_midi_input
disconnect_midi_input
get_midi_connection_status
```

Suggested emitted event:

```text
midi-event
```

Do not expose raw Rust library types directly to the frontend.

Return serializable application-owned data structures.

The MIDI callback must not block, perform expensive logging, or manipulate the frontend directly.

Protect shared state appropriately and avoid panics in MIDI callbacks.

## Error Handling

The application must handle:

* No MIDI devices found
* Permission or system MIDI errors
* Device removed while connected
* Connection attempt failure
* Invalid saved device
* Malformed MIDI messages
* Unsupported MIDI messages
* Frontend event-listener errors
* Malformed saved settings

Show actionable error messages in the configuration view.

Do not display an error for every unsupported MIDI message. Unsupported messages may be ignored or logged at debug level.

## Logging

Use lightweight logging.

Log:

* Application startup
* MIDI device enumeration
* Connection attempts
* Successful connection
* Device disconnection
* Recoverable errors
* Unexpected MIDI parsing errors

Do not log every Note On and Note Off event during normal operation.

## Testing

### Rust Tests

Add tests for:

* MIDI status-byte parsing
* Note On parsing
* Velocity-zero Note On conversion
* Note Off parsing
* Control Change parsing
* Channel extraction
* Ignoring incomplete messages
* Ignoring unsupported messages

Keep MIDI parsing logic in pure functions where possible.

### TypeScript Tests

Add tests for:

* MIDI note-to-note-name conversion
* Octave-offset handling
* White-key detection
* Black-key detection
* Keyboard-range generation
* Sustain state transitions
* Simultaneous repeated Note On and Note Off behavior
* Settings validation and defaults

### Manual Acceptance Tests

Document manual tests for:

* Connecting a USB MIDI keyboard
* Playing individual notes
* Playing chords
* Rapid repetition
* Sustain pedal behavior
* Device disconnect and reconnect
* Changing highlight color
* Switching keyboard ranges
* Entering and exiting OBS mode
* Restarting and restoring settings
* Capturing the application in OBS

## Out of Scope

Do not implement these features in version 1:

* Audio output
* Software synthesizer
* MIDI recording
* MIDI playback
* MIDI file loading
* Music notation
* Chord-name detection
* Scale-name detection
* Sheet-music display
* User accounts
* Cloud synchronization
* Automatic updates
* Analytics
* Network access
* Plugin architecture
* Multiple simultaneous MIDI devices
* Click-through overlay behavior
* Mobile support

Avoid building abstractions for speculative future features.

## Possible Future Features

These may be considered after version 1 is stable:

* Multiple MIDI input devices
* MIDI channel filtering
* Split colors by left and right hand
* Per-channel highlight colors
* Velocity-sensitive highlights
* Configurable highlight fade
* Note-name labels on every key
* Chord-name display
* Scale-degree display
* Click-through overlay mode
* Multiple saved visual presets
* OBS browser-source integration
* Application packages for Windows and macOS
* Configurable minimum and maximum velocity
* MIDI event diagnostics panel

These features must not complicate the initial implementation.

## Repository Structure

Suggested structure:

```text
midi-keyboard-visualizer/
├── README.md
├── SPEC.md
├── AGENTS.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── main.ts
│   ├── midi/
│   │   ├── events.ts
│   │   └── state.ts
│   ├── keyboard/
│   │   ├── geometry.ts
│   │   ├── note-names.ts
│   │   ├── keyboard-view.ts
│   │   └── keyboard.css
│   ├── settings/
│   │   ├── settings.ts
│   │   └── settings-view.ts
│   └── styles/
│       └── app.css
├── src-tauri/
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── capabilities/
│   └── src/
│       ├── lib.rs
│       ├── main.rs
│       └── midi/
│           ├── mod.rs
│           ├── parser.rs
│           └── service.rs
└── tests/
```

Adjust this structure when Tauri-generated conventions make another placement more natural.

Do not create unnecessary layers solely to match the suggested tree.

## Development Standards

* Enable strict TypeScript checking
* Use Rust formatting and linting
* Keep functions small and purpose-specific
* Prefer immutable frontend state updates
* Avoid global mutable state when practical
* Document non-obvious keyboard geometry
* Add comments explaining MIDI edge cases
* Use descriptive names
* Do not weaken tests to make builds pass
* Do not suppress lint warnings without justification
* Keep dependencies minimal
* Prefer platform and framework capabilities over custom infrastructure

## Required Commands

The repository should provide convenient commands for:

```bash
npm install
npm run dev
npm run tauri dev
npm run build
npm run tauri build
npm run test
npm run lint
npm run typecheck
```

Use the package manager already selected during project initialization.

Do not mix npm, pnpm, yarn, and Bun lockfiles.

## Initial Implementation Sequence

Implement the project in this order:

1. Initialize Tauri, Vite, and TypeScript.
2. Add native MIDI device enumeration.
3. Add MIDI connection lifecycle.
4. Parse and emit Note On and Note Off events.
5. Render a fixed 88-key keyboard.
6. Highlight pressed keys.
7. Add sustain-pedal handling.
8. Add octave labels and octave-offset settings.
9. Add highlight-color configuration.
10. Add configurable keyboard ranges.
11. Persist settings.
12. Add OBS presentation mode.
13. Add background and window options.
14. Add tests.
15. Add packaging documentation.

Keep the application runnable after every step.

## Version 1 Acceptance Criteria

Version 1 is complete when:

* The application launches as a standalone Tauri desktop window.
* Available MIDI input devices can be listed and selected.
* A connected physical MIDI keyboard drives the on-screen keyboard in real time.
* Note On and Note Off behavior is correct.
* Sustain-pedal behavior is correct.
* The keyboard defaults to A0–C8.
* Every visible C key can display an octave label.
* The octave-label convention is configurable.
* The pressed-key highlight color is configurable.
* Settings survive an application restart.
* OBS mode hides configuration controls.
* The window can be captured cleanly in OBS.
* Device disconnection does not crash the application.
* Core MIDI parsing and keyboard-state behavior have automated tests.
* The Linux build succeeds using documented commands.

## Codex Working Instructions

Before making substantial changes:

1. Read this specification.
2. Inspect the existing repository.
3. Summarize the proposed change.
4. Identify files that will be modified.
5. Implement the smallest complete increment.
6. Add or update tests.
7. Run formatting, linting, type checking, and tests.
8. Report the commands run and their results.

Do not implement future features unless explicitly requested.

When a requirement is ambiguous, choose the simplest behavior consistent with the primary OBS visualization use case.

Do not replace native MIDI input with Web MIDI without explicit approval.

