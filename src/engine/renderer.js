// =============================================================================
// BeatStrike — Canvas Renderer
// =============================================================================
// Pure drawing functions for the playfield.  No game state lives here — the
// caller passes in everything needed to draw a frame.  The title, score and
// progress are HTML (see Game.jsx), not canvas.
//
// Everything is drawn in a 480 × 720 space; the caller scales the context to
// the screen.  The background is left transparent so CSS can fade it.
// =============================================================================

import {
  CANVAS_W,
  CANVAS_H,
  LANES,
  LANE_COUNT,
  HIT_ZONE_Y,
  HIT_LINE_THICKNESS,
  NOTE_SIZE,
  VIS_BAR_COUNT,
  VIS_MAX_HEIGHT,
  VIS_OPACITY,
  COLORS,
  DISPLAY_FONT,
  PARTICLE_COUNT,
  PARTICLE_SPEED_MIN,
  PARTICLE_SPEED_MAX,
  PARTICLE_SPREAD,
  PARTICLE_GRAVITY,
  PARTICLE_LIFE_MIN,
  PARTICLE_LIFE_MAX,
  PARTICLE_SIZE_MIN,
  PARTICLE_SIZE_MAX,
  PARTICLE_MAX_COUNT,
} from '../constants.js';
import { LANE_SHAPES } from './shapes.js';

const LANE_W = CANVAS_W / LANE_COUNT;

// --- Helpers ------------------------------------------------------------------

/** Return the x-centre of a lane (0-indexed). */
export function laneCentreX(lane) {
  return LANE_W * (lane + 0.5);
}

/** Trace a lane's shape centred on (x, y), ready to fill or stroke. */
export function traceShape(ctx, lane, x, y, size) {
  const { radius, points } = LANE_SHAPES[lane];
  const scale = size / 100;
  ctx.beginPath();
  if (radius) {
    ctx.arc(x, y, radius * scale, 0, Math.PI * 2);
  } else {
    points.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(x + px * scale, y + py * scale);
      else ctx.lineTo(x + px * scale, y + py * scale);
    });
    ctx.closePath();
  }
}

