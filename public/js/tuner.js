/* ============================================================
   Tuner — autocorrelation pitch detection over mic input
   ============================================================
   Algorithm: shift-and-multiply autocorrelation with parabolic
   peak interpolation for sub-sample accuracy.
     1. Grab a 2048-sample buffer from the analyser node.
     2. Compute RMS to gate silence (below threshold → no reading).
     3. Trim leading/trailing samples below 0.2 to isolate the note.
     4. Autocorrelate: for each candidate lag τ, compute
          C(τ) = Σ |x[i] - x[i+τ]|
        The τ minimising C is the period. This is faster than
        full FFT and works well for the guitar's fundamental
        frequency range (~80–1200 Hz).
     5. Parabolic interpolation around the minimum refines τ to
        sub-sample precision → sub-cent tuning accuracy.
     6. Frequency = sampleRate / τ.
     7. Convert to nearest note (12-TET) + cents offset.
   ============================================================ */

const A4 = 440;
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNote(freq) {
  const midi = 12 * (Math.log2(freq / A4)) + 69;
  const midiRound = Math.round(midi);
  const cents = Math.round((midi - midiRound) * 100);
  const noteName = NOTE_NAMES[midiRound % 12];
  const octave = Math.floor(midiRound / 12) - 1;
  return { name: noteName, octave, cents, midi: midiRound };
}

function noteToFreq(name, octave) {
  const idx = NOTE_NAMES.indexOf(name);
  const midi = idx + (octave + 1) * 12;
  return A4 * Math.pow(2, (midi - 69) / 12);
}

function autoCorrelate(buf, sampleRate) {
  const SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) return -1;   // silence — not enough signal

  // Trim to the loud portion.
  let r1 = 0, r2 = SIZE - 1, threshold = 0.2;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buf[i]) < threshold) { r1 = i; break; }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buf[SIZE - i]) < threshold) { r2 = SIZE - i; break; }
  }
  const trimmed = buf.slice(r1, r2);
  const size = trimmed.length;

  // Autocorrelation via difference-sum.
  const c = new Array(size).fill(0);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size - i; j++) {
      c[i] += trimmed[j] * trimmed[j + i];
    }
  }

  // Skip lag 0 — find the first peak after the zero-lag.
  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++;

  // Find max in remaining range.
  let maxVal = -1, maxPos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxVal) { maxVal = c[i]; maxPos = i; }
  }
  if (maxPos <= 0) return -1;

  // Parabolic interpolation for sub-sample accuracy.
  const y1 = c[maxPos - 1] || 0;
  const y2 = c[maxPos];
  const y3 = c[maxPos + 1] || 0;
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;
  const T = maxPos + shift;

  return sampleRate / T;
}

class Tuner {
  constructor(el) {
    this.el = el;
    this.ctx = null;
    this.analyser = null;
    this.buffer = null;
    this.stream = null;
    this.rafId = null;
    this.isRunning = false;
    this.targetNote = null;

    this._wireUI();
  }

  _wireUI() {
    this.noteName = this.el.querySelector('.tuner-note-name');
    this.octaveEl = this.el.querySelector('.tuner-octave');
    this.freqEl   = this.el.querySelector('.tuner-freq');
    this.needle   = this.el.querySelector('.tuner-meter-needle');
    this.centsEl  = this.el.querySelector('.tuner-cents');
    this.startBtn = this.el.querySelector('.tuner-start');
    this.status   = this.el.querySelector('.tuner-status');
    this.stringBtns = [...this.el.querySelectorAll('.tuner-string')];

    this.startBtn.addEventListener('click', () => this.toggle());
    this.stringBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.stringBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.targetNote = btn.dataset.note;   // "E2" etc.
      });
    });
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false }
      });
    } catch (err) {
      this.status.textContent = 'Microphone denied or unavailable';
      return;
    }

    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    const source = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.buffer = new Float32Array(this.analyser.fftSize);
    source.connect(this.analyser);

    this.isRunning = true;
    this.startBtn.textContent = '■ Stop listening';
    this.status.textContent = 'Play a note';
    this._loop();
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.ctx) this.ctx.close();
    this.ctx = null;
    this.stream = null;
    this.startBtn.textContent = '🎤 Start listening';
    this.status.textContent = '';
    this.noteName.textContent = '—';
    this.octaveEl.textContent = '';
    this.freqEl.textContent = '— Hz';
    this.centsEl.textContent = '— cents';
    this.needle.style.transform = 'translateX(0)';
  }

  toggle() { this.isRunning ? this.stop() : this.start(); }

  _loop() {
    if (!this.isRunning) return;
    this.analyser.getFloatTimeDomainData(this.buffer);
    const freq = autoCorrelate(this.buffer, this.ctx.sampleRate);

    if (freq !== -1 && freq > 50 && freq < 2000) {
      const { name, octave, cents } = freqToNote(freq);
      this.noteName.textContent = name;
      this.octaveEl.textContent = octave;
      this.freqEl.textContent = `${freq.toFixed(1)} Hz`;

      // If a target is selected, show cents relative to it.
      let displayCents = cents;
      if (this.targetNote) {
        const m = this.targetNote.match(/([A-G]#?)(\d+)/);
        if (m) {
          const targetFreq = noteToFreq(m[1], Number(m[2]));
          displayCents = Math.round(1200 * Math.log2(freq / targetFreq));
        }
      }

      // Needle: -50 cents → -100px, +50 cents → +100px, clamped ±120px.
      const px = Math.max(-120, Math.min(120, displayCents * 2));
      this.needle.style.transform = `translateX(${px}px)`;

      const inTune = Math.abs(displayCents) < 5;
      const centsText = `${displayCents > 0 ? '+' : ''}${displayCents} cents`;
      this.centsEl.textContent = inTune ? '✓ in tune' : centsText;
      this.centsEl.style.color = inTune ? 'var(--good)'
                                : Math.abs(displayCents) < 20 ? 'var(--accent-2)'
                                : 'var(--danger)';
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }
}

window.Tuner = Tuner;
