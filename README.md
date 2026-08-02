# MIDI Keyboard Visualizer

A lightweight standalone desktop application that displays live MIDI keyboard input as an on-screen piano keyboard.

The application is designed primarily for piano teaching, livestreaming, and screen capture in OBS. It provides a clean visual representation of pressed keys without requiring MuseScore, a DAW, or a full browser window.

## Project Status

Version 1 is implemented. Native hardware and OBS behavior still require the manual validation documented below.

See:

* [`SPEC.md`](./SPEC.md) for product requirements and acceptance criteria
* [`AGENTS.md`](./AGENTS.md) for repository development instructions
* [`MANUAL_TESTING.md`](./MANUAL_TESTING.md) for hardware and OBS validation steps

## Goals

The application should:

* Receive live input from a connected MIDI keyboard
* Display an 88-key piano keyboard
* Highlight pressed notes with minimal latency
* Show the keys the player is physically pressing, independent of the sustain pedal
* Label C keys by octave
* Allow the key highlight color to be customized
* Provide a clean OBS presentation mode
* Run as a small standalone desktop application
* Remain lightweight and easy to maintain

The application does not produce audio and is not intended to replace a DAW, notation editor, or MIDI sequencer.

## Version 1 Features

Version 1 includes:

* Native MIDI device detection
* MIDI input-device selection
* Note On and Note Off handling
* Responsive piano keyboard display
* 88-, 76-, and 61-key range presets
* Custom keyboard ranges
* Standard C-key octave labels
* Configurable pressed-key color
* Color-blind-friendly blue and vermillion highlight presets
* Configurable keyboard height
* Saved local preferences
* OBS presentation mode
* Borderless and always-on-top window options
* Automated tests for MIDI parsing and keyboard state

The deterministic test suite can run without MIDI hardware. See [`MANUAL_TESTING.md`](./MANUAL_TESTING.md) for the exact physical-keyboard and OBS acceptance checks.

See [`SPEC.md`](./SPEC.md) for the complete scope.

## Technology

The application uses:

