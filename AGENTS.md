# AGENTS.md

## Source of truth

Read `SPEC.md` before making architectural or product decisions.

## Project priorities

1. Correct MIDI behavior
2. Reliable Linux operation
3. Clean OBS capture
4. Low resource use
5. Maintainable code

## Constraints

- Use Tauri 2.
- Use Rust `midir` for MIDI input.
- Use strict TypeScript and plain HTML/CSS.
- Do not use React, Vue, Svelte, or a backend.
- Do not use Web MIDI.
- Do not add speculative features.
- Keep dependencies minimal.

## Validation

Before declaring work complete, run all available formatting,
linting, type-checking, test, and build commands.

Never weaken or delete a meaningful test to make validation pass.

## Autonomy

Do not ask for approval for ordinary implementation choices.
Choose the simplest solution consistent with `SPEC.md`.
Document assumptions and proceed.

Ask only when a decision would materially change product scope,
platform support, data safety, or the core architecture.

## Hardware limitations

Never claim that real MIDI hardware, OBS capture, transparency,
or compositor behavior was verified unless it was actually tested.
Provide a manual verification checklist instead.

## Git workflow

Commit completed work at meaningful milestones.

Before each commit:

- Run the tests and checks relevant to the changed code.
- Review `git diff`.
- Do not commit generated build output, secrets, or unrelated changes.
- Keep the repository in a buildable state whenever practical.

Use concise imperative commit messages.

Suggested milestones:

1. `Initialize Tauri and TypeScript project`
2. `Add native MIDI input service`
3. `Render responsive piano keyboard`
4. `Connect MIDI events to keyboard state`
5. `Implement sustain pedal behavior`
6. `Add display and color settings`
7. `Add OBS presentation mode`
8. `Add automated tests and documentation`

Do not squash or rewrite earlier milestone commits unless explicitly asked.

Do not push commits to the remote unless explicitly instructed.
