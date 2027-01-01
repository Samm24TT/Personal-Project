// =============================================================================
// Anybeat — Results
// =============================================================================
// The finished poster: the player's score beside a print of the whole run.
// =============================================================================

import { useEffect, useRef } from 'react';
import { CANVAS_W, CANVAS_H } from '../constants.js';
import { drawPrint, printSlip } from '../engine/print.js';
import { cleanTitle, titleShape } from '../engine/title.js';
import FitTitle from './FitTitle.jsx';
import LaneShape from './LaneShape.jsx';
import './Results.css';

/** Below this accuracy the poster also looks short of ink. */
const DRY_INK_BELOW = 0.6;

function verdict(hits, total) {
  if (total === 0) return 'This song had no notes to play.';
  if (hits === total) return `Perfect print. You hit all ${total} notes.`;
  const count = `You hit ${hits} of ${total} notes.`;
  const accuracy = hits / total;
  if (accuracy >= 0.9) return `Clean print. ${count}`;
  if (accuracy >= DRY_INK_BELOW) return `Good print, with a few gaps. ${count}`;
  return `Rough print. ${count} The empty outlines are the ones you missed.`;
}

/** How this run compares with the player's best for the song. */
function Best({ best }) {
  if (!best) return <p className="results-best">This browser can’t save your best score.</p>;
  if (!best.isNew) return <p className="results-best">Your best: <strong>{best.score.toLocaleString('en')}</strong></p>;
  return (
    <p className="results-best">
      <strong className="results-new-best">New best!</strong>
      {!best.saved && ' This browser has no room to save it.'}
    </p>
  );
}

function Print({ notes, slip }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const observer = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(canvas.width / CANVAS_W, 0, 0, canvas.height / CANVAS_H, 0, 0);
      drawPrint(ctx, notes, slip);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [notes, slip]);

  return <canvas ref={canvasRef} className="print" role="img" aria-label="Every note in the song, in order: hits are solid, misses are outlines" />;
}

/**
 * @param {{
 *   fileName: string,
 *   stats: {
 *     score: number,
 *     maxCombo: number,
 *     notes: Array<{ lane: number, result: string }>,
 *     hits: number,
 *     accuracy: number,        // 0–1
 *     best: { isNew: boolean, score: number, saved: boolean } | null,
 *   },
 *   onReplay: () => void,
 *   onHome: () => void,
 * }} props
 */
export default function Results({ fileName, stats, onReplay, onHome }) {
  const total = stats.notes.length;
  const { hits, accuracy, best } = stats;
  const slip = total > 0 ? printSlip(accuracy) : 0;
  const score = stats.score.toLocaleString('en');

  return (
    <main className="results" data-dry={(total > 0 && accuracy < DRY_INK_BELOW) || undefined} style={{ '--slip': slip }}>
      <div className="results-words">
        <div className="results-title">
          <LaneShape className="results-art" lane={titleShape(cleanTitle(fileName))} />
          <FitTitle fileName={fileName} />
        </div>

        <dl className="results-stats">
          <div className="results-score"><dt>Score</dt><dd style={{ '--chars': score.length }}>{score}</dd></div>
          <div><dt>Accuracy</dt><dd>{Math.round(accuracy * 100)}%</dd></div>
          <div><dt>Best combo</dt><dd>{stats.maxCombo}</dd></div>
        </dl>
        {total > 0 && <Best best={best} />}
        <p className="results-verdict">{verdict(hits, total)}</p>

        <div className="results-buttons">
          <button type="button" className="poster-button poster-button--main" onClick={onReplay}>Play again</button>
          <button type="button" className="poster-button" onClick={onHome}>Choose another song</button>
        </div>
      </div>

      <Print notes={stats.notes} slip={slip} />

      {/* Dry ink: knocks uneven holes out of the shape behind the title */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="dry-ink" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="4" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -14 0 0 8.1" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" />
        </filter>
      </svg>
    </main>
  );
}
