// =============================================================================
// BeatStrike — Scoring & Hit Judgement
// =============================================================================

import {
  PERFECT_WINDOW,
  GOOD_WINDOW,
  MISS_WINDOW,
  SCORE_PERFECT,
  SCORE_GOOD,
  SCORE_MISS,
} from '../constants.js';

/**
 * Result of judging a note hit.
 * @typedef {{ result: 'perfect' | 'good' | 'miss', points: number, combo: number }} HitResult
 */

/**
 * Find the note a keypress should be judged against: the closest unresolved
 * note in the lane, as long as it is within MISS_WINDOW. Presses further away
 * than that match nothing, so a stray key can't use up a distant note.
 *
 * @param {Array<{ lane: number, targetMs: number, active: boolean, hit: boolean }>} notes
 * @param {number} lane
 * @param {number} currentTimeMs
 * @returns {{ note: object, diffMs: number } | null}
 */
export function findHittableNote(notes, lane, currentTimeMs) {
  let closest = null;
  let closestDiff = Infinity;
  for (const note of notes) {
    if (!note.active || note.hit || note.lane !== lane) continue;
    const diff = Math.abs(currentTimeMs - note.targetMs);
    if (diff <= MISS_WINDOW && diff < closestDiff) {
      closestDiff = diff;
      closest = note;
    }
  }
  return closest ? { note: closest, diffMs: closestDiff } : null;
}

/**
 * Judge a player's keypress against a note.
 *
 * @param {number} timeDiffMs — absolute difference between current time and note.targetMs
 * @param {number} combo    — current combo count (before this hit)
 * @returns {HitResult}
 */
export function judgeHit(timeDiffMs, combo) {
  let result;
  let basePoints;

  if (timeDiffMs <= PERFECT_WINDOW) {
    result = 'perfect';
    basePoints = SCORE_PERFECT;
  } else if (timeDiffMs <= GOOD_WINDOW) {
    result = 'good';
    basePoints = SCORE_GOOD;
  } else {
    result = 'miss';
    basePoints = SCORE_MISS;
  }

  const newCombo = result === 'miss' ? 0 : combo + 1;
  const multiplier = 1 + Math.floor(newCombo / 10) * 0.5;
  const points = Math.round(basePoints * multiplier);

  return { result, points, combo: newCombo };
}

/**
 * Create a "miss" judgement (player didn't press, or note scrolled past).
 *
 * @returns {HitResult}
 */
export function judgeMiss() {
  return {
    result: 'miss',
    points: SCORE_MISS,
    combo: 0,             // miss always breaks the combo
  };
}

/** Colour to use for feedback text. */
export const FEEDBACK_COLORS = {
  perfect: '#ffd93d',   // gold
  good:    '#ffffff',   // white
  miss:    '#ff6b6b',   // red
};
