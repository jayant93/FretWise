/* ============================================================
   Metronome — Web Audio API scheduled clicks
   ============================================================
   The naive `setInterval` approach drifts because JS timers are
   coarse and preempted by GC/rendering. The canonical solution is
   a lookahead scheduler:
     * A `setInterval` loop runs at ~25ms.
     * Each tick, it schedules any notes due within a 100ms window
       using audioContext.currentTime (sample-accurate).
     * Each note is a scheduled OscillatorNode with an exponential
       gain envelope → clean synthesized click.
   Result: metronome accuracy is bound by the audio device latency,
   not the JS event loop.
   ============================================================ */

class Metronome {
  constructor(el) {
    this.el = el;
    this.ctx = null;
    this.bpm = 80;
    this.beatsPerBar = 4;
    this.subdivision = 1;
    this.currentBeat = 0;
    this.isRunning = false;
    this.nextNoteTime = 0;
    this.lookahead = 25;         // ms — how often the scheduler runs
    this.scheduleAhead = 0.1;    // s  — window we schedule into
    this.timerID = null;

    this._wireUI();
  }

  _wireUI() {
    this.bpmInput   = this.el.querySelector('.bpm-input');
    this.bpmSlider  = this.el.querySelector('.bpm-slider');
    this.timeSig    = this.el.querySelector('.time-sig');
    this.subdivSel  = this.el.querySelector('.subdivision');
    this.startBtn   = this.el.querySelector('.metronome-start');
    this.beatDots   = [...this.el.querySelectorAll('.beat-dot')];

    const syncBpm = (v) => {
      this.bpm = Math.max(30, Math.min(300, Number(v) || 80));
      this.bpmInput.value = this.bpm;
      this.bpmSlider.value = this.bpm;
    };
    this.bpmInput.addEventListener('input', e => syncBpm(e.target.value));
    this.bpmSlider.addEventListener('input', e => syncBpm(e.target.value));
    this.timeSig.addEventListener('change', e => {
      this.beatsPerBar = Number(e.target.value);
      this._renderBeatDots();
    });
    this.subdivSel.addEventListener('change', e => {
      this.subdivision = Number(e.target.value);
    });
    this.startBtn.addEventListener('click', () => this.toggle());
  }

  _renderBeatDots() {
    const container = this.beatDots[0]?.parentElement;
    if (!container) return;
    container.innerHTML = '';
    this.beatDots = [];
    for (let i = 0; i < this.beatsPerBar; i++) {
      const dot = document.createElement('span');
      dot.className = 'beat-dot' + (i === 0 ? ' downbeat' : '');
      dot.dataset.beat = i + 1;
      container.appendChild(dot);
      this.beatDots.push(dot);
    }
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  _scheduleNote(beatIndex, subIndex, time) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    // Downbeat gets a higher pitch + more volume; subdivisions get lower/quieter.
    const isDown = beatIndex === 0 && subIndex === 0;
    const isMainBeat = subIndex === 0;
    const freq = isDown ? 1600 : (isMainBeat ? 1000 : 700);
    const peak = isDown ? 0.5   : (isMainBeat ? 0.35 : 0.15);

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(peak, time + 0.001);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    osc.connect(env).connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);

    if (isMainBeat) {
      // Schedule visual pulse.
      const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
      setTimeout(() => this._pulseBeat(beatIndex), delayMs);
    }
  }

  _pulseBeat(beatIndex) {
    if (!this.isRunning) return;
    this.beatDots.forEach(d => d.classList.remove('active'));
    const dot = this.beatDots[beatIndex];
    if (dot) {
      dot.classList.add('active');
      setTimeout(() => dot.classList.remove('active'), 100);
    }
  }

  _scheduler() {
    const secondsPerBeat = 60.0 / this.bpm;
    const secondsPerSub  = secondsPerBeat / this.subdivision;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAhead) {
      const beatIndex = this.currentBeat % this.beatsPerBar;
      const subIndex  = this._subCounter || 0;

      this._scheduleNote(beatIndex, subIndex, this.nextNoteTime);
      this.nextNoteTime += secondsPerSub;

      this._subCounter = (subIndex + 1) % this.subdivision;
      if (this._subCounter === 0) this.currentBeat++;
    }
  }

  start() {
    this._ensureContext();
    this.isRunning = true;
    this.currentBeat = 0;
    this._subCounter = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.timerID = setInterval(() => this._scheduler(), this.lookahead);
    this.startBtn.textContent = '■ Stop';
    this.startBtn.classList.add('running');
  }

  stop() {
    this.isRunning = false;
    if (this.timerID) clearInterval(this.timerID);
    this.timerID = null;
    this.startBtn.textContent = '▶ Start';
    this.startBtn.classList.remove('running');
    this.beatDots.forEach(d => d.classList.remove('active'));
  }

  toggle() { this.isRunning ? this.stop() : this.start(); }
}

window.Metronome = Metronome;