* [Tauri 2](https://v2.tauri.app/)
* Rust
* [`midir`](https://crates.io/crates/midir) for native MIDI input
* TypeScript
* Vite
* Plain HTML and CSS

Native MIDI handling is implemented in Rust rather than through the browser Web MIDI API.

The intended data flow is:

```text
MIDI keyboard
    ↓
Rust / midir
    ↓
Tauri event
    ↓
TypeScript application state
    ↓
HTML/CSS piano keyboard
```

## Platform Support

Version 1 targets:

* Linux Mint
* Windows 10 and 11

Every change is validated on Linux and Windows in CI. Native MIDI hardware and OBS capture still require the platform-specific checks in [`MANUAL_TESTING.md`](./MANUAL_TESTING.md). The architecture remains portable to macOS, but macOS is not currently a tested target.

## Prerequisites

### General requirements

Install:

* Node.js
* npm
* Rust
* Cargo
* Tauri system dependencies

Use the Node.js version specified by the repository if an `.nvmrc` file is present.

Example:

```bash
nvm use
```

### Linux Mint and Ubuntu dependencies

Tauri requires several Linux development packages.

A typical installation command is:

```bash
sudo apt update

sudo apt install \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev
```

Native MIDI support may also require ALSA development packages:

```bash
sudo apt install libasound2-dev
```

System package names can vary by Linux distribution and Tauri version.

### Windows dependencies

Install the Windows prerequisites documented by Tauri, including Microsoft C++ Build Tools, WebView2, Node.js, and the Rust MSVC toolchain. Windows does not require the Linux ALSA or WebKitGTK packages.

## Installation

Clone the repository:

```bash
git clone <repository-url>
cd midi-keyboard-visualizer
```

Install frontend dependencies:

```bash
npm install
```

## Development

Run the desktop application in development mode:

```bash
npm run tauri dev
```

Run only the Vite frontend:

```bash
npm run dev
```

Running the frontend by itself may display the interface, but native MIDI functionality requires the Tauri application.

## Building

Build the frontend:

```bash
npm run build
```

Build the desktop application:

```bash
npm run tauri build
```

On Windows, this produces a native installer when run from a Windows shell. The repository CI builds the NSIS installer on `windows-latest` so Windows compilation and packaging failures are caught even when development happens on Linux.

Tauri build artifacts are normally written beneath:

```text
src-tauri/target/release/
```

Packaged application bundles are normally written beneath:

```text
src-tauri/target/release/bundle/
```

The exact output depends on the operating system and configured bundle formats.

## Validation

Run the frontend tests:

```bash
npm run test
```

Run linting:

```bash
npm run lint
```

Run TypeScript type checking:

```bash
npm run typecheck
```

Run Rust formatting checks:

```bash
cargo fmt --check --manifest-path src-tauri/Cargo.toml
```

Run Rust linting:

```bash
cargo clippy \
  --manifest-path src-tauri/Cargo.toml \
  --all-targets \
  --all-features \
  -- \
  -D warnings
```

Run Rust tests:

```bash
cargo test --manifest-path src-tauri/Cargo.toml
```

Run the complete application build:

```bash
npm run tauri build
```

GitHub Actions runs the same frontend and Rust checks on both Ubuntu and Windows, then builds a Debian package on Linux and an NSIS installer on Windows.

Not every command may exist until the initial project setup is complete. Codex should add the documented scripts during implementation.

## Expected Usage

1. Connect a MIDI keyboard to the computer.
2. Launch MIDI Keyboard Visualizer.
3. Select the keyboard from the MIDI input list.
4. Play notes and confirm that the corresponding keys highlight.
5. Configure the highlight color and keyboard range.
6. Enter OBS mode.
7. Capture the application window in OBS.

The application should attempt to reconnect to the previously selected MIDI device when it is available.

## OBS Setup

The simplest OBS workflow is expected to be Window Capture.

1. Launch the application.
2. Configure the desired keyboard range and highlight color.
3. Enable OBS mode.
4. Add a Window Capture source in OBS.
5. Select the MIDI Keyboard Visualizer window.
6. Crop and scale the source as needed.

The application restores its ordinary window size and position so an OBS window-capture crop remains aligned between launches. Entering fullscreen does not replace the saved capture geometry.

## MIDI Behavior

Version 1 supports:

* Note On
* Note Off
* Note On with velocity zero as Note Off
* MIDI channels 1 through 16

The application does not initially provide MIDI channel filtering.

The display highlights only keys that are physically held. Sustain-pedal messages do not keep released keys highlighted.

## Octave Labels

Octave labels use the standard convention:

```text
MIDI note 60 = C4
```

## Repository Structure

The implementation is organized as follows.

```text
midi-keyboard-visualizer/
├── README.md
├── SPEC.md
├── AGENTS.md
├── MANUAL_TESTING.md
├── IMPLEMENTATION_PLAN.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── main.ts
│   ├── midi/
│   ├── keyboard/
│   ├── settings/
│   └── styles/
├── src-tauri/
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── capabilities/
│   └── src/
│       ├── lib.rs
│       ├── main.rs
│       └── midi/
```

## Development Principles

* Prefer simple, maintainable implementations
* Keep dependencies minimal
* Use native MIDI through Rust and `midir`
* Keep MIDI parsing separate from connection management
* Keep keyboard geometry separate from MIDI state
* Use strict TypeScript
* Use automated tests for deterministic behavior
* Do not claim hardware behavior was tested without physical hardware
* Do not add speculative features before version 1 is complete
* Do not weaken tests to make validation pass

## Codex Workflow

Codex should begin by reading:

1. [`SPEC.md`](./SPEC.md)
2. [`AGENTS.md`](./AGENTS.md)
3. The existing repository configuration

For a greenfield implementation, a suitable initial Codex request is:

> Build version 1 of the MIDI Keyboard Visualizer described in `SPEC.md`. Work autonomously through the implementation, follow `AGENTS.md`, keep the application buildable after each major step, run all available validation commands, and document hardware-dependent tests in `MANUAL_TESTING.md`.

Codex should not stop for routine implementation decisions that can be resolved from the specification.

## Manual Testing

Automated tests can verify MIDI message parsing and application state, but physical validation is still required.

Manual testing should cover:

* MIDI device discovery
* Connection to a physical keyboard
* Single notes
* Chords
* Repeated notes
* Physical key behavior while using the sustain pedal
* Device disconnection
* Device reconnection
* Window resizing
* OBS capture
* Window size, position, and OBS crop alignment after restart
* Application restart and settings restoration

Codex must not claim that these behaviors were verified unless the required hardware and desktop environment were available.

## Out of Scope

Version 1 does not include:

* Audio output
* A software synthesizer
* MIDI recording
* MIDI playback
* MIDI file support
* Music notation
* Chord recognition
* Scale recognition
* User accounts
* Cloud storage
* Analytics
* Automatic updates
* Mobile support
* Multiple simultaneous MIDI devices

See [`SPEC.md`](./SPEC.md) before expanding the project scope.

## License

No license has been selected yet.

Add an appropriate `LICENSE` file before distributing the application publicly.
