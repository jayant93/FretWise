# fretwise

> A personal, offline-first LMS for learning electric guitar over 6 months.
> Koa · Handlebars · SQLite · Web Audio API. No accounts, no telemetry.

---

## Quick start

```bash
# Node 18+ required (better-sqlite3 needs a native build)
cd fretwise
npm install
npm run seed         # populates SQLite with 26 weeks × 5 lessons
npm start            # → http://localhost:3000
```

For hot-reload during hacking:

```bash
npm run dev          # node --watch
```

Blow it all away and restart from lesson 1:

```bash
npm run reset        # deletes db + reseeds
```

---

## What it gives you

| Feature | Where |
|---|---|
| Today's lesson (auto-computed from start date) | `/` |
| 26-week / 130-lesson curriculum browser | `/curriculum` |
| Metronome (Web Audio scheduler, sample-accurate) | `/practice` |
| Chromatic tuner (mic input, autocorrelation) | `/practice` |
| SVG fretboard with scale/chord overlays | `/practice` and every lesson |
| Backing tracks (synthesized in-browser) | `/practice` |
| Session logging + streak tracking | every lesson |
| GitHub-style practice heatmap (90d + 365d) | `/` and `/history` |
| Settings (tuning, genre, start date) | `/settings` |

---

## Architecture

```
fretwise/
├── server.js                Koa entry — middleware, view engine, routing
├── db/
│   ├── schema.sql           weeks, lessons, sessions, techniques, settings
│   ├── db.js                better-sqlite3 wrapper + prepared statements
│   └── seed.js              inserts 26 weeks + 130 lessons from curriculum.js
├── content/
│   └── curriculum.js        the 6-month plan (week templates → daily lessons)
├── routes/
│   └── index.js             all HTTP endpoints
├── views/
│   ├── helpers.js           Handlebars helpers (phase colors, dates, etc.)
│   ├── layouts/main.hbs
│   ├── partials/            header, footer, streak, metronome, tuner, fretboard
│   └── *.hbs                dashboard, curriculum, lesson, practice, history, settings, error
└── public/
    ├── css/style.css        dark theme
    └── js/
        ├── app.js           bootstrap + form wiring + timer
        ├── metronome.js     Web Audio scheduler (lookahead pattern)
        ├── tuner.js         autocorrelation pitch detection
        ├── fretboard.js     SVG scale/chord renderer
        ├── heatmap.js       calendar grid renderer
        └── backing.js       synthesized chord loops
```

### Why these choices

**Koa over Express.** async/await composes cleanly. Middleware is a linear stack, not the Express layer soup.

**better-sqlite3 over sqlite3.** Synchronous API — for a single-user local LMS this is not just fine, it's faster (no callback overhead, no Promise round-trips).

**Handlebars over React/Vue.** Server-rendered HTML is *fast*, indexable, and the interaction budget is low (widgets are individual islands, not app-wide state). Client JS is progressive enhancement.

**Web Audio for everything sonic.** No audio files means no distribution weight. Metronome, tuner, and backing tracks are pure synthesis.

---

## Deep-dives on the interesting bits

### The metronome scheduler

Naive `setInterval` metronomes drift because JS timers are coarse and preempted by GC. Web Audio's canonical solution is a **lookahead scheduler** (Chris Wilson, "A Tale of Two Clocks"):

```
scheduler runs every 25ms
  while (nextNoteTime < audioCtx.currentTime + 100ms):
    schedule a note at nextNoteTime          ← sample-accurate
    nextNoteTime += secondsPerBeat
```

Every note is a scheduled `OscillatorNode` with an exponential gain envelope. Timing accuracy is bound only by the audio device's buffer latency (~5-10ms), not the event loop's ~15ms jitter.

### The tuner

Two dominant approaches for pitch detection: **FFT** and **autocorrelation**. FFT is easier to reason about, but its resolution is `sampleRate / fftSize` — at 44.1 kHz with a 2048-point FFT, that's ~21.5 Hz per bin, roughly a semitone at low frequencies. Not good enough.

**Autocorrelation** finds the lag τ where `Σ x[i] · x[i+τ]` is maximal. That τ is the period; `sampleRate / τ` is the frequency. Sub-sample accuracy comes from **parabolic peak interpolation** around the maximum:

```
shift = (y3 - y1) / (2 · (2y2 - y1 - y3))
T = maxPos + shift
```

The result is sub-cent tuning accuracy on a 2048-sample buffer. See `public/js/tuner.js` for the implementation.

### Curriculum generation

Rather than hard-coding 130 lesson rows, we hard-code **26 week templates** and generate lessons programmatically. Each week defines a `technique`, `theory`, and `application`. Five day-roles rotate: intro, drill, theory, application, review. BPM ramps linearly from `bpm_start` to `bpm_target` across the 5 days.

This means editing the curriculum is O(weeks) not O(lessons), and progression logic (BPM ramps, focus shifts) is centralized.

### Streak calculation

Streaks are **derived**, not stored. `db.getStreak()` walks backward from today over the `sessions` table:

```
current_streak = while today-N has a session, ++
longest_streak = max consecutive-day run in sorted set
```

Storing streaks explicitly would create a class of consistency bugs (retroactive log entries, timezone shifts) that derivation avoids entirely.

---

## Data model

```sql
weeks              -- 26 rows, curriculum backbone
  id, week_number, month, phase, title, theme,
  description, goals_json

lessons            -- 130 rows, one per practice day
  id, week_id, day_number, day_of_week, title, focus,
  warmup_json, technique_json, theory_json, application_json,
  duration_minutes

sessions           -- append-only practice log
  id, lesson_id, practiced_on, duration_minutes,
  bpm_achieved, self_rating, techniques_json, notes,
  completed, created_at

techniques         -- reference: alt-picking, bending, ...
settings           -- kv: tuning, handedness, genre, start_date
```

All JSON fields are stored as TEXT and parsed in Node. Foreign keys are enforced, WAL journal mode is on.

---

## The 6-month curriculum at a glance

| Month | Phase | Focus |
|---|---|---|
| 1 | Foundation | Fretting mechanics, alternate picking, first open chords |
| 2 | Rhythm | Strumming patterns, minor pentatonic, blues shuffle, power chords |
| 3 | Rhythm | Barre chords, 12-bar blues in A, pentatonic positions 2 & 3 |
| 4 | Lead | Bending, vibrato, legato, slides |
| 5 | Theory | CAGED, major scale positions, Dorian & Mixolydian, chord construction |
| 6 | Improv & application | Phrasing, chord-change soloing, ear training, full song, tone, performance |

Each week has clean goals, a technique with drills, a theory concept with an intuition-first explanation, and an application song or lick. See `/curriculum` in the running app for the full breakdown.

---

## Extending

**Add a week or lesson day-role:** edit `content/curriculum.js` and re-run `npm run seed`.

**Add a scale/chord pattern:** append to `PATTERNS` in `public/js/fretboard.js`.

**Add a backing progression:** append to `PROGRESSIONS` in `public/js/backing.js` and add a `<div class="backing-item">` in `views/practice.hbs`.

**Add a new page:** register a route in `routes/index.js`, add a template in `views/`. It'll pick up the layout and header automatically.

---

## License

Personal use. Do whatever you want with it.
