/* ============================================================
   Backing tracks — synthesized in-browser via Web Audio
   ============================================================
   No audio files. Each progression is a list of {chord, bars}
   entries. Each chord is expanded into:
     * A bass note (root, then 5th) on beats 1 and 3.
     * A block chord voicing on beat 1 with soft attack.
   Synthesis uses simple oscillator+lowpass+gain envelopes so
   the tone is warm and unobtrusive — meant as a practice bed,
   not a mix.
   Progressions loop until the user stops.
   ============================================================ */

const NOTE_TO_MIDI = {
  'C': 60, 'C#': 61, 'D': 62, 'D#': 63, 'E': 64, 'F': 65,
  'F#': 66, 'G': 67, 'G#': 68, 'A': 69, 'A#': 70, 'B': 71,
};
const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Chord intervals (semitones from root)
const CHORD_INTERVALS = {
  '':    [0, 4, 7],          // major
  'M':   [0, 4, 7],
  'm':   [0, 3, 7],          // minor
  '7':   [0, 4, 7, 10],       // dominant 7
  'm7':  [0, 3, 7, 10],       // minor 7
  'M7':  [0, 4, 7, 11],       // major 7
  'sus4': [0, 5, 7],
};

// Progressions: [{root, quality, bars}]
const PROGRESSIONS = {
  '12-bar-blues-a': [
    { root: 'A', quality: '7', bars: 4 },
    { root: 'D', quality: '7', bars: 2 },
    { root: 'A', quality: '7', bars: 2 },
    { root: 'E', quality: '7', bars: 1 },
    { root: 'D', quality: '7', bars: 1 },
    { root: 'A', quality: '7', bars: 1 },
    { root: 'E', quality: '7', bars: 1 },
  ],
  '1-5-6-4-g': [
    { root: 'G', quality: '',  bars: 1 },
    { root: 'D', quality: '',  bars: 1 },
    { root: 'E', quality: 'm', bars: 1 },
    { root: 'C', quality: '',  bars: 1 },
  ],
  'am-dm-g-c': [
    { root: 'A', quality: 'm7', bars: 1 },
    { root: 'D', quality: 'm7', bars: 1 },
    { root: 'G', quality: '7',  bars: 1 },
    { root: 'C', quality: 'M7', bars: 1 },
  ],
  'e-minor-vamp': [
    { root: 'E', quality: 'm', bars: 4 },
  ],
};

class BackingPlayer {
  constructor(el) {
    this.el = el;
    this.ctx = null;
    this.tempo = 100;
    this.currentProg = null;
    this.currentEl = null;
    this.isPlaying = false;
    this.timerID = null;
    this.nextNoteTime = 0;
    this.bar = 0;
    this.beat = 0;
    this.stopSources = [];   // sources to stop cleanly
    this._wireUI();
  }

  _wireUI() {
    this.tempoSlider = this.el.querySelector('.backing-tempo');
    this.tempoOut    = this.el.querySelector('.backing-tempo-out');
    this.stopBtn     = this.el.querySelector('.backing-stop');
    this.tempoSlider.addEventListener('input', (e) => {
      this.tempo = Number(e.target.value);
      this.tempoOut.textContent = this.tempo;
    });
    this.stopBtn.addEventListener('click', () => this.stop());

    this.el.querySelectorAll('.backing-item').forEach(item => {
      const btn = item.querySelector('.backing-play');
      btn.addEventListener('click', () => {
        const prog = item.dataset.progression;
        if (this.currentEl === item && this.isPlaying) {
          this.stop();
        } else {
          this.play(prog, item);
        }
      });
    });
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  _playNote(midi, startTime, duration, opts = {}) {
    const { type = 'triangle', gain = 0.12, filter = 1200 } = opts;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const lp  = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(midiToFreq(midi), startTime);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(filter, startTime);
    lp.Q.setValueAtTime(0.7, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(gain, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(lp).connect(env).connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
    this.stopSources.push(osc);
  }

  _playChord(rootMidi, quality, startTime, duration) {
    const intervals = CHORD_INTERVALS[quality] || CHORD_INTERVALS[''];
    // Voice the chord around middle C — subtract octaves to keep it musical.
    for (const iv of intervals) {
      this._playNote(rootMidi + iv, startTime, duration, {
        type: 'triangle', gain: 0.06, filter: 1400,
      });
    }
  }

  _playBass(rootMidi, quality, startTime, beatDur) {
    // Bass root on beat 1, 5th on beat 3 (typical bass pattern).
    const bassRoot = rootMidi - 24;   // two octaves down
    const bassFifth = bassRoot + 7;
    this._playNote(bassRoot, startTime, beatDur * 1.8, {
      type: 'sawtooth', gain: 0.16, filter: 400,
    });
    this._playNote(bassFifth, startTime + beatDur * 2, beatDur * 1.8, {
      type: 'sawtooth', gain: 0.14, filter: 400,
    });
  }

  _flattenProgression(prog) {
    // Expand into an array of {root, quality} — one entry per bar.
    const bars = [];
    for (const chord of prog) {
      for (let i = 0; i < chord.bars; i++) bars.push(chord);
    }
    return bars;
  }

  _scheduler() {
    const secondsPerBeat = 60.0 / this.tempo;
    const secondsPerBar = secondsPerBeat * 4;
    const lookahead = 0.15;   // seconds to schedule ahead

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const idx = this.bar % this.progBars.length;
      const chord = this.progBars[idx];
      const rootMidi = NOTE_TO_MIDI[chord.root];

      // On beat 0 of each bar, schedule chord + bass.
      this._playChord(rootMidi, chord.quality, this.nextNoteTime, secondsPerBar * 0.95);
      this._playBass(rootMidi, chord.quality, this.nextNoteTime, secondsPerBeat);

      this.nextNoteTime += secondsPerBar;
      this.bar++;
    }
  }

  play(progName, itemEl) {
    if (this.isPlaying) this.stop();
    this._ensureContext();
    const prog = PROGRESSIONS[progName];
    if (!prog) return;

    this.progBars = this._flattenProgression(prog);
    this.currentProg = progName;
    this.currentEl = itemEl;
    this.bar = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this.isPlaying = true;

    itemEl.classList.add('playing');
    itemEl.querySelector('.backing-play').textContent = 'Stop';

    this.timerID = setInterval(() => this._scheduler(), 30);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerID) clearInterval(this.timerID);
    this.timerID = null;
    if (this.currentEl) {
      this.currentEl.classList.remove('playing');
      this.currentEl.querySelector('.backing-play').textContent = 'Play';
    }
    // Silence anything already scheduled.
    for (const src of this.stopSources) {
      try { src.stop(); } catch {}
    }
    this.stopSources = [];
    this.currentEl = null;
    this.currentProg = null;
  }
}

window.BackingPlayer = BackingPlayer;
