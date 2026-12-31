import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { copyOldSavedData } from './storage.js';
import { loadSettings, saveSettings } from './settings.js';

let store;

beforeEach(() => {
  store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => { store.set(key, value); },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const oldSettings = JSON.stringify({ scrollSpeed: 1.5, particles: false });
const oldScores = JSON.stringify([{ name: 'Sam', score: 7375 }]);

describe('copyOldSavedData', () => {
  it('brings settings and scores over from the old name', () => {
    store.set('beatstrike-settings', oldSettings);
    store.set('beatstrike_leaderboard', oldScores);
    copyOldSavedData();
    expect(loadSettings()).toEqual({ scrollSpeed: 1.5, particles: false });
    expect(store.get('anybeat_leaderboard')).toBe(oldScores);
  });

  it('leaves the old copy in place', () => {
    store.set('beatstrike-settings', oldSettings);
    copyOldSavedData();
    expect(store.get('beatstrike-settings')).toBe(oldSettings);
  });

  it('does not undo a setting changed after the first copy', () => {
    store.set('beatstrike-settings', oldSettings);
    copyOldSavedData();
    saveSettings({ scrollSpeed: 0.75 });
    copyOldSavedData();
    expect(loadSettings().scrollSpeed).toBe(0.75);
  });

  it('adds nothing for a new player', () => {
    copyOldSavedData();
    expect(store.size).toBe(0);
    expect(loadSettings()).toEqual({ scrollSpeed: 1, particles: true });
  });

  it('still copies one key when the other fails, and never throws', () => {
    store.set('beatstrike-settings', oldSettings);
    store.set('beatstrike_leaderboard', oldScores);
    localStorage.setItem = (key, value) => {
      if (key === 'anybeat-settings') throw new Error('QuotaExceededError');
      store.set(key, value);
    };
    expect(copyOldSavedData).not.toThrow();
    expect(store.get('anybeat_leaderboard')).toBe(oldScores);
  });
});
