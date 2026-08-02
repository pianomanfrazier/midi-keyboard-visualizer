# Manual Testing

These checks require a physical MIDI keyboard, a Linux desktop session, and OBS. Automated tests do not verify hardware, compositor, or capture behavior.

## Preparation

1. Install the Linux packages listed in `README.md`, including `libasound2-dev`.
2. Connect one USB MIDI keyboard and its sustain pedal.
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

## Notes and sustain

1. Play every key from the keyboard's lowest to highest note individually. Confirm the matching on-screen key highlights only while held.
2. Play white and black keys and confirm the highlight remains unmistakable on both.
3. Play three- and six-note chords. Confirm every note appears and releases independently.
4. Repeat one note rapidly, including overlapping repetitions if the controller can send them. Confirm highlights do not stick or disappear before the final Note Off.
5. Hold a note, press sustain, release the note, and confirm it remains highlighted.
6. Release sustain and confirm released notes clear immediately.
7. While sustain is down, hold one note physically and release another. Release the pedal and confirm only the physically held note remains highlighted.
8. Play notes on each available MIDI channel (1–16), if the controller supports channel selection. Confirm all channels highlight normally.

## Keyboard and appearance

1. Select 88 keys and confirm the visible range is A0–C8.
2. Select 76 keys and confirm the visible range is E1–G7.
3. Select 61 keys and confirm the visible range is C2–C7.
4. Select **Custom**, enter two MIDI note endpoints, and confirm only that inclusive range appears.
5. Resize the window from narrow to 1920×1080. Confirm white keys divide the width evenly, black keys remain aligned, and pressed notes cause no layout shift.
6. Switch the middle-C convention among C3, C4, and C5. Confirm C-key labels change without changing which MIDI notes highlight.
7. Hide and show octave labels.
8. Change highlight color and opacity on both white and black pressed keys.
9. Enable velocity intensity and play softly and loudly. Confirm the same color varies in intensity.
10. Enable release fade and confirm release has a short fade without feeling delayed.
11. Restart the app and confirm range, colors, label settings, window position, and window size restore.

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
3. Test **Normal** background and confirm the dark solid background is captured.
4. Test **Chroma green** and apply an OBS chroma-key filter. Confirm the keyboard edges key cleanly.
5. Test **Custom color** and confirm OBS captures the exact selected solid color.
6. Test **Transparent** with the active Linux compositor and OBS capture method. Record whether transparency is preserved, rendered black, or composited with the desktop; behavior varies by compositor and capture backend.
7. Play individual notes, chords, rapid repetitions, and sustained notes while watching both the app and OBS preview. Check for missed frames, visible latency, flicker, or layout movement.

## Record results

Record the Linux Mint version, desktop environment, display server (X11 or Wayland), OBS version, capture source type, MIDI keyboard model, and any failed step when reporting an issue.
