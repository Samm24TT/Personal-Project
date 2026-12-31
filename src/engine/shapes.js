// =============================================================================
// BeatStrike — Lane Shapes
// =============================================================================
// Each lane has its own shape as well as its own colour, so notes can be told
// apart without relying on colour.  Shapes are drawn in a 100-unit box centred
// on (0, 0): that origin is the point that must meet the hit line.
// =============================================================================

const burst = Array.from({ length: 20 }, (_, i) => {
  const r = i % 2 ? 33 : 52;
  const a = (i * Math.PI) / 10 - Math.PI / 2;
  return [r * Math.cos(a), r * Math.sin(a)];
});

/** One entry per lane: a circle radius, or a list of corner points. */
export const LANE_SHAPES = [
  { radius: 46 },                                       // D — circle
  { points: [[0, -50], [54, 42], [-54, 42]] },          // F — triangle
  { points: [[0, -54], [54, 0], [0, 54], [-54, 0]] },   // J — diamond
  { points: burst },                                    // K — burst
];
