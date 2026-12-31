// =============================================================================
// BeatStrike — Speed Preview
// =============================================================================
// Shows the chosen settings on the real playfield: notes fall at the chosen
// speed and burst if hit particles are on.
// =============================================================================

import { useEffect, useRef } from 'react';
import { CANVAS_W, CANVAS_H, HIT_ZONE_Y, LANE_COUNT, NOTE_SIZE, SCROLL_SPEED } from '../constants.js';
import { drawFrame, spawnParticles, updateParticles } from '../engine/renderer.js';
import { useSharpCanvas } from './useSharpCanvas.js';

const NOTE_GAP_S = 0.55;

export default function SpeedPreview({ settings }) {
  const canvasRef = useRef(null);
  useSharpCanvas(canvasRef);

  useEffect(() => {
    const speed = SCROLL_SPEED * settings.scrollSpeed;
    const startMs = performance.now();
    const particles = [];
    let hitEffects = [];
    let nextNote = 1; // index of the next note to reach the hit line
    let raf;

    function draw() {
      const canvas = canvasRef.current;
      const timeS = (performance.now() - startMs) / 1000;

      while (nextNote * NOTE_GAP_S <= timeS) {
        const lane = nextNote % LANE_COUNT;
        hitEffects.push({ lane, size: NOTE_SIZE, opacity: 0.9 });
        if (settings.particles) spawnParticles(particles, lane);
        nextNote++;
      }
      updateParticles(particles);
      for (const fx of hitEffects) {
        fx.size += 5;
        fx.opacity -= 0.035;
      }
      hitEffects = hitEffects.filter((fx) => fx.opacity > 0);

      const notes = [];
      for (let i = nextNote; ; i++) {
        const y = HIT_ZONE_Y - speed * (i * NOTE_GAP_S - timeS);
        if (y < -NOTE_SIZE) break;
        notes.push({ lane: i % LANE_COUNT, y, active: true });
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(canvas.width / CANVAS_W, 0, 0, canvas.height / CANVAS_H, 0, 0);
      drawFrame(ctx, {
        notes, hitEffects, particles, feedback: [], laneFlashes: [], freqData: null, countdownS: 0,
      });
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [settings]);

  return <canvas ref={canvasRef} className="speed-preview" role="img" aria-label="Preview of notes falling at the chosen speed" />;
}
