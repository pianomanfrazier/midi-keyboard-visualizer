use std::sync::Mutex;

use midir::{Ignore, MidiInput, MidiInputConnection};
use serde::Serialize;
use tauri::{AppHandle, Emitter, State};

use super::parser::parse_midi_message;

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MidiInputDevice {
    id: String,
    name: String,
}

#[derive(Clone, Debug, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MidiConnectionStatus {
    connected: bool,
    device_id: Option<String>,
    device_name: Option<String>,
    error: Option<String>,
}

struct ActiveConnection {
    _connection: MidiInputConnection<()>,
}

#[derive(Default)]
pub struct MidiService {
    connection: Mutex<Option<ActiveConnection>>,
    status: Mutex<MidiConnectionStatus>,
}

fn midi_input() -> Result<MidiInput, String> {
    MidiInput::new("MIDI Keyboard Visualizer").map_err(|error| error.to_string())
}

#[tauri::command]
pub fn list_midi_inputs() -> Result<Vec<MidiInputDevice>, String> {
    let input = midi_input()?;
    let devices = input
        .ports()
        .iter()
        .enumerate()
        .map(|(index, port)| MidiInputDevice {
            id: format!("midi-input-{index}"),
            name: input
                .port_name(port)
                .unwrap_or_else(|_| format!("MIDI input {}", index + 1)),
        })
        .collect::<Vec<_>>();
    eprintln!("Discovered {} MIDI input(s)", devices.len());
    Ok(devices)
}

#[tauri::command]
pub fn connect_midi_input(
    device_id: String,
    app: AppHandle,
    service: State<'_, MidiService>,
) -> Result<MidiConnectionStatus, String> {
    let mut input = midi_input()?;
    input.ignore(Ignore::None);
    let index = device_id
        .strip_prefix("midi-input-")
        .and_then(|value| value.parse::<usize>().ok())
        .ok_or_else(|| "Invalid MIDI input identifier".to_owned())?;
    let ports = input.ports();
    let port = ports
        .get(index)
        .ok_or_else(|| "The selected MIDI input is no longer available".to_owned())?;
    let device_name = input
        .port_name(port)
        .map_err(|error| format!("Could not read MIDI input name: {error}"))?;

    eprintln!("Connecting to MIDI input: {device_name}");
    let callback_app = app.clone();
    let connection = input
        .connect(
            port,
            "midi-keyboard-visualizer-input",
            move |_timestamp, message, _| {
                if let Some(event) = parse_midi_message(message) {
                    if let Err(error) = callback_app.emit("midi-event", event) {
                        eprintln!("Could not emit MIDI event: {error}");
                    }
                }
            },
            (),
        )
        .map_err(|error| format!("Could not connect to {device_name}: {error}"))?;

    let mut active = service
        .connection
        .lock()
        .map_err(|_| "MIDI connection state is unavailable".to_owned())?;
    *active = Some(ActiveConnection {
        _connection: connection,
    });
    drop(active);

    let next_status = MidiConnectionStatus {
        connected: true,
        device_id: Some(device_id),
        device_name: Some(device_name.clone()),
        error: None,
    };
    *service
        .status
        .lock()
        .map_err(|_| "MIDI status is unavailable".to_owned())? = next_status.clone();
    eprintln!("Connected to MIDI input: {device_name}");
    Ok(next_status)
}

#[tauri::command]
pub fn disconnect_midi_input(
    service: State<'_, MidiService>,
) -> Result<MidiConnectionStatus, String> {
    *service
        .connection
        .lock()
        .map_err(|_| "MIDI connection state is unavailable".to_owned())? = None;
    let next_status = MidiConnectionStatus::default();
    *service
        .status
        .lock()
        .map_err(|_| "MIDI status is unavailable".to_owned())? = next_status.clone();
    eprintln!("Disconnected MIDI input");
    Ok(next_status)
}

#[tauri::command]
pub fn get_midi_connection_status(
    service: State<'_, MidiService>,
) -> Result<MidiConnectionStatus, String> {
    service
        .status
        .lock()
        .map_err(|_| "MIDI status is unavailable".to_owned())
        .map(|status| status.clone())
}
