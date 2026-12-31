// =============================================================================
// BeatStrike — Results Print
// =============================================================================
// Draws a whole run as a poster print: one shape per note, in song order, left
// to right then down.  Hits are inked and misses are left as empty outlines.
// The worse the run, the further the colours slip out of place.
// =============================================================================

import { CANVAS_W, CANVAS_H, LANES, COLORS } from '../constants.js';
import { traceShape } from './renderer.js';

const MARGIN = 20;

/** Which way each lane's ink slips on a rough print, in cells. */
const SLIP = [[0.15, 0.12], [-0.15, 0.15], [0.18, -0.09], [-0.09, -0.15]];

/**
 * Find the largest square grid that holds every note.
 * @param {number} count
 * @returns {{ cols: number, cell: number, left: number, top: number }}
 */
export function printLayout(count) {
  const width = CANVAS_W - MARGIN * 2;
  const height = CANVAS_H - MARGIN * 2;

  let cols = 1;
  while (Math.ceil(count / cols) * (width / cols) > height) cols++;
  // Lanes repeat every four notes, so four columns would line up as stripes
  if (cols % 4 === 0) cols++;

  const cell = width / cols;
  const rows = Math.ceil(count / cols);
  return { cols, cell, left: MARGIN, top: (CANVAS_H - rows * cell) / 2 };
}

/** How far out of place the ink is: 0 from 90% accuracy up, 1 from 30% down. */
export function printSlip(accuracy) {
  return Math.min(1, Math.max(0, (0.9 - accuracy) / 0.6));
}

/**
 * @param {CanvasRenderingContext2D} ctx — scaled so 480 × 720 fills the canvas
 * @param {Array<{ lane: number, result: 'perfect' | 'good' | 'miss' }>} notes
 * @param {number} slip — 0–1, from printSlip
 */
export function drawPrint(ctx, notes, slip) {
  const { cols, cell, left, top } = printLayout(notes.length);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.strokeStyle = COLORS.paper;
  ctx.lineWidth = Math.max(0.5, cell * 0.035);

  notes.forEach(({ lane, result }, i) => {
    const x = left + ((i % cols) + 0.5) * cell;
    const y = top + (Math.floor(i / cols) + 0.5) * cell;

    if (result === 'miss') {
      ctx.globalAlpha = 0.45;
      traceShape(ctx, lane, x, y, cell * 0.74);
      ctx.stroke();
      return;
    }

    // A Good hit lands slightly off its outline, a Perfect one exactly on it
    const off = result === 'good' ? 0.075 : 0;
    ctx.globalAlpha = 1;
    ctx.fillStyle = LANES[lane].color;
    traceShape(ctx, lane, x + (SLIP[lane][0] * slip + off) * cell, y + (SLIP[lane][1] * slip + off) * cell, cell * 0.85);
    ctx.fill();
    if (slip > 0 || off > 0) {
      ctx.globalAlpha = 0.8;
      traceShape(ctx, lane, x, y, cell * 0.8);
      ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;
}
