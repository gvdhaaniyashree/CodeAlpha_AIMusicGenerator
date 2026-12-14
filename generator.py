import random
from midiutil import MIDIFile


SCALES = {
    "C Major": [60, 62, 64, 65, 67, 69, 71, 72],
    "A Minor": [57, 59, 60, 62, 64, 65, 67, 69],
    "G Major": [55, 57, 59, 60, 62, 64, 66, 67],
    "D Minor": [50, 52, 53, 55, 57, 58, 60, 62]
}

GENRES = {
    "Classical": [1, 1, 2, 1, 1, 2],
    "Pop": [1, 1, 1, 1, 2, 1],
    "Jazz": [0.5, 1, 1.5, 1, 0.5, 2],
    "Ambient": [2, 2, 1, 3, 2]
}

MOODS = {
    "Happy": [0, 2, 4, 5, 7],
    "Sad": [0, 2, 3, 5, 7],
    "Calm": [0, 2, 4, 7],
    "Energetic": [0, 2, 4, 5, 7, 9, 11]
}

INSTRUMENTS = {
    "Piano": 0,
    "Guitar": 24,
    "Violin": 40,
    "Synth": 81
}


def generate_melody(genre, mood, instrument, duration=30):

    scale = random.choice(list(SCALES.values()))
    intervals = MOODS.get(mood, MOODS["Happy"])
    rhythm = GENRES.get(genre, GENRES["Pop"])

    melody = []
    current_note = random.choice(scale)

    note_count = max(8, duration)

    for _ in range(note_count):

        possible_notes = [
            note for note in scale
            if note - current_note in intervals
            or current_note - note in intervals
        ]

        if possible_notes:
            current_note = random.choice(possible_notes)
        else:
            current_note = random.choice(scale)

        melody.append(current_note)

    return melody, rhythm


def export_midi(melody, filename, instrument="Piano", bpm=110):

    midi = MIDIFile(1)

    track = 0
    channel = 0
    time = 0

    midi.addTrackName(track, time, "MelodyAI")
    midi.addTempo(track, time, bpm)

    program = INSTRUMENTS.get(instrument, 0)

    midi.addProgramChange(
        track,
        channel,
        time,
        program
    )

    rhythm = GENRES["Pop"]

    for index, note in enumerate(melody):

        duration = rhythm[index % len(rhythm)]

        midi.addNote(
            track,
            channel,
            note,
            time,
            duration,
            100
        )

        time += duration

    with open(filename, "wb") as file:
        midi.writeFile(file)