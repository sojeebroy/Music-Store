let currentSynth = null;
let currentChordSynth = null;
let currentReverb = null;
let currentVolume = null;
let isPlaying = false;
let progressCallback = null;
let playbackStartTime = 0;
let totalDuration = 0;
let progressInterval = null;

async function playSong(seed, options = {}) {
  if (isPlaying) return;
  isPlaying = true;

  progressCallback = options.onProgress || null;

  if (typeof Tone === 'undefined') {
    console.error('Tone.js not loaded');
    isPlaying = false;
    return;
  }

  await Tone.start();

  let s = Number(seed) & 0x7FFFFFFF;
  const seedRand = () => {
    s = (s * 1103515245 + 12345) & 0x7FFFFFFF;
    return s / 0x7FFFFFFF;
  };

  const keys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const key = keys[Math.floor(seedRand() * keys.length)];
  const isMajor = seedRand() < 0.5;
  const scale = isMajor ? 'major' : 'minor';
  const tempo = 80 + Math.floor(seedRand() * 61); 
  const chordPatterns = [
    ['I', 'IV', 'V', 'vi'],
    ['I', 'V', 'vi', 'IV'],
    ['vi', 'IV', 'I', 'V'],
    ['I', 'vi', 'IV', 'V']
  ];
  const chordPattern = chordPatterns[Math.floor(seedRand() * chordPatterns.length)];

  const scaleNotes = getScaleNotes(key, scale);
  const chordNotes = getChordNotes(chordPattern, key, scale);

  currentSynth = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: {
      attack: 0.05,
      decay: 0.1,
      sustain: 0.3,
      release: 0.5
    }
  }).toDestination();

  currentChordSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'square' },
    envelope: {
      attack: 0.02,
      decay: 0.05,
      sustain: 0.2,
      release: 0.3
    }
  }).toDestination();

  currentReverb = new Tone.Reverb({ decay: 2 }).connect(Tone.Destination);
  currentVolume = new Tone.Volume(-6).connect(currentReverb);
  currentSynth.connect(currentVolume);
  currentChordSynth.connect(currentVolume);

  Tone.Transport.bpm.value = tempo;

  const barDuration = (60 / tempo) * 4; 
  const barsToPlay = 8;
  totalDuration = barDuration * barsToPlay;

  const now = Tone.now();

  let barIndex = 0;

  const scheduleLoop = () => {
    for (let bar = 0; bar < barsToPlay; bar++) {
      const barTime = now + bar * barDuration;

      const chordNotesForBar = chordNotes[bar % chordNotes.length];
      currentChordSynth.triggerAttackRelease(chordNotesForBar, barDuration - 0.1, barTime);

      for (let noteIdx = 0; noteIdx < 4; noteIdx++) {
        const noteTime = barTime + (noteIdx * barDuration / 4);
        const noteDuration = barDuration / 4 - 0.05;

        s = (s * 1103515245 + 12345) & 0x7FFFFFFF;
        const note = scaleNotes[Math.floor((s / 0x7FFFFFFF) * scaleNotes.length)];

        currentSynth.triggerAttackRelease(note, noteDuration, noteTime);
      }
    }
  };

  scheduleLoop();
  playbackStartTime = now;
  Tone.Transport.start(now);

  if (progressCallback) {
    clearInterval(progressInterval);
    progressInterval = setInterval(() => {
      const elapsed = Tone.now() - playbackStartTime;
      if (elapsed <= totalDuration) {
        progressCallback(elapsed, totalDuration);
      } else {
        clearInterval(progressInterval);
      }
    }, 100);
  }
}

function stopSong() {
  isPlaying = false;
  clearInterval(progressInterval);

  try {
    if (currentSynth) {
      currentSynth.triggerRelease();
      currentSynth.dispose();
      currentSynth = null;
    }
    if (currentChordSynth) {
      currentChordSynth.triggerRelease();
      currentChordSynth.dispose();
      currentChordSynth = null;
    }
    if (currentReverb) {
      currentReverb.dispose();
      currentReverb = null;
    }
    if (currentVolume) {
      currentVolume.dispose();
      currentVolume = null;
    }

    Tone.Transport.stop();
    Tone.Transport.cancel();
  } catch (error) {
    console.error('Error stopping song:', error);
  }
}

function getScaleNotes(key, scale) {
  const notes = {
    C: ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4'],
    D: ['D3', 'E3', 'F#3', 'G3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4'],
    E: ['E3', 'F#3', 'G#3', 'A3', 'B3', 'C#4', 'D#4', 'E4', 'F#4', 'G#4'],
    F: ['F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
    G: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4'],
    A: ['A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5'],
    B: ['B3', 'C#4', 'D#4', 'E4', 'F#4', 'G#4', 'A#4', 'B4', 'C#5', 'D#5']
  };
  return notes[key] || notes['C'];
}

function getChordNotes(chordPattern, key, scale) {
  const romanToInterval = {
    'I': 0, 'IV': 5, 'V': 7, 'vi': 9
  };

  const scaleNotes = getScaleNotes(key, scale);
  return chordPattern.map(roman => {
    const interval = romanToInterval[roman] || 0;
    return [
      scaleNotes[interval % scaleNotes.length],
      scaleNotes[(interval + 2) % scaleNotes.length],
      scaleNotes[(interval + 4) % scaleNotes.length]
    ];
  });
}
