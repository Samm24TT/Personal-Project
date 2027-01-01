# Rhythm Game Development Skill

Project-specific guidance for working on Anybeat, a 4-lane browser rhythm
game built with React + Vite.  Players upload an MP3, beats are detected via
Web Audio API, and notes fall in sync with the music.

## Project Map

```
src/
├── main.jsx                        React entry point
├── App.jsx                         State machine: upload → playing;
│                                   owns shared AudioContext; threads
│                                   songTitle through to Game
├── constants.js                    All magic numbers live here
├── components/
│   ├── Game.jsx                    Canvas, rAF loop, input, audio
│   │                               playback, pause, end of song
│   ├── Game.css                    Gameplay layout, light → dark theme,
│   │                               pause menu
│   ├── Results.jsx / .css          Score, stats and the print of the run
│   ├── SongTitle.jsx               Sideways title beside the lanes
│   ├── StartScreen.jsx / .css      Upload: drop or pick a song, loading,
│   │                               errors, Play button if sound is blocked
│   ├── SettingsPanel.jsx / .css    Scroll speed, hit particles
│   ├── SpeedPreview.jsx            Settings shown live on the playfield
│   ├── FitTitle.jsx                Title sized to fill its box
│   ├── LaneShape.jsx               A lane's shape as SVG
│   └── useSharpCanvas.js           Canvas at the screen's real resolution
└── engine/
    ├── audioAnalyzer.js            Offline onset detection + BPM
    │                               fallback
    ├── beatmap.js                  Round-robin lane distribution
    │                               with same-lane gap enforcement
    ├── renderer.js                 All canvas drawing functions
    ├── shapes.js                   One note shape per lane
    ├── title.js                    Filename → display title
    ├── input.js                    Keyboard manager (consume-on-read
    │                               pattern for D/F/J/K)
    ├── scoring.js                  Hit judgement + combo multiplier
    ├── print.js                    Draws a run as the results poster
    ├── bests.js                    Personal best per song (localStorage)
    └── settings.js                 Settings (localStorage)
```

## Architecture Rules

### State

- All per-frame game state lives in `stateRef` (a `useRef`) — **never**
  `useState` for anything touched inside `requestAnimationFrame`.
  React state is only for UI mode switches: `songPhase` (playing /
  paused / resuming / finished) and `finalStats`.
- The mount `useEffect` **must** reset every field in `stateRef` to
  avoid leaking state across replays.

### Clock

- The game clock is `audioCtx.currentTime - startOffsetRef.current`.
  `startOffsetRef` is set to the *future* time when audio will begin
  (`audioCtx.currentTime + COUNTDOWN_S`), so `songTimeS` is negative
  during the countdown and exactly 0 when the music starts.
- **Never** use `performance.now()` or frame counts for note timing.
- Audio is scheduled with `source.start(startAt)` — the delay is
  baked into the Web Audio scheduling, not a `setTimeout`.

### File Boundaries

| Concern | File |
|---|---|
| Drawing | `src/engine/renderer.js` only |
| Beat detection | `src/engine/audioAnalyzer.js` only |
| Note → lane mapping | `src/engine/beatmap.js` only |
| Hit judgement | `src/engine/scoring.js` only |
| Keyboard input | `src/engine/input.js` only |
| Results print | `src/engine/print.js` only |
| Constants | `src/constants.js` — no magic numbers in components |

## Canvas Rendering

### Draw order (must match this)

```
drawVisualization  — frequency bars rising from the bottom
drawLanes          — key-press flashes + lines between lanes
drawHitLine        — hit line + one hollow target per lane
drawHitEffects     — outlines expanding from a target after a hit
drawParticles      — small lane shapes thrown up by a hit
drawNote           — active notes (one shape and colour per lane)
drawKeyLabels      — D/F/J/K under the targets
drawFeedback       — Perfect/Good/Miss above the targets
drawCountdown      — 3-2-1, before the song and when resuming
```

