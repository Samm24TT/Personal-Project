import { describe, it, expect } from 'vitest';
import { drawFrame, drawHitLine, drawNote, laneCentreX, spawnParticles } from './renderer.js';
import { CANVAS_W, HIT_ZONE_Y, HIT_LINE_THICKNESS, LANE_COUNT } from '../constants.js';

/** A stand-in canvas context that records each path and rectangle drawn. */
function recordingCtx() {
  const paths = [];
  const rects = [];
  const texts = [];
  return {
    paths, rects, texts,
    beginPath() { paths.push([]); },
    moveTo(x, y) { paths.at(-1).push([x, y]); },
    lineTo(x, y) { paths.at(-1).push([x, y]); },
    arc(x, y, r) { paths.at(-1).push([x, y, r]); },
    fillRect(...rect) { rects.push(rect); },
    fillText(text) { texts.push(text); },
    closePath() {}, fill() {}, stroke() {}, save() {}, restore() {}, clearRect() {},
  };
}

const emptyFrame = {
  notes: [], feedback: [], laneFlashes: [0, 0, 0, 0], hitEffects: [], particles: [], freqData: null, countdownS: 0,
};

describe('hit point', () => {
  it('centres the hit line on HIT_ZONE_Y', () => {
    const ctx = recordingCtx();
    drawHitLine(ctx);
    const [x, y, w, h] = ctx.rects[0];
    expect([x, w, h]).toEqual([0, CANVAS_W, HIT_LINE_THICKNESS]);
    expect(y + h / 2).toBe(HIT_ZONE_Y);
  });

  it.each([0, 1, 2, 3])('a note in lane %i fills its target exactly at its hit time', (lane) => {
    const targets = recordingCtx();
    drawHitLine(targets);
    const note = recordingCtx();
    drawNote(note, { lane, y: HIT_ZONE_Y });
    expect(targets.paths).toHaveLength(LANE_COUNT);
    expect(note.paths[0]).toEqual(targets.paths[lane]);
  });

  it('spawns particles from the hit point', () => {
    const particles = [];
    spawnParticles(particles, 2);
    expect(particles.every((p) => p.x === laneCentreX(2) && p.y === HIT_ZONE_Y)).toBe(true);
  });
});

describe('drawFrame', () => {
  it('draws active notes only', () => {
    const base = recordingCtx();
    drawFrame(base, emptyFrame);
    const ctx = recordingCtx();
    drawFrame(ctx, { ...emptyFrame, notes: [{ lane: 0, y: 100, active: true }, { lane: 1, y: 100, active: false }] });
    expect(ctx.paths.length - base.paths.length).toBe(1);
  });

  it.each([[3, '3'], [2.01, '3'], [2, '2'], [0.01, '1']])('with %s s left the countdown shows %s', (countdownS, text) => {
    const ctx = recordingCtx();
    drawFrame(ctx, { ...emptyFrame, countdownS });
    expect(ctx.texts).toContain(text);
  });

  it('shows no countdown during play', () => {
    const ctx = recordingCtx();
    drawFrame(ctx, emptyFrame);
    expect(ctx.texts).toEqual(['D', 'F', 'J', 'K']);
  });
});
