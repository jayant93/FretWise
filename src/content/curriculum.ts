export interface WeekTechnique {
  name: string;
  drills: string[];
  bpm_start: number;
  bpm_target: number;
}

export interface WeekTheory {
  topic: string;
  notes: string;
}

export interface WeekApplication {
  song_or_lick: string;
  key: string;
}

export interface WeekDefinition {
  n: number;
  month: number;
  phase: string;
  title: string;
  theme: string;
  description: string;
  goals: string[];
  technique: WeekTechnique;
  theory: WeekTheory;
  application: WeekApplication;
}

export interface DayRole {
  dow: number;
  role: string;
  focus: string;
  duration: number;
}

export interface LessonRow {
  week_number: number;
  day_of_week: number;
  day_number: number;
  title: string;
  focus: string;
  duration_minutes: number;
  warmup_json: string;
  technique_json: string;
  theory_json: string;
  application_json: string;
}

export interface TechniqueRow {
  slug: string;
  name: string;
  category: string;
  description: string;
}

export const WEEKS: WeekDefinition[] = [
  // ============ MONTH 1: FOUNDATION ============
  {
    n: 1, month: 1, phase: 'foundation',
    title: 'Fretting hand mechanics',
    theme: 'chromatic-1234',
    description: 'Isolate the fretting hand. Build finger independence with 1-2-3-4 chromatic patterns across all six strings. Correct posture: fingertips just behind the fret, thumb centered on the neck.',
    goals: [
      'Play 1-2-3-4 across all strings cleanly at 60 BPM',
      'Sit / stand with the guitar without tension',
      'Identify all 6 open string notes (EADGBE) by ear',
    ],
    technique: { name: 'Chromatic 1-2-3-4', drills: ['Ascend 6-1', 'Descend 1-6', 'String skipping', 'Reverse fingering (4-3-2-1)'], bpm_start: 50, bpm_target: 80 },
    theory: { topic: 'The chromatic scale & fretboard geometry', notes: 'Each fret is a semitone. 12 semitones = octave. Frequency ratio between adjacent frets is 2^(1/12) ≈ 1.0595. This equal-temperament tuning is why patterns repeat identically at every position.' },
    application: { song_or_lick: 'Play "Smoke on the Water" main riff (single string, low E)', key: 'E' },
  },
  {
    n: 2, month: 1, phase: 'foundation',
    title: 'Picking hand & alternate picking',
    theme: 'alternate-picking',
    description: 'Introduce the pick. Strict down-up-down-up on every chromatic drill. Minimize pick excursion — the pick should barely clear the strings.',
    goals: [
      'Alternate pick 1-2-3-4 chromatics at 70 BPM',
      'Consistent pick angle (10-15° tilt)',
      'Ear-recognize a semitone vs. whole tone',
    ],
    technique: { name: 'Alternate picking chromatics', drills: ['Down-up on single string', 'Down-up across strings', 'Palm-rested picking', 'Rest-stroke vs. free-stroke feel'], bpm_start: 55, bpm_target: 90 },
    theory: { topic: 'Intervals: semitone, whole tone, and how the fretboard encodes them', notes: 'The interval between two notes is the count of semitones. Same shape anywhere on the fretboard = same interval. Learn to see intervals, not note names.' },
    application: { song_or_lick: '"Seven Nation Army" main riff (single string)', key: 'E minor' },
  },
  {
    n: 3, month: 1, phase: 'foundation',
    title: 'First open chords: Em, Am, D',
    theme: 'first-chords',
    description: 'Three chords that require minimal finger stretch and cover most beginner songs. Focus: clean fretting, no muted strings, no buzzing.',
    goals: [
      'Fret Em, Am, D cleanly with zero muted strings',
      'Transition between any two of these in under 2 seconds',
      'Understand chord = specific set of intervals (root, 3rd, 5th)',
    ],
    technique: { name: 'Open chord fretting', drills: ['Em → Am cycle', 'Am → D cycle', 'Em → D cycle', '4-strum then switch'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'The major and minor triad — 1, ♭3, 5 vs. 1, 3, 5', notes: 'A triad is 3 notes stacked in thirds. Major = root + M3 + P5. Minor = root + m3 + P5. The difference is one semitone in the middle note — that\'s literally what "minor" means sonically.' },
    application: { song_or_lick: '"Zombie" by The Cranberries — Em, C, G, D verse pattern (substitute Am for now)', key: 'Em' },
  },
  {
    n: 4, month: 1, phase: 'foundation',
    title: 'C, G, and the F obstacle',
    theme: 'full-open-chords',
    description: 'Add C and G to complete the open-chord vocabulary. Introduce the "mini F" (first two strings). Full barre F comes in Month 3.',
    goals: [
      'Play all seven open chords: E, A, D, G, C, Em, Am, Dm',
      'Play a 4-chord song at 80 BPM without stopping',
      'Recognize I-V-vi-IV progression by sound',
    ],
    technique: { name: 'Open chord transitions', drills: ['G → C → D cycle', 'C → Am → F(mini) → G', 'Pivot finger transitions', '1-strum switches'], bpm_start: 70, bpm_target: 110 },
    theory: { topic: 'The I-IV-V and I-V-vi-IV in the key of G', notes: 'Roman numerals label chords by their scale-degree function, not their name. In G major: I=G, IV=C, V=D, vi=Em. This is why "the same 4 chords" powers thousands of songs — you\'re hearing the function, not the notes.' },
    application: { song_or_lick: '"Let It Be" verse — G, D, Em, C', key: 'G' },
  },

  // ============ MONTH 2: RHYTHM ============
  {
    n: 5, month: 2, phase: 'rhythm',
    title: 'Strumming patterns & subdivisions',
    theme: 'strumming',
    description: 'Rhythm is where beginners plateau. Break strumming into a physical loop: down-up-down-up 8th notes with wrist motion, then mute strings you don\'t want.',
    goals: [
      'Down-up 8ths at 100 BPM continuously for 2 minutes',
      'Play the "old faithful" pattern: D-DU-UDU',
      'Feel beats 2 and 4 (backbeat) without a metronome',
    ],
    technique: { name: 'Strumming patterns', drills: ['Continuous 8ths', 'Skip strums on 3', 'D-DU-UDU pattern', 'Muted percussive strums'], bpm_start: 70, bpm_target: 110 },
    theory: { topic: 'Time signatures, beats, and subdivisions', notes: '4/4 means 4 quarter-note beats per bar. 8th notes = 2 per beat ("1-and-2-and"). 16th notes = 4 per beat ("1-e-and-a"). Your strumming hand keeps the subdivision constant even when you\'re not hitting strings — that\'s the key insight.' },
    application: { song_or_lick: '"Wonderwall" — Em7, G, D, A7sus4 with D-DU-UDU', key: 'G' },
  },
  {
    n: 6, month: 2, phase: 'rhythm',
    title: 'Minor pentatonic — position 1',
    theme: 'pentatonic-p1',
    description: 'Your primary lead-playing vocabulary. Pentatonic omits the two notes (4th and 7th of major scale, or ♭2 and ♭6 relative to minor) that create tension against a I chord — that\'s why it fits everywhere.',
    goals: [
      'Play A minor pentatonic position 1 up and down at 80 BPM',
      'Know the root note on both E strings (5th fret A)',
      'Sing / hum the shape',
    ],
    technique: { name: 'A minor pentatonic pos.1', drills: ['Ascend picked', 'Descend picked', 'Ascend-descend loop', 'Root-emphasis pattern'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'Why pentatonic works everywhere', notes: 'Minor pentatonic = 1, ♭3, 4, 5, ♭7. The 4 and ♭7 create bluesy tension. The ♭3 gives it minor character. Missing 2 and ♭6 removes the "avoid notes" that clash. This is why it sounds "safe" over almost any chord in the same key.' },
    application: { song_or_lick: 'Improvise 8 bars over a slow Am vamp using only pos.1', key: 'A minor' },
  },
  {
    n: 7, month: 2, phase: 'rhythm',
    title: 'The blues shuffle',
    theme: 'blues-shuffle',
    description: '12-bar blues in E. Master the shuffle rhythm on 5th-6th interval powered by index + ring fingers — the sonic backbone of blues/rock.',
    goals: [
      'Play a 12-bar blues in E at 90 BPM shuffled',
      'Understand I-IV-V in a blues context',
      'Feel triplet subdivision vs. straight 8ths',
    ],
    technique: { name: 'Shuffle rhythm', drills: ['5-6 shuffle on E string', 'I-IV-V change practice', 'Turnaround lick', 'Straight vs. shuffle A/B'], bpm_start: 70, bpm_target: 110 },
    theory: { topic: '12-bar blues form and I-IV-V', notes: '12-bar blues: 4 bars I / 2 bars IV / 2 bars I / 1 bar V / 1 bar IV / 1 bar I / 1 bar V (turnaround). Chords are typically dominant 7ths (1, 3, 5, ♭7). The ♭7 in the tonic is the "blues" sound — it\'s why blues doesn\'t resolve like classical music.' },
    application: { song_or_lick: '"Sweet Home Chicago" shuffle pattern', key: 'E' },
  },
  {
    n: 8, month: 2, phase: 'rhythm',
    title: 'Power chords & palm muting',
    theme: 'power-chords',
    description: 'Power chord = root + 5th (no 3rd). Ambiguous major/minor quality → works with distortion. Palm muting: heel of picking hand rests near bridge to dampen sustain.',
    goals: [
      'Play power chords on E and A strings across the neck',
      'Palm mute at 120 BPM in straight 8ths',
      'Transition between power chord shapes without lifting completely',
    ],
    technique: { name: 'Power chords + PM', drills: ['E-shape power chords 1-12', 'A-shape power chords 1-12', 'PM chugs on E', 'PM open + accent'], bpm_start: 90, bpm_target: 140 },
    theory: { topic: 'Why power chords have no third — and why that matters', notes: 'The 3rd defines major/minor. Without it, the chord is quality-ambiguous. Under distortion, harmonic intermodulation between root and 3rd creates dissonance — so heavy music strips the 3rd out. Pure root+5th is a spectrally clean interval (ratio 3:2).' },
    application: { song_or_lick: '"Smells Like Teen Spirit" chorus riff', key: 'F' },
  },

  // ============ MONTH 3: BARRE + BLUES ============
  {
    n: 9, month: 3, phase: 'rhythm',
    title: 'The F barre chord',
    theme: 'barre-f',
    description: 'The moveable E-shape barre. Index finger barres all six strings; the other three fingers form an E shape one fret up. Hardest single skill in early guitar — expect 2-3 weeks of adaptation.',
    goals: [
      'Fret F cleanly with all six strings ringing',
      'Slide the barre to G, A, B without losing shape',
      'Understand ANY letter chord as "E shape rooted on 6th string"',
    ],
    technique: { name: 'E-shape barre', drills: ['F chord hold 30 sec', 'F → G slide', 'Barre release + re-apply', 'Barre 1 → 3 → 5 → 7'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'Moveable chord shapes as templates', notes: 'The E chord shape is a specific set of intervals from its root (6th string). Move the entire shape up 1 fret and every interval moves up 1 semitone — the shape now names a different chord. Barre chords are just the open chord "translated" up the neck.' },
    application: { song_or_lick: '"Hey Joe" chord progression — barre practice', key: 'E' },
  },
  {
    n: 10, month: 3, phase: 'rhythm',
    title: 'A-shape barre chords',
    theme: 'barre-a',
    description: 'The second moveable barre shape, rooted on 5th string. Together with E-shape, you can play any major or minor chord in any key.',
    goals: [
      'Play B, C, D as A-shape barres',
      'Choose which shape based on nearest position (economy of motion)',
      'Play a full song using only barre chords',
    ],
    technique: { name: 'A-shape barre', drills: ['B major hold 30s', 'A-shape 1-12', 'E-shape ↔ A-shape switches', 'Minor A-shape barres'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'The CAGED system introduction', notes: 'C, A, G, E, D shapes tile the entire fretboard. Each open chord shape can be moved up the neck as a barre. Together they cover every position of every chord. This is the closest thing guitar has to a "map."' },
    application: { song_or_lick: '"Roxanne" — E-shape and A-shape barre workout', key: 'G' },
  },
  {
    n: 11, month: 3, phase: 'rhythm',
    title: '12-bar blues in A with barre chords',
    theme: 'blues-barre',
    description: 'Apply barre chords to a 12-bar blues form. Chord charts start feeling like coordinates rather than shapes to memorize.',
    goals: [
      'Play 12-bar blues in A at 100 BPM with dominant 7 barres',
      'Add a walking bass line intro',
      'Feel the resolution of V → I',
    ],
    technique: { name: '12-bar blues in A', drills: ['A7 → D7 → E7 barre chord form', 'Quick-change I-IV-I', 'Turnaround with descending line', 'Shuffle 8ths through the form'], bpm_start: 80, bpm_target: 120 },
    theory: { topic: 'Dominant 7 chords and their function', notes: 'Dom7 = 1, 3, 5, ♭7. The tritone between the 3rd and ♭7 is unstable and "wants" to resolve — this is the engine of Western harmony. V7 → I is the strongest resolution in tonal music.' },
    application: { song_or_lick: 'Blues in A — 12 bars with I7, IV7, V7', key: 'A' },
  },
  {
    n: 12, month: 3, phase: 'rhythm',
    title: 'Pentatonic positions 2 & 3',
    theme: 'pentatonic-p23',
    description: 'The pentatonic scale exists in 5 positions across the fretboard. Learning them connects the neck horizontally.',
    goals: [
      'Play A minor pentatonic positions 1, 2, 3 without hesitation',
      'Slide between positions using shared notes',
      'Improvise using two positions in one solo',
    ],
    technique: { name: 'Pentatonic pos.2 & 3', drills: ['Ascend pos.2', 'Descend pos.3', 'Position shift on high E', 'Root-note identification per position'], bpm_start: 80, bpm_target: 120 },
    theory: { topic: 'The 5 pentatonic positions as one connected scale', notes: 'The 5 positions are not 5 different scales — they\'re 5 windows into the same scale. Each shares 2-3 notes with the adjacent position. Master this and you\'ll never be "stuck in a box" again.' },
    application: { song_or_lick: 'Improvise a solo over blues in A using pos.1-2-3', key: 'A minor' },
  },

  // ============ MONTH 4: LEAD TECHNIQUES ============
  {
    n: 13, month: 4, phase: 'lead',
    title: 'String bending',
    theme: 'bending',
    description: 'Bending is guitar\'s vocal expression. Requires strength + pitch calibration. The target note should be identical to the fretted equivalent.',
    goals: [
      'Bend a whole step (2 frets up in pitch) in tune',
      'Bend on strings 1, 2, 3 (thinner = easier)',
      'Hold a bend steady for 2 seconds without warble',
    ],
    technique: { name: 'Bending calibration', drills: ['Half-step bends B string', 'Whole-step bends G string', 'Bend + release', 'Pre-bends (bend before pick)'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'How bending changes pitch (string tension physics)', notes: 'Pitch is determined by tension, length, and mass. Bending increases tension → increases pitch. A whole-step bend requires ~20% tension increase. This is why heavier strings need more finger strength.' },
    application: { song_or_lick: '"Sunshine of Your Love" main riff — bend + pentatonic', key: 'D' },
  },
  {
    n: 14, month: 4, phase: 'lead',
    title: 'Vibrato — the signature of good playing',
    theme: 'vibrato',
    description: 'Vibrato = controlled, rhythmic pitch modulation. Two techniques: wrist vibrato (rock/blues) and finger vibrato (classical). Width and speed are independent parameters.',
    goals: [
      'Wrist vibrato that stays in tune (returns to target pitch)',
      'Control vibrato speed with a metronome',
      'Vary vibrato width for emotional effect',
    ],
    technique: { name: 'Wrist vibrato', drills: ['Slow-wide vibrato', 'Fast-narrow vibrato', 'Vibrato on bent notes', 'Vibrato with metronome sync'], bpm_start: 60, bpm_target: 120 },
    theory: { topic: 'Frequency modulation as emotional expression', notes: 'Vibrato adds tiny frequency oscillations (~5-7 Hz for singers, similar for guitar). The brain reads this as "expressive" because it mimics vocal cord modulation. Same reason vocal singers use it.' },
    application: { song_or_lick: 'BB King "Every Day I Have the Blues" — pentatonic + vibrato', key: 'C' },
  },
  {
    n: 15, month: 4, phase: 'lead',
    title: 'Hammer-ons and pull-offs (legato)',
    theme: 'legato',
    description: 'Sound notes without picking. Hammer-on: strike the string with a fretting finger. Pull-off: flick the finger sideways off the string. Foundation of fluid lead playing.',
    goals: [
      'Consistent volume between picked and hammered notes',
      'Chain 4-note legato patterns cleanly',
      'Trill (rapid hammer/pull) for 5 seconds',
    ],
    technique: { name: 'Hammer-ons & pull-offs', drills: ['1-2 hammer on all strings', 'Trills (h-p-h-p)', 'Ascending 4-note legato groups', 'Pentatonic with 1 pick per string'], bpm_start: 70, bpm_target: 120 },
    theory: { topic: 'Articulation as musical grammar', notes: 'Every note has an attack, sustain, and release. Legato joins notes smoothly (like slurring in singing). Picked notes are stronger attacks (like consonants). Mixing them gives phrasing rhythm and shape.' },
    application: { song_or_lick: '"Nothing Else Matters" intro — legato picking', key: 'E minor' },
  },
  {
    n: 16, month: 4, phase: 'lead',
    title: 'Slides and connecting positions',
    theme: 'slides',
    description: 'Sliding = smooth pitch change without re-picking. Practical use: shifting between pentatonic positions during a solo without a break.',
    goals: [
      'Slide up and down 2, 3, 5, and 7 frets accurately',
      'Slide from pos.1 → pos.2 pentatonic mid-phrase',
      'Grace-note slides (quick approach note)',
    ],
    technique: { name: 'Slides', drills: ['5-fret slide up', '7-fret slide down', 'Slide + immediate bend', 'Position-connecting slides'], bpm_start: 70, bpm_target: 120 },
    theory: { topic: 'Continuous pitch (glissando) vs. discrete pitch', notes: 'Fretless instruments (voice, violin) glide continuously. Fretted instruments jump discretely. Slides let guitar mimic the vocal glide, adding expression. Blues players lean on this heavily.' },
    application: { song_or_lick: 'Improvise 8 bars using slides between pentatonic positions', key: 'A minor' },
  },

  // ============ MONTH 5: THEORY DEEP DIVE ============
  {
    n: 17, month: 5, phase: 'theory',
    title: 'CAGED system — full fretboard mapping',
    theme: 'caged',
    description: 'The 5 open chord shapes (C, A, G, E, D) tile the entire neck for any major chord. Learn the sequence and you know where every note of every chord lives.',
    goals: [
      'Play a G major chord in all 5 CAGED positions',
      'Identify the root within each shape',
      'Chain the 5 positions across the neck without gaps',
    ],
    technique: { name: 'CAGED shape switching', drills: ['G major all 5 shapes', 'Root identification per shape', 'Shape → shape transitions', 'Diagonal fretboard traversal'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'CAGED as a coordinate system', notes: 'The 5 shapes appear in a fixed sequence (C-A-G-E-D reading up the neck), always in that order, no matter what chord you\'re playing. Learn the sequence and you unlock the neck. This is the compiler\'s symbol table for guitar.' },
    application: { song_or_lick: 'Play chord melody: melody note on top, chord shape below, all 5 positions', key: 'G' },
  },
  {
    n: 18, month: 5, phase: 'theory',
    title: 'The major scale in all 5 CAGED positions',
    theme: 'major-scale',
    description: 'The major scale (1-2-3-4-5-6-7) is the parent of all Western modes and chords. Each CAGED shape has an associated 3-note-per-string scale pattern.',
    goals: [
      'Play G major scale in all 5 CAGED positions',
      'Locate any note (say, "B") in all positions',
      'Understand intervals from the root within a shape',
    ],
    technique: { name: 'Major scale positions', drills: ['G major pos. C-shape', 'G major pos. A-shape', 'G major pos. G-shape', 'Cross-position runs'], bpm_start: 80, bpm_target: 130 },
    theory: { topic: 'Interval structure of the major scale (W-W-H-W-W-W-H)', notes: 'Every mode, chord, and pentatonic derives from this pattern. The half-steps (between 3-4 and 7-1) create the tonal pull that defines Western music.' },
    application: { song_or_lick: '"Yesterday" melody in the key of F — pick out by ear', key: 'F' },
  },
  {
    n: 19, month: 5, phase: 'theory',
    title: 'Modes introduction — Dorian & Mixolydian',
    theme: 'modes-intro',
    description: 'Modes = major scale starting from a different note. Dorian (minor + raised 6) is the funk/jazz sound. Mixolydian (major + lowered 7) is the rock/blues sound.',
    goals: [
      'Play D Dorian (same notes as C major, starting on D)',
      'Play G Mixolydian over a G7 vamp',
      'Hear the "flavor" of each mode',
    ],
    technique: { name: 'Modal playing', drills: ['D Dorian pentatonic', 'G Mixolydian arpeggios', 'Mode over static chord vamp', 'Characteristic-note emphasis'], bpm_start: 80, bpm_target: 120 },
    theory: { topic: 'Modes as tonal center shifts', notes: 'C Ionian (major) starting on C. D Dorian = C major starting on D. Same notes, different "home." The characteristic note (Dorian: raised 6 vs natural minor; Mixolydian: lowered 7 vs major) is what gives each mode its identity.' },
    application: { song_or_lick: 'Improvise over a G7 vamp using G Mixolydian', key: 'G Mixolydian' },
  },
  {
    n: 20, month: 5, phase: 'theory',
    title: 'Chord construction & extensions',
    theme: 'chord-construction',
    description: 'Every chord is a stack of thirds. Triad (3 notes) → 7th (4 notes) → 9th, 11th, 13th (jazz extensions). Understand this and any chord chart is decodable.',
    goals: [
      'Construct any triad given root + quality',
      'Play major 7, dominant 7, minor 7 chords by shape',
      'Add a 9th to a chord without a chart',
    ],
    technique: { name: '7th & extended chords', drills: ['Cmaj7 / C7 / Cm7 shapes', 'Root-3-5-7 arpeggios', '9th extensions', 'Chord voicing exploration'], bpm_start: 70, bpm_target: 110 },
    theory: { topic: 'Stacked thirds & the harmonic series', notes: 'Chords built on stacked 3rds (1-3-5-7-9-11-13) reflect the natural harmonic series of a vibrating string. The lower the extension, the more "consonant" it sounds because it matches the string\'s natural overtones.' },
    application: { song_or_lick: '"Just the Two of Us" chord progression — Dmaj7, C#m7, Bm7, C#m7', key: 'D' },
  },

  // ============ MONTH 6: IMPROV & APPLICATION ============
  {
    n: 21, month: 6, phase: 'improv',
    title: 'Improvisation frameworks',
    theme: 'improv-basics',
    description: 'Fluency = thinking in phrases, not notes. Study call-and-response. Play a short idea, leave space, respond to it. This is how conversations work — and improvisation is a conversation.',
    goals: [
      'Improvise a 4-bar phrase with clear question-answer structure',
      'Use space (silence) as an active element',
      'Land phrases on chord tones (1, 3, 5, 7)',
    ],
    technique: { name: 'Phrase construction', drills: ['4-bar Q&A phrases', 'Chord-tone landings', 'Silence as expression', 'Motif development'], bpm_start: 70, bpm_target: 120 },
    theory: { topic: 'Phrasing and motivic development', notes: 'A motif is a small idea (2-4 notes). Development = restating it with variation (transposition, inversion, augmentation). This is the difference between "playing scales" and "playing music."' },
    application: { song_or_lick: 'Improvise a 32-bar solo over blues in A with clear phrasing', key: 'A' },
  },
  {
    n: 22, month: 6, phase: 'improv',
    title: 'Playing over chord changes',
    theme: 'chord-changes',
    description: 'Static-key improvisation is easy. Following chord changes with target notes is where lead playing becomes music. Emphasize chord tones on strong beats.',
    goals: [
      'Solo over a I-vi-IV-V progression hitting chord tones on beat 1',
      'Use different pentatonic positions per chord',
      'Play "outside" purposefully (chromatic passing tones)',
    ],
    technique: { name: 'Chord-tone soloing', drills: ['Target 3rds on downbeats', 'Arpeggio-based lines', 'Chromatic approach notes', 'Voice-leading between chords'], bpm_start: 80, bpm_target: 120 },
    theory: { topic: 'Vertical vs. horizontal improvisation', notes: 'Horizontal = playing in one key/scale over all chords. Vertical = following each chord\'s specific notes. Great players do both simultaneously — key scale as "safe base," chord tones as "landing spots."' },
    application: { song_or_lick: '"Autumn Leaves" — solo over changes', key: 'E minor' },
  },
  {
    n: 23, month: 6, phase: 'improv',
    title: 'Ear training & transcription',
    theme: 'ear-training',
    description: 'The single highest-leverage skill for a musician. Transcribe by ear — no tabs. Start with a short lick from a favorite solo.',
    goals: [
      'Identify major/minor 3rd, perfect 5th by ear',
      'Transcribe 8 bars of a favorite solo without tabs',
      'Sing a note, then find it on the guitar',
    ],
    technique: { name: 'Transcription', drills: ['Interval recognition', 'Chord quality ID', 'Melody by ear', 'Solo transcription 4-bar chunks'], bpm_start: 60, bpm_target: 100 },
    theory: { topic: 'Relative pitch and functional hearing', notes: 'Perfect pitch (rare, mostly innate) is naming notes in isolation. Relative pitch (learnable, universal) is hearing intervals and chord functions. The latter is what musicians actually use.' },
    application: { song_or_lick: 'Transcribe first 8 bars of "Comfortably Numb" solo', key: 'B minor' },
  },
  {
    n: 24, month: 6, phase: 'application',
    title: 'Song application — full song learning',
    theme: 'full-song',
    description: 'Pick one song you love. Learn it end-to-end: rhythm, lead, structure. This is the integration test that pulls together every skill so far.',
    goals: [
      'Play one full song without stopping',
      'Play both rhythm parts AND the solo',
      'Understand the song\'s form (verse, chorus, bridge)',
    ],
    technique: { name: 'Full song learning', drills: ['Section-by-section', 'Rhythm parts first', 'Solo transcription', 'Full run-through with metronome'], bpm_start: 70, bpm_target: 130 },
    theory: { topic: 'Song form and harmonic analysis', notes: 'Every song has a form: 12-bar blues, AABA, verse-chorus-bridge. Recognizing the form makes learning 10× faster because you learn patterns, not notes.' },
    application: { song_or_lick: 'Full song of your choice — "Little Wing" / "Sultans of Swing" / "Comfortably Numb"', key: 'varies' },
  },
  {
    n: 25, month: 6, phase: 'application',
    title: 'Tone shaping & gear application',
    theme: 'tone',
    description: 'Your fingers are 80% of your tone; gear is 20%. But that 20% matters. Understand pickup selection, EQ, gain staging, and effect pedals as signal-processing choices.',
    goals: [
      'Dial in a clean tone, a crunch tone, and a lead tone',
      'Understand how gain staging affects harmonic content',
      'Recognize the tonal signature of famous rigs by ear',
    ],
    technique: { name: 'Tone shaping', drills: ['Pickup A/B for same lick', 'EQ tuning to room', 'Gain staging: preamp vs. pedal', 'Effect placement in signal chain'], bpm_start: 80, bpm_target: 120 },
    theory: { topic: 'Signal processing & the guitar signal chain', notes: 'Guitar → pedals → amp → speaker → room. Each stage is a filter with its own frequency and dynamic response. Understanding the physics turns tone chasing from magic into engineering.' },
    application: { song_or_lick: 'Recreate 3 famous tones: Hendrix fuzz, Gilmour lead, Vaughan blues', key: 'any' },
  },
  {
    n: 26, month: 6, phase: 'application',
    title: 'Performance & synthesis',
    theme: 'performance',
    description: 'Final week. Pull everything together — one full performance-quality song, a 60-second improvised solo over a backing track, and a reflection on what to focus on next.',
    goals: [
      'Record a full performance-quality song',
      'Record a 60-second improvised solo',
      'Write next 6-month goals based on what you learned',
    ],
    technique: { name: 'Performance prep', drills: ['Full song run-through', 'Improv over backing track', 'Record and self-critique', 'Plan next 6 months'], bpm_start: 90, bpm_target: 140 },
    theory: { topic: 'Metacognition & continued growth', notes: 'The best musicians never stop being students. What you don\'t know now defines your next 6 months. Write down 3 things you can\'t do yet — those are your next goals.' },
    application: { song_or_lick: 'Record and share a performance video', key: 'your choice' },
  },
];

export const DAY_ROLES: DayRole[] = [
  { dow: 1, role: 'intro',       focus: 'Introduce new technique, slow tempo',      duration: 40 },
  { dow: 2, role: 'drill',       focus: 'Push technique to target BPM',             duration: 45 },
  { dow: 3, role: 'theory',      focus: 'Theory concept + fretboard application',   duration: 45 },
  { dow: 4, role: 'application', focus: "Song/lick applying week's technique",       duration: 50 },
  { dow: 5, role: 'review',      focus: 'Review + free improvisation & recording',  duration: 45 },
];

export function buildLessons(): LessonRow[] {
  const lessons: LessonRow[] = [];
  let dayCounter = 0;
  for (const w of WEEKS) {
    for (const dayRole of DAY_ROLES) {
      dayCounter++;
      const bpm_progress = Math.round(
        w.technique.bpm_start + (w.technique.bpm_target - w.technique.bpm_start) * (dayRole.dow / 5),
      );
      lessons.push({
        week_number:      w.n,
        day_of_week:      dayRole.dow,
        day_number:       dayCounter,
        title:            `Week ${w.n} Day ${dayRole.dow} — ${w.title}`,
        focus:            dayRole.focus,
        duration_minutes: dayRole.duration,
        warmup_json: JSON.stringify({
          exercise: 'Chromatic 1-2-3-4 alternate-picked, all 6 strings',
          bpm:      Math.max(60, w.technique.bpm_start - 10),
          minutes:  5,
        }),
        technique_json: JSON.stringify({
          name:       w.technique.name,
          drills:     w.technique.drills,
          bpm_target: bpm_progress,
          minutes:    15,
        }),
        theory_json: JSON.stringify({
          topic: w.theory.topic,
          notes: w.theory.notes,
        }),
        application_json: JSON.stringify({
          song_or_lick: w.application.song_or_lick,
          key:          w.application.key,
          minutes:      dayRole.role === 'application' ? 20 : 10,
        }),
      });
    }
  }
  return lessons;
}

export const TECHNIQUES: TechniqueRow[] = [
  { slug: 'alt-picking',   name: 'Alternate picking',    category: 'rhythm', description: 'Strict down-up-down-up picking motion' },
  { slug: 'open-chords',   name: 'Open chords',          category: 'rhythm', description: 'First-position chord shapes' },
  { slug: 'barre-chords',  name: 'Barre chords',         category: 'rhythm', description: 'Moveable chord shapes' },
  { slug: 'power-chords',  name: 'Power chords',         category: 'rhythm', description: 'Root + 5th chord shapes' },
  { slug: 'palm-muting',   name: 'Palm muting',          category: 'rhythm', description: 'Dampened tone via picking-hand palm' },
  { slug: 'strumming',     name: 'Strumming patterns',   category: 'rhythm', description: 'Rhythm hand subdivision control' },
  { slug: 'pentatonic',    name: 'Pentatonic scale',     category: 'lead',   description: '5-note scale, primary lead vocabulary' },
  { slug: 'bending',       name: 'String bending',       category: 'lead',   description: 'Pitch modulation via string tension' },
  { slug: 'vibrato',       name: 'Vibrato',              category: 'lead',   description: 'Controlled rhythmic pitch oscillation' },
  { slug: 'legato',        name: 'Legato (hammer/pull)', category: 'lead',   description: 'Fretting-hand-only articulation' },
  { slug: 'slides',        name: 'Slides',               category: 'lead',   description: 'Continuous pitch transition' },
  { slug: 'tapping',       name: 'Tapping',              category: 'lead',   description: 'Picking-hand fretting technique' },
  { slug: 'ear-training',  name: 'Ear training',         category: 'ear',    description: 'Interval and chord recognition' },
  { slug: 'transcription', name: 'Transcription',        category: 'ear',    description: 'Learning music by ear from recordings' },
  { slug: 'caged-system',  name: 'CAGED system',         category: 'theory', description: 'Fretboard-mapping via 5 chord shapes' },
  { slug: 'improvisation', name: 'Improvisation',        category: 'lead',   description: 'Spontaneous musical composition' },
];