- **Hit point**: a note's `y` is its centre and equals `HIT_ZONE_Y` at its
  target time. The hit line is centred on `HIT_ZONE_Y`, and notes and targets
  share one size and path, so a note fills its target exactly. Keep it so.
- The canvas is transparent (`clearRect` each frame); CSS paints and fades
  the background. Draw in 480 × 720 units: Game.jsx scales to real pixels.
- Title, score, combo, accuracy and progress are HTML. The game loop writes
  them through refs, never React state.
- Light → dark: the loop sets `data-night` on the wrapper `NIGHTFALL_S`
  before the audio starts. The colours are in `Game.css`.

### Visual effects lifecycle

- **Lane flash**: set to 1 on keypress, decays 0.12 per frame.
- **Hit outlines**: spawned on Perfect/Good, grow 5 px/frame, fade
  0.035 opacity/frame, removed when opacity ≤ 0.
- **Feedback text**: one per lane, fades over 700 ms, floats upward.

## Beat Detection Pipeline

7-stage pipeline in `audioAnalyzer.js`:

1. Split audio into 1024-sample frames with 512-sample hop (50% overlap)
2. Per-frame RMS energy
3. Spectral flux (positive energy delta only)
4. Adaptive threshold — running mean × 1.8
5. Peak picking — min 150 ms global gap, return `{ frameIdx, fluxValue }` objects
6. **Strength filter** — sort by flux value desc, keep top 40%
7. **Global rate cap** — min 250 ms gap (≤ 4 notes/sec)

### Fallback

If fewer than 10 onsets are detected, `generateTempoBasedBeats()` kicks in:
- Estimates BPM from average inter-onset interval (default 120)
- Clamps to 40–240
- Generates quarter-note-spaced beats from first onset (or 0.5 s) to end of song

### Beatmap generation (`beatmap.js`)

- Round-robin across 4 lanes (0→1→2→3→0…)
- Min same-lane gap: 400 ms — notes that violate this are **skipped**
  (not moved to another lane)
- Console logs `onsets → notes` count plus skip count

## Data Flow

```
MP3 file → arrayBuffer → decodeAudioData → AudioBuffer
                                                ↓
                      getMonoSamples → detectOnsets → generateBeatmap
                              ↓                          ↓
                         onsets[]                  beatmap[]
                              ↓                          ↓
                     [returned from          [passed to Game
                      analyzeAudio]           component]
                                                     ↓
                                           notesRef (targetMs)
                                                     ↓
                                           rAF loop → drawFrame
```

## Scoring

- Perfect: ±50 ms → 100 base
- Good: ±120 ms → 50 base
- Miss: > 120 ms → 0 base, combo reset
- Presses more than 180 ms (`MISS_WINDOW`) from every note in the lane are
  ignored: no note used up, no combo reset
- Combo multiplier: `1 + floor(combo / 10) × 0.5`
- Accuracy: `(perfect + good) / totalJudged`

## Song-End Flow

```
songTimeS > duration  ─┐
source.onended        ─┴→  finishSong → songPhase = 'finished' → Results
                                 Play again          → onReplay → same song, fresh Game
                                 Choose another song → onHome   → back to upload
```

- `stateRef.results[i]` holds each note's judgement by its place in the
  beatmap. Results shows the score and prints one shape per judged note.
- `finishSong` runs once per run and saves the song's best score through
  `bests.js`. Quitting or restarting must not reach it, so cleanup clears
  `source.onended` before `stop()`.
- A song is identified by a hash of its file, and has one best for all speeds.
  There is no leaderboard; its old saved data is kept but never shown.

## Code Style

- Functional components only, no class components
- Descriptive variable names: use `Ms` suffix for milliseconds,
  `S` suffix for seconds
- AudioContext must be resumed from `suspended` on user gesture
- `AudioBufferSourceNode` stopped in useEffect cleanup; guard
  `source.stop()` with try/catch
- Guard `songStartedRef` before `onended` sets `songPhase` —
  prevents React strict-mode double-mount from triggering end screen
