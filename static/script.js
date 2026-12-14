const moodCards = document.querySelectorAll(".mood-card");

const genre = document.getElementById("genre");
const instrument = document.getElementById("instrument");

const generateButton = document.getElementById("generateButton");

const player = document.getElementById("player");
const trackName = document.getElementById("trackName");

const playButton = document.getElementById("playButton");
const downloadButton = document.getElementById("downloadButton");

const playerStatus = document.getElementById("playerStatus");

const vinylRecord = document.getElementById("vinylRecord");
const equalizer = document.getElementById("equalizer");
const playerWave = document.getElementById("playerWave");

const bpmSlider = document.getElementById("bpm");
const bpmValue = document.getElementById("bpmValue");


let selectedMood = "Happy";

let generatedMelody = [];
let downloadURL = "";

let activeSequence = null;
let activeSynth = null;

let isPlaying = false;
let playbackTimer = null;
let currentBpm = 110;


// BPM Slider
bpmSlider.addEventListener("input", () => {

    bpmValue.textContent = `${bpmSlider.value} BPM`;

    currentBpm = Number(bpmSlider.value);

    if (isPlaying) {
        Tone.Transport.bpm.value = currentBpm;
    }

});


// Mood Selection
moodCards.forEach(card => {

    card.addEventListener("click", () => {

        moodCards.forEach(item => {
            item.classList.remove("active");
        });

        card.classList.add("active");

        selectedMood = card.dataset.mood;

    });

});


// Generate Music
generateButton.addEventListener("click", async () => {

    try {

        generateButton.disabled = true;
        generateButton.innerHTML = "✦ Creating your melody...";

        stopMusic();

        const response = await fetch("/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                mood: selectedMood,
                genre: genre.value,
                instrument: instrument.value,
                bpm: Number(bpmSlider.value)

            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Generation failed");
        }

        generatedMelody = data.notes;

        downloadURL = data.download_url;

        currentBpm = data.bpm;

        trackName.textContent =
            `${selectedMood} ${genre.value} Melody`;

        playerStatus.textContent =
            `Your melody is ready! Tempo: ${currentBpm} BPM`;

        player.style.display = "block";

        playButton.disabled = false;
        downloadButton.disabled = false;

        player.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error(error);

        playerStatus.textContent =
            "Something went wrong. Please try again.";

    } finally {

        generateButton.disabled = false;

        generateButton.innerHTML =
            "<span>✦</span> Generate My Melody <span>→</span>";

    }

});


// Create Instrument
function createInstrument() {

    let oscillator = "triangle";

    if (instrument.value === "Guitar") {
        oscillator = "triangle";
    }

    if (instrument.value === "Violin") {
        oscillator = "sawtooth";
    }

    if (instrument.value === "Synth") {
        oscillator = "square";
    }

    return new Tone.Synth({

        oscillator: {
            type: oscillator
        },

        envelope: {
            attack: 0.02,
            decay: 0.2,
            sustain: 0.3,
            release: 0.8
        }

    }).toDestination();

}


// Play Music
async function playMusic() {

    if (!generatedMelody.length) {
        return;
    }

    await Tone.start();

    if (activeSequence && Tone.Transport.state === "paused") {

        Tone.Transport.bpm.value = currentBpm;

        Tone.Transport.start();

        isPlaying = true;

        updatePlayerUI();

        playerStatus.textContent = "Playing your melody...";

        return;
    }

    stopMusic();

    Tone.Transport.cancel();

    Tone.Transport.position = 0;

    Tone.Transport.bpm.value = currentBpm;

    activeSynth = createInstrument();

    let index = 0;

    const notes = generatedMelody;

    const noteDuration = "8n";

    activeSequence = new Tone.Sequence(

        (time, note) => {

            activeSynth.triggerAttackRelease(
                Tone.Frequency(note, "midi"),
                noteDuration,
                time
            );

            index++;

        },

        notes,

        noteDuration

    );

    activeSequence.loop = false;

    activeSequence.start(0);

    const durationSeconds =
        notes.length * (30 / currentBpm);

    Tone.Transport.start();

    isPlaying = true;

    updatePlayerUI();

    playerStatus.textContent = "Playing your melody...";

    playbackTimer = setTimeout(() => {

        if (isPlaying) {

            stopMusic();

            playerStatus.textContent =
                "Melody playback completed!";

        }

    }, durationSeconds * 1000 + 500);

}


// Stop Music
function stopMusic() {

    if (playbackTimer) {

        clearTimeout(playbackTimer);

        playbackTimer = null;

    }

    if (activeSequence) {

        activeSequence.stop();
        activeSequence.dispose();

        activeSequence = null;

    }

    if (activeSynth) {

        activeSynth.dispose();

        activeSynth = null;

    }

    if (typeof Tone !== "undefined") {

        Tone.Transport.stop();
        Tone.Transport.cancel();

    }

    isPlaying = false;

    updatePlayerUI();

}


// Player Button
playButton.addEventListener("click", async () => {

    if (!isPlaying) {

        await playMusic();

        playButton.textContent = "Ⅱ";

    } else {

        Tone.Transport.pause();

        isPlaying = false;

        updatePlayerUI();

        playerStatus.textContent = "Music paused.";

    }

});


// Player UI Animation
function updatePlayerUI() {

    if (vinylRecord) {
        vinylRecord.classList.toggle("playing", isPlaying);
    }

    if (equalizer) {
        equalizer.classList.toggle("playing", isPlaying);
    }

    if (playerWave) {
        playerWave.classList.toggle("playing", isPlaying);
    }

    playButton.textContent = isPlaying ? "Ⅱ" : "▶";

}


// Download MIDI
downloadButton.addEventListener("click", () => {

    if (!downloadURL) {
        return;
    }

    const link = document.createElement("a");

    link.href = downloadURL;

    link.download = "MelodyAI_Music.mid";

    document.body.appendChild(link);

    link.click();

    link.remove();

});


// Initial State
playButton.disabled = true;
downloadButton.disabled = true;