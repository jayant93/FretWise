/* ============================================================
   Fretboard — SVG scale/chord diagram renderer
   ============================================================
   Standard tuning: strings low-to-high are E2 A2 D3 G3 B3 E4.
   Displayed high-to-low (high E on top row) so it reads like tab.
   Frets 0..15 rendered horizontally.
   Notes = MIDI numbers; scale patterns are lists of semitone offsets
   from the root. Highlighted differently for root (R) vs others.
   ============================================================ */

const STRING_MIDI = [64, 59, 55, 50, 45, 40];  // high E → low E (top → bottom)
const STRING_LABELS = ['E', 'B', 'G', 'D', 'A', 'E'];
const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const INTERVAL_LABELS = {
  0: 'R', 1: '♭2', 2: '2', 3: '♭3', 4: '3', 5: '4',
  6: '♭5', 7: '5', 8: '♭6', 9: '6', 10: '♭7', 11: '7',
};

const PATTERNS = {
  'minor-pentatonic':  [0, 3, 5, 7, 10],
  'major-pentatonic':  [0, 2, 4, 7, 9],
  'major-scale':       [0, 2, 4, 5, 7, 9, 11],
  'minor-scale':       [0, 2, 3, 5, 7, 8, 10],
  'blues':             [0, 3, 5, 6, 7, 10],
  'dorian':            [0, 2, 3, 5, 7, 9, 10],
  'mixolydian':        [0, 2, 4, 5, 7, 9, 10],
  'chord-major':       [0, 4, 7],
  'chord-minor':       [0, 3, 7],
  'chord-dom7':        [0, 4, 7, 10],
};

function rootIndex(name) {
  return NOTE_NAMES_SHARP.indexOf(name.replace('b', '#'));  // rough enharmonic normalize
}

class Fretboard {
  constructor(el) {
    this.el = el;
    this.svg = el.querySelector('.fretboard-svg');
    this.rootSel    = el.querySelector('.fb-root');
    this.patternSel = el.querySelector('.fb-pattern');
    this.labelSel   = el.querySelector('.fb-labels');
    this.frets = 15;

    [this.rootSel, this.patternSel, this.labelSel].forEach(s =>
      s.addEventListener('change', () => this.render()));
    this.render();
  }

  render() {
    const root = this.rootSel.value;
    const pattern = this.patternSel.value;
    const labelMode = this.labelSel.value;
    const intervals = PATTERNS[pattern] || PATTERNS['minor-pentatonic'];
    const rootMidi = rootIndex(root);
    const scaleSet = new Set(intervals);

    const W = 900, H = 220;
    const padL = 40, padR = 20, padT = 20, padB = 30;
    const boardW = W - padL - padR;
    const boardH = H - padT - padB;
    const fretW = boardW / this.frets;
    const stringGap = boardH / (STRING_MIDI.length - 1);

    const parts = [];

    // Nut (thick line at fret 0)
    parts.push(`<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + boardH}"
                stroke="#e8e6df" stroke-width="4"/>`);

    // Frets
    for (let f = 1; f <= this.frets; f++) {
      const x = padL + f * fretW;
      parts.push(`<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + boardH}"
                  stroke="#3a3a45" stroke-width="1.2"/>`);
    }

    // Strings
    for (let s = 0; s < STRING_MIDI.length; s++) {
      const y = padT + s * stringGap;
      const width = 1 + (s * 0.15);  // thicker toward bass side (bottom)
      parts.push(`<line x1="${padL}" y1="${y}" x2="${padL + boardW}" y2="${y}"
                  stroke="#a3a29b" stroke-width="${width}"/>`);
      // String label at left
      parts.push(`<text x="${padL - 14}" y="${y + 4}" fill="#6f6f68"
                  font-family="JetBrains Mono, monospace" font-size="11"
                  text-anchor="middle">${STRING_LABELS[s]}</text>`);
    }

    // Fret markers (dots at 3, 5, 7, 9, 12, 15)
    const markerFrets = [3, 5, 7, 9, 15];
    const doubleMarkerFrets = [12];
    for (const f of markerFrets) {
      if (f > this.frets) continue;
      const cx = padL + (f - 0.5) * fretW;
      const cy = padT + boardH / 2;
      parts.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="#2a2a33"/>`);
    }
    for (const f of doubleMarkerFrets) {
      if (f > this.frets) continue;
      const cx = padL + (f - 0.5) * fretW;
      parts.push(`<circle cx="${cx}" cy="${padT + stringGap * 1.5}" r="4" fill="#2a2a33"/>`);
      parts.push(`<circle cx="${cx}" cy="${padT + stringGap * 3.5}" r="4" fill="#2a2a33"/>`);
    }

    // Fret numbers
    for (let f = 1; f <= this.frets; f++) {
      const x = padL + (f - 0.5) * fretW;
      parts.push(`<text x="${x}" y="${H - 10}" fill="#6f6f68"
                  font-family="JetBrains Mono, monospace" font-size="10"
                  text-anchor="middle">${f}</text>`);
    }

    // Note dots
    for (let s = 0; s < STRING_MIDI.length; s++) {
      const openMidi = STRING_MIDI[s];
      for (let f = 0; f <= this.frets; f++) {
        const noteMidi = openMidi + f;
        const interval = ((noteMidi - rootMidi) % 12 + 12) % 12;
        if (!scaleSet.has(interval)) continue;

        const y = padT + s * stringGap;
        const x = f === 0 ? padL - 20 : padL + (f - 0.5) * fretW;
        const isRoot = interval === 0;
        const fill = isRoot ? '#d97757' : '#378add';
        const label = labelMode === 'intervals'
          ? INTERVAL_LABELS[interval]
          : NOTE_NAMES_SHARP[noteMidi % 12];

        parts.push(`<circle cx="${x}" cy="${y}" r="11" fill="${fill}"
                    stroke="#0b0b0d" stroke-width="1.5"/>`);
        parts.push(`<text x="${x}" y="${y + 4}" fill="#fff"
                    font-family="JetBrains Mono, monospace" font-size="10"
                    font-weight="500" text-anchor="middle">${label}</text>`);
      }
    }

    this.svg.innerHTML = parts.join('');
  }
}

window.Fretboard = Fretboard;
