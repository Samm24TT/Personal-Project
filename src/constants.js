// =============================================================================
// BeatStrike — Game Constants
// =============================================================================

// --- Canvas / Layout ----------------------------------------------------------
export const CANVAS_W = 480;
export const CANVAS_H = 720;

// --- Lanes --------------------------------------------------------------------
// Four lanes, each mapped to a keyboard key.
// Index 0 = leftmost lane, index 3 = rightmost lane.
export const LANES = [
  { key: 'd', label: 'D', color: '#FF4F8B' },   // Pink
  { key: 'f', label: 'F', color: '#FFC629' },   // Sunflower
  { key: 'j', label: 'J', color: '#00A99D' },   // Teal
  { key: 'k', label: 'K', color: '#E9EEF7' },   // Paper
];

export const LANE_COUNT = LANES.length;

// --- Hit line -----------------------------------------------------------------
export const HIT_ZONE_Y = 620;        // y-position notes reach at their target time
export const HIT_LINE_THICKNESS = 4;  // drawn centred on HIT_ZONE_Y
export const NOTE_SIZE = 78;          // notes and their targets share one size

// --- Timing Windows (ms) ------------------------------------------------------
export const PERFECT_WINDOW = 50;
export const GOOD_WINDOW = 120;
export const MISS_WINDOW = 180;       // note is auto-missed past this

// --- Scoring ------------------------------------------------------------------
export const SCORE_PERFECT = 100;
export const SCORE_GOOD = 50;
export const SCORE_MISS = 0;

// Combo thresholds — milestone combo counts that trigger visual feedback
export const COMBO_MILESTONES = [10, 25, 50, 100, 200];

// --- Countdown -----------------------------------------------------------------
// Seconds the countdown overlay is shown before audio + gameplay begin.
// Gives the player time to get ready and prevents early notes from being
// auto-missed before they scroll into view.
export const COUNTDOWN_S = 3;

// --- Note Speed ---------------------------------------------------------------
// Pixels per second the notes scroll down the screen.
export const SCROLL_SPEED = 400;

// --- Audio Visualization -------------------------------------------------------
export const VIS_BAR_COUNT = 20;        // number of frequency bars
export const VIS_MAX_HEIGHT = 200;      // max bar height in px
export const VIS_OPACITY = 0.07;        // background opacity (subtle)
export const VIS_SMOOTHING = 0.82;      // AnalyserNode smoothingTimeConstant
export const VIS_FFT_SIZE = 256;        // FFT size (gives 128 frequency bins)

// --- Hit Particles ------------------------------------------------------------
export const PARTICLE_COUNT = 14;       // particles spawned per hit
export const PARTICLE_SPEED_MIN = 2;    // min outward speed (px/frame)
export const PARTICLE_SPEED_MAX = 6;    // max outward speed (px/frame)
export const PARTICLE_SPREAD = 140;     // degrees of angular spread
export const PARTICLE_GRAVITY = 0.08;   // downward acceleration (px/frame²)
export const PARTICLE_LIFE_MIN = 25;    // min lifetime (frames)
export const PARTICLE_LIFE_MAX = 45;    // max lifetime (frames)
export const PARTICLE_SIZE_MIN = 8;     // min width (px)
export const PARTICLE_SIZE_MAX = 15;    // max width (px)
export const PARTICLE_MAX_COUNT = 200;  // cap on active particles

// --- Look ---------------------------------------------------------------------
// Page colours live in Game.css; these are the ones drawn on the canvas.
export const COLORS = {
  paper: '#E9EEF7',
};
export const DISPLAY_FONT = '"Dela Gothic One", system-ui, sans-serif';

// The light poster turns dark this long before the first beat of audio, so the
// change is over by the time the song starts.  Matches the CSS transition.
export const NIGHTFALL_S = 0.4;
