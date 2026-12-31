// =============================================================================
// Anybeat — Saved Data
// =============================================================================
// The app used to be called BeatStrike, and saved its data under that name.
// =============================================================================

/** Old key → new key. */
const RENAMED_KEYS = {
  'beatstrike-settings': 'anybeat-settings',
  // Scores are no longer shown, but players keep the ones they have
  'beatstrike_leaderboard': 'anybeat_leaderboard',
};

/**
 * Copy data saved under the old name to the new keys.  Never overwrites newer
 * data, and leaves the old copy in place.  Call before anything reads storage.
 */
export function copyOldSavedData() {
  for (const [oldKey, newKey] of Object.entries(RENAMED_KEYS)) {
    try {
      const saved = localStorage.getItem(oldKey);
      if (saved !== null && localStorage.getItem(newKey) === null) {
        localStorage.setItem(newKey, saved);
      }
    } catch {
      // Storage full or blocked: the game still works with default settings
    }
  }
}
