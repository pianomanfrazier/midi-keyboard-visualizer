mod midi;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(midi::service::MidiService::default())
        .invoke_handler(tauri::generate_handler![
            midi::service::list_midi_inputs,
            midi::service::connect_midi_input,
            midi::service::disconnect_midi_input,
            midi::service::get_midi_connection_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running MIDI Keyboard Visualizer");
}
