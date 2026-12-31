// =============================================================================
// BeatStrike — Song Title
// =============================================================================
// The huge sideways title beside the lanes, with the song's shape behind it.
// Grows or shrinks to fill the space whatever its length or script.
// =============================================================================

import { Fragment, memo, useLayoutEffect, useRef } from 'react';
import { DISPLAY_FONT, LANES } from '../constants.js';
import { LANE_SHAPES } from '../engine/shapes.js';
import { cleanTitle, titleLang, titlePieces, titleShape } from '../engine/title.js';

const MAX_PX = 190;
const MIN_PX = 14;
/** Below this size, splitting a very long word beats shrinking further. */
const SPLIT_WORDS_BELOW_PX = 36;

/** Set the largest font size at which `el` fits inside `box`; returns it. */
function fitSize(el, box) {
  const fits = (px) => {
    el.style.fontSize = `${px}px`;
    return el.scrollWidth <= box.clientWidth && el.offsetHeight <= box.clientHeight;
  };
  let low = MIN_PX;
  let high = MAX_PX;
  while (high - low > 1) {
    const mid = (low + high) / 2;
    if (fits(mid)) low = mid;
    else high = mid;
  }
  el.style.fontSize = `${low}px`;
  return low;
}

function fitTitle(el, box) {
  el.style.overflowWrap = 'normal';
  if (fitSize(el, box) < SPLIT_WORDS_BELOW_PX) {
    el.style.overflowWrap = 'anywhere';
    fitSize(el, box);
  }
}

function SongTitle({ fileName }) {
  const boxRef = useRef(null);
  const titleRef = useRef(null);
  const title = cleanTitle(fileName);
  const lane = titleShape(title);
  const { radius, points } = LANE_SHAPES[lane];

  useLayoutEffect(() => {
    const el = titleRef.current;
    const box = boxRef.current;
    let mounted = true;

    // Runs once straight away, then whenever the space changes
    const observer = new ResizeObserver(() => fitTitle(el, box));
    observer.observe(box);

    // Fit again once the letters this title needs have loaded
    document.fonts.load(`40px ${DISPLAY_FONT}`, title)
      .then(() => { if (mounted) fitTitle(el, box); })
      .catch(() => { /* the fallback font is already fitted */ });

    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [title]);

  return (
    <div className="spine">
      <svg className="spine-art" viewBox="-60 -60 120 120" aria-hidden="true" style={{ color: LANES[lane].color }}>
        {radius ? <circle r={radius} /> : <polygon points={points.join(' ')} />}
      </svg>
      <div className="title-box" ref={boxRef}>
        <h1 className="song-title" ref={titleRef} lang={titleLang(title)} dir="auto">
          {titlePieces(title).map((piece, i) => <Fragment key={i}>{i > 0 && <wbr />}{piece}</Fragment>)}
        </h1>
      </div>
    </div>
  );
}

export default memo(SongTitle);