function drawText(ctx, text, x, y, size) {
  ctx.font = `${size}px ${DISPLAY_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(text, x, y);
}

// --- Background ---------------------------------------------------------------

/**
 * Draw the frequency-reactive bars rising from the bottom of the playfield.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Uint8Array|null} freqData — 0–255 per frequency bin (from AnalyserNode)
 */
export function drawVisualization(ctx, freqData) {
  if (!freqData || freqData.length === 0) return;

  const barW = CANVAS_W / VIS_BAR_COUNT;
  ctx.save();
  ctx.globalAlpha = VIS_OPACITY;
  ctx.fillStyle = COLORS.paper;
  for (let i = 0; i < VIS_BAR_COUNT; i++) {
    const bin = Math.floor((i / VIS_BAR_COUNT) * freqData.length);
    const barH = (freqData[bin] / 255) * VIS_MAX_HEIGHT;
    if (barH >= 1) ctx.fillRect(i * barW, CANVAS_H - barH, barW - 3, barH);
  }
  ctx.restore();
}

/**
 * Draw the key-press flashes and the lines between lanes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number[]} [laneFlashes] — 0–1 per lane
 */
export function drawLanes(ctx, laneFlashes) {
  ctx.save();
  ctx.fillStyle = COLORS.paper;
  for (let lane = 0; lane < LANE_COUNT; lane++) {
    const flash = laneFlashes?.[lane] ?? 0;
    if (flash > 0.01) {
      ctx.globalAlpha = flash * 0.18;
      ctx.fillRect(lane * LANE_W, 0, LANE_W, CANVAS_H);
    }
    if (lane > 0) {
      ctx.globalAlpha = 0.22;
      ctx.fillRect(lane * LANE_W - 1, 0, 2, CANVAS_H);
    }
  }
  ctx.restore();
}

// --- Hit line -----------------------------------------------------------------

/**
 * Draw the hit line and one hollow target per lane.
 *
 * The line is centred on HIT_ZONE_Y, and each target has the same shape, size
 * and centre as its lane's notes — so a note fills its target exactly at the
 * moment it should be hit.
 *
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHitLine(ctx) {
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, HIT_ZONE_Y - HIT_LINE_THICKNESS / 2, CANVAS_W, HIT_LINE_THICKNESS);

  for (let lane = 0; lane < LANE_COUNT; lane++) {
    traceShape(ctx, lane, laneCentreX(lane), HIT_ZONE_Y, NOTE_SIZE);
    // Clear the inside so the line doesn't run through the target
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = LANES[lane].color;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

/**
 * Draw the outlines that expand from a target after a hit.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<{ lane: number, size: number, opacity: number }>} hitEffects
 */
export function drawHitEffects(ctx, hitEffects) {
  ctx.save();
  ctx.lineWidth = 4;
  for (const fx of hitEffects) {
    ctx.globalAlpha = Math.max(0, fx.opacity);
    ctx.strokeStyle = LANES[fx.lane].color;
    traceShape(ctx, fx.lane, laneCentreX(fx.lane), HIT_ZONE_Y, fx.size);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw the D / F / J / K labels under the targets. */
export function drawKeyLabels(ctx) {
  LANES.forEach((lane, i) => drawText(ctx, lane.label, laneCentreX(i), 694, 24));
}

// --- Notes --------------------------------------------------------------------

/**
 * Draw a single note.  `note.y` is the note's centre, which reaches HIT_ZONE_Y
 * at the note's target time.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ lane: number, y: number }} note
 */
export function drawNote(ctx, note) {
  ctx.fillStyle = LANES[note.lane].color;
  traceShape(ctx, note.lane, laneCentreX(note.lane), note.y, NOTE_SIZE);
  ctx.fill();
}

// --- Feedback and countdown ---------------------------------------------------

/**
 * Draw hit feedback (Perfect / Good / Miss) above the targets.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<{ text: string, lane: number, y: number, opacity: number }>} feedback
 */
export function drawFeedback(ctx, feedback) {
  ctx.save();
  for (const fb of feedback) {
    ctx.globalAlpha = Math.max(0, fb.opacity);
    drawText(ctx, fb.text, laneCentreX(fb.lane), fb.y, 21);
  }
  ctx.restore();
}

/**
 * Draw the 3-2-1 countdown over the lanes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} remainingS — seconds left
 */
export function drawCountdown(ctx, remainingS) {
  drawText(ctx, String(Math.ceil(remainingS)), CANVAS_W / 2, 290, 220);
}

// --- Hit particles ------------------------------------------------------------

/**
 * Spawn burst particles at a lane's hit point.
 * @param {Array} particles — the live particles array (mutated in place)
 * @param {number} lane — lane index (0–3)
 */
export function spawnParticles(particles, lane) {
  const baseAngle = -Math.PI / 2; // straight up
  const spreadRad = (PARTICLE_SPREAD * Math.PI) / 180;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = baseAngle + (Math.random() - 0.5) * spreadRad;
    const speed = PARTICLE_SPEED_MIN + Math.random() * (PARTICLE_SPEED_MAX - PARTICLE_SPEED_MIN);
    const life = PARTICLE_LIFE_MIN + Math.random() * (PARTICLE_LIFE_MAX - PARTICLE_LIFE_MIN);

    particles.push({
      lane,
      x: laneCentreX(lane),
      y: HIT_ZONE_Y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: PARTICLE_SIZE_MIN + Math.random() * (PARTICLE_SIZE_MAX - PARTICLE_SIZE_MIN),
    });
  }

  // Enforce cap — remove oldest particles first
  if (particles.length > PARTICLE_MAX_COUNT) {
    particles.splice(0, particles.length - PARTICLE_MAX_COUNT);
  }
}

/**
 * Advance particle physics by one frame.
 * @param {Array} particles — the live particles array (mutated in place)
 */
export function updateParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += PARTICLE_GRAVITY; // gravity pulls down
    p.life -= 1;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

/** Draw particles as small copies of the lane's shape, shrinking as they fade. */
export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = LANES[p.lane].color;
    traceShape(ctx, p.lane, p.x, p.y, p.size * Math.max(0, p.life / p.maxLife));
    ctx.fill();
  }
}

// --- Frame composer -----------------------------------------------------------

/**
 * Draw one complete frame.  Call this from the rAF loop.
 * @param {CanvasRenderingContext2D} ctx — scaled so 480 × 720 fills the canvas
 * @param {{
 *   notes: Array,
 *   feedback: Array,
 *   laneFlashes: number[],
 *   hitEffects: Array,
 *   particles: Array,
 *   freqData: Uint8Array|null,
 *   countdownS: number,          // seconds left in a countdown, 0 = none
 * }} state
 */
export function drawFrame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawVisualization(ctx, state.freqData);
  drawLanes(ctx, state.laneFlashes);
  drawHitLine(ctx);
  drawHitEffects(ctx, state.hitEffects);
  drawParticles(ctx, state.particles);
  for (const note of state.notes) {
    if (note.active) drawNote(ctx, note);
  }
  drawKeyLabels(ctx);
  drawFeedback(ctx, state.feedback);
  if (state.countdownS > 0) drawCountdown(ctx, state.countdownS);
}
