# Manual Testing

Run these checks on both Linux Mint and Windows before release. They require a physical MIDI keyboard and OBS; automated tests do not verify hardware or capture behavior.

## Preparation

1. Install the prerequisites for the current platform listed in `README.md`. Linux also requires `libasound2-dev`.
2. Connect one USB MIDI keyboard.
3. Start the native application with `npm run tauri dev`.
4. Keep a terminal visible for native startup and recoverable-error messages.

## MIDI device lifecycle

1. Confirm the device selector lists the keyboard by name after startup or **Refresh**.
2. If multiple inputs exist, confirm none is connected until you select one.
3. Select the keyboard and confirm the status reads **Connected to …**.
4. Close and reopen the app; confirm it reconnects to the previously selected device by name.
5. Unplug the keyboard while connected. Within about three seconds, confirm the app remains open, clears highlighted notes, and shows an actionable disconnect message.
6. Reconnect the keyboard, wait for the operating system to expose it, and click **Refresh**. Confirm it reconnects.
7. Start the app with no keyboard attached and confirm it remains usable and reports that no inputs were found.

## Notes and physical key state

1. Play every key from the keyboard's lowest to highest note individually. Confirm the matching on-screen key highlights only while held.
2. Play white and black keys and confirm the highlight remains unmistakable on both.
3. Play three- and six-note chords. Confirm every note appears and releases independently.
4. Repeat one note rapidly, including overlapping repetitions if the controller can send them. Confirm highlights do not stick or disappear before the final Note Off.
5. Hold the sustain pedal, play and release notes, and confirm released keys stop highlighting even while the pedal remains down.
6. Play notes on each available MIDI channel (1–16), if the controller supports channel selection. Confirm all channels highlight normally.

## Keyboard and appearance

1. Select 88 keys and confirm the visible range is A0–C8.
2. Select 76 keys and confirm the visible range is E1–G7.
3. Select 61 keys and confirm the visible range is C2–C7.
4. Select **Custom**, enter two MIDI note endpoints, and confirm only that inclusive range appears.
5. Resize the window from narrow to 1920×1080. Confirm white keys divide the width evenly, black keys remain aligned, and pressed notes cause no layout shift.
6. Confirm MIDI note 60 is labeled C4.
7. Hide and show octave labels.
8. Change highlight color and opacity on both white and black pressed keys.
9. Adjust keyboard height from 120 to 360 px. Resize and fullscreen the app; confirm the selected height remains stable rather than stretching vertically.
10. Place and resize the ordinary window, restart the app, and confirm range, colors, label visibility, window position, and window size restore exactly.
11. Enter fullscreen, exit the app, and relaunch it. Confirm the last ordinary window size and position restore instead of the fullscreen geometry.

## Window and OBS mode

1. Toggle **Always on top** and confirm the window stays over another application, then disable it.
2. Toggle **Borderless** and confirm native decorations disappear and return.
3. Enter OBS mode and confirm settings, header, and padding disappear.
4. Move the pointer over the window and confirm the exit/fullscreen controls appear.
5. Press Escape and confirm OBS mode exits.
6. Re-enter OBS mode, toggle fullscreen on and off, and confirm keyboard scaling remains correct.

## OBS capture

1. In OBS, add a **Window Capture** source and select **MIDI Keyboard Visualizer**.
2. Capture at 1920×1080, then scale the source down in a scene. Confirm key borders, C labels, and highlights remain legible.
3. Crop the Window Capture source to the keyboard and place it in a scene.
4. Restart the application and confirm the existing OBS crop and scene placement still align with the keyboard.
5. Play individual notes, chords, and rapid repetitions while watching both the app and OBS preview. Check for missed frames, visible latency, flicker, or layout movement.

## Record results

Record the operating-system version, OBS version, capture source type, MIDI keyboard model, and any failed step when reporting an issue. On Linux, also record the desktop environment and display server (X11 or Wayland).
