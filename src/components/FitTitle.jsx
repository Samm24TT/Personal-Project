// =============================================================================
// BeatStrike — Fitted Title
// =============================================================================
// A song title as large as its box allows, whatever its length or script.
// The parent gives .title-box its size.
// =============================================================================

import { Fragment, memo, useLayoutEffect, useRef } from 'react';
import { DISPLAY_FONT } from '../constants.js';
import { cleanTitle, titleLang, titlePieces } from '../engine/title.js';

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

function FitTitle({ fileName }) {
  const boxRef = useRef(null);
  const titleRef = useRef(null);
  const title = cleanTitle(fileName);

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
    <div className="title-box" ref={boxRef}>
      <h1 className="song-title" ref={titleRef} lang={titleLang(title)} dir="auto">
        {titlePieces(title).map((piece, i) => <Fragment key={i}>{i > 0 && <wbr />}{piece}</Fragment>)}
      </h1>
    </div>
  );
}

export default memo(FitTitle);
