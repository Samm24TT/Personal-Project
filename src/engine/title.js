// =============================================================================
// BeatStrike — Song Title Display
// =============================================================================
// Turns an uploaded filename into a title fit for a poster.  Display only: the
// leaderboard still stores the original filename.
// =============================================================================

/**
 * Clean up a filename for display: drops the extension, track number and
 * common download tags.  Never returns an empty string for a non-empty name.
 * @param {string} fileName
 * @returns {string}
 */
export function cleanTitle(fileName) {
  // NFC: macOS filenames store accents and Korean/Japanese marks as separate
  // characters, which many fonts draw badly
  const base = (fileName ?? '')
    .normalize('NFC')
    .replace(/\.(mp3|wav|ogg|flac|aac|m4a)$/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const cleaned = base
    // "... 320kbps FINAL(2)": the bitrate and everything after it is noise
    .replace(/[([]?\b\d{2,3}\s?kbps\b.*$/i, ' ')
    .replace(/[([]\s*(official\s+)?((music|lyrics?|hd|hq|4k)\s+)*(video|audio|visuali[sz]er|lyrics?|mv|hd|hq|4k)\s*[)\]]/gi, ' ')
    // "song(1)": the browser's name for a repeated download
    .replace(/\s*\(\d{1,2}\)\s*$/, ' ')
    // "03 - Title", "3. Title", "03 Title"
    .replace(/^\s*(\d{1,2}\s*[-.]\s+|0\d\s*[-.]?\s*(?=\D))/, '')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || base || 'Untitled song';
}

/**
 * Guess the language from the script, so the browser breaks lines properly.
 * @param {string} title
 * @returns {'ja' | 'ko' | undefined}
 */
export function titleLang(title) {
  if (/[\u3040-\u30ff]/.test(title)) return 'ja';
  if (/[\uac00-\ud7af]/.test(title)) return 'ko';
  return undefined;
}

/**
 * Split a title into the pieces a line may break between.  Japanese has no
 * spaces, and browsers will otherwise break in the middle of a word.  Endings
 * and particles (hiragana) stay with the word before them.
 * @param {string} title
 * @returns {string[]} pieces that join back into the title
 */
export function titlePieces(title) {
  if (titleLang(title) !== 'ja' || !Intl.Segmenter) return [title];
  const pieces = [];
  for (const { segment } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(title)) {
    const startsWord = /^[\p{L}\p{N}(（「『]/u.test(segment) && !/^[\u3040-\u309fー]/.test(segment);
    if (pieces.length === 0 || startsWord) pieces.push(segment);
    else pieces[pieces.length - 1] += segment;
  }
  return pieces;
}

/**
 * Pick the lane shape printed behind a title.  The same song always gets the
 * same shape.  Lane 3 is skipped: it is paper-coloured, so it would vanish on
 * the light poster.
 * @param {string} title
 * @returns {0 | 1 | 2}
 */
export function titleShape(title) {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return hash % 3;
}
