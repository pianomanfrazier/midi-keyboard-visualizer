use serde::Serialize;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
pub enum MidiEvent {
    NoteOn {
        note: u8,
        velocity: u8,
        channel: u8,
    },
    NoteOff {
        note: u8,
        velocity: u8,
        channel: u8,
    },
    ControlChange {
        controller: u8,
        value: u8,
        channel: u8,
    },
}

pub fn parse_midi_message(message: &[u8]) -> Option<MidiEvent> {
    let status = *message.first()?;
    if status < 0x80 {
        return None;
    }

    let message_type = status & 0xf0;
    let channel = status & 0x0f;

    match message_type {
        0x80 => {
            let (&note, &velocity) = (message.get(1)?, message.get(2)?);
            valid_data(note, velocity).then_some(MidiEvent::NoteOff {
                note,
                velocity,
                channel,
            })
        }
        0x90 => {
            let (&note, &velocity) = (message.get(1)?, message.get(2)?);
            if !valid_data(note, velocity) {
                return None;
            }
            if velocity == 0 {
                Some(MidiEvent::NoteOff {
                    note,
                    velocity: 0,
                    channel,
                })
            } else {
                Some(MidiEvent::NoteOn {
                    note,
                    velocity,
                    channel,
                })
            }
        }
        0xb0 => {
            let (&controller, &value) = (message.get(1)?, message.get(2)?);
            valid_data(controller, value).then_some(MidiEvent::ControlChange {
                controller,
                value,
                channel,
            })
        }
        _ => None,
    }
}

fn valid_data(first: u8, second: u8) -> bool {
    first < 0x80 && second < 0x80
}

#[cfg(test)]
mod tests {
    use super::{parse_midi_message, MidiEvent};

    #[test]
    fn parses_note_on_and_extracts_channel() {
        assert_eq!(
            parse_midi_message(&[0x95, 60, 100]),
            Some(MidiEvent::NoteOn {
                note: 60,
                velocity: 100,
                channel: 5,
            })
        );
    }

    #[test]
    fn converts_zero_velocity_note_on_to_note_off() {
        assert_eq!(
            parse_midi_message(&[0x9f, 64, 0]),
            Some(MidiEvent::NoteOff {
                note: 64,
                velocity: 0,
                channel: 15,
            })
        );
    }

    #[test]
    fn parses_note_off() {
        assert_eq!(
            parse_midi_message(&[0x82, 48, 33]),
            Some(MidiEvent::NoteOff {
                note: 48,
                velocity: 33,
                channel: 2,
            })
        );
    }

    #[test]
    fn parses_control_change() {
        assert_eq!(
            parse_midi_message(&[0xb0, 64, 127]),
            Some(MidiEvent::ControlChange {
                controller: 64,
                value: 127,
                channel: 0,
            })
        );
    }

    #[test]
    fn ignores_incomplete_unsupported_and_invalid_messages() {
        assert_eq!(parse_midi_message(&[]), None);
        assert_eq!(parse_midi_message(&[0x90, 60]), None);
        assert_eq!(parse_midi_message(&[0xc0, 10]), None);
        assert_eq!(parse_midi_message(&[0x90, 0x80, 10]), None);
        assert_eq!(parse_midi_message(&[0x40, 60, 10]), None);
    }
}
