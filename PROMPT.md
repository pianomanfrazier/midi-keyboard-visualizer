Build version 1 of the MIDI Keyboard Visualizer described in `SPEC.md`.

Work autonomously through the implementation. Do not stop merely to report a plan or ask for approval on routine technical decisions.

Before changing code:

1. Read `SPEC.md` and `AGENTS.md`.
2. Inspect the repository and existing configuration.
3. Create or update `IMPLEMENTATION_PLAN.md` with a concise checklist.

Then implement the application in complete, testable increments.

Required minimum result:

* Tauri 2 desktop application
* Vite and strict TypeScript frontend
* Native MIDI input through Rust and `midir`
* MIDI input enumeration and selection
* Note On and Note Off handling
* Physical key highlighting independent of the sustain pedal
* Responsive 88-key HTML/CSS keyboard
* Labels on C keys
* Standard octave labels with MIDI note 60 as C4
* Configurable pressed-key color
* Locally persisted settings
* OBS presentation mode
* Automated tests for MIDI parsing, keyboard geometry, note naming, settings, and physical key state

Operating rules:

* Use the simplest maintainable implementation.
* Keep dependencies minimal.
* Do not substitute Web MIDI for native MIDI.
* Do not add features listed as out of scope.
* Do not pause for routine choices that can be resolved from `SPEC.md`.
* When an ambiguity remains, choose the simplest option consistent with the OBS use case and document the decision.
* Keep the application buildable after each major increment.
* Fix formatting, linting, type-checking, compilation, and test failures before finishing.
* Do not claim physical MIDI hardware behavior was tested unless actual hardware was available.
* Document hardware-dependent manual tests in `MANUAL_TESTING.md`.

Before finishing, run all applicable commands, including:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test
npm run tauri build
```

If a command cannot run because of an unavailable system package or environment limitation:

1. Record the exact command and error.
2. Continue with all other validation.
3. Document the required dependency or manual step.

At completion, report:

* What was implemented
* Important architectural decisions
* Tests added
* Commands run and results
* Known limitations
* Exact hardware tests I need to perform
