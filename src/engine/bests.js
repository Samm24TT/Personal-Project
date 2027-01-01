// =============================================================================
// Anybeat — Personal Bests (localStorage)
// =============================================================================
// Keeps the player's best run of each song in this browser.  One best covers
// every speed setting: speed changes how long a note is on screen, but not the
// notes, the hit windows or the points.
// =============================================================================

const STORAGE_KEY = 'anybeat-bests';

/**
 * Identify a song by its contents, so the same file is recognised when it is
 * uploaded again, even under another name.
 * @param {ArrayBuffer} arrayBuffer — raw file bytes
 * @returns {Promise<string | null>} null if the browser can't do it
 */
export async function getSongId(arrayBuffer) {
  try {
    // crypto.subtle only exists on https and localhost
    const hash = await crypto.subtle.digest('SHA-256', arrayBuffer);
    return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

/** Read every saved best.  Throws if storage is blocked. */
function readBests() {
  const raw = localStorage.getItem(STORAGE_KEY);
  try {
    const bests = JSON.parse(raw);
    return bests && typeof bests === 'object' && !Array.isArray(bests) ? bests : {};
  } catch {
    return {}; // damaged data: start again
  }
}

/**
 * Compare a finished run with the song's best, and save it if it scored higher.
 * The accuracy saved is the one from the best-scoring run.
 *
 * @param {string | null} songId
 * @param {{ score: number, accuracy: number }} run — accuracy is 0–1
 * @returns {{ isNew: boolean, score: number, saved: boolean } | null}
 *   the best score after this run, or null if bests can't be read here
 */
export function recordRun(songId, { score, accuracy }) {
  if (!songId) return null;

  let bests;
  try {
    bests = readBests();
  } catch {
    return null;
  }

  const savedScore = bests[songId]?.score;
  const previous = Number.isFinite(savedScore) ? savedScore : 0;
  if (score <= previous) return { isNew: false, score: previous, saved: true };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...bests, [songId]: { score, accuracy } }));
    return { isNew: true, score, saved: true };
  } catch {
    return { isNew: true, score, saved: false }; // storage is full
  }
}
