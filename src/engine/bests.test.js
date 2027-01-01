import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getSongId, recordRun } from './bests.js';
import { copyOldSavedData } from './storage.js';

const KEY = 'anybeat-bests';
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

const saved = () => JSON.parse(store.get(KEY));
const fail = (name) => () => { throw new DOMException('no', name); };

describe('getSongId', () => {
  const bytes = (...values) => new Uint8Array(values).buffer;

  it('gives the same file the same id every time', async () => {
    const id = await getSongId(bytes(1, 2, 3));
    expect(id).toMatch(/^[0-9a-f]{64}$/);
    expect(await getSongId(bytes(1, 2, 3))).toBe(id);
  });

  it('tells different files apart', async () => {
    expect(await getSongId(bytes(1, 2, 3))).not.toBe(await getSongId(bytes(1, 2, 4)));
  });

  it('returns null where the browser has no crypto.subtle', async () => {
    vi.stubGlobal('crypto', {});
    expect(await getSongId(bytes(1))).toBeNull();
  });
});

describe('recordRun', () => {
  it('saves the first run as a new best', () => {
    expect(recordRun('a', { score: 500, accuracy: 0.8 })).toEqual({ isNew: true, score: 500, saved: true });
    expect(saved()).toEqual({ a: { score: 500, accuracy: 0.8 } });
  });

  it('replaces the best with a higher score, and its accuracy', () => {
    recordRun('a', { score: 500, accuracy: 0.8 });
    expect(recordRun('a', { score: 600, accuracy: 0.7 }).isNew).toBe(true);
    expect(saved().a).toEqual({ score: 600, accuracy: 0.7 });
  });

  it('keeps the best after a lower or equal score', () => {
    recordRun('a', { score: 500, accuracy: 0.8 });
    const kept = { isNew: false, score: 500, saved: true };
    expect(recordRun('a', { score: 499, accuracy: 1 })).toEqual(kept);
    expect(recordRun('a', { score: 500, accuracy: 1 })).toEqual(kept);
    expect(saved().a).toEqual({ score: 500, accuracy: 0.8 });
  });

  it('keeps a separate best for each song', () => {
    recordRun('a', { score: 500, accuracy: 0.8 });
    expect(recordRun('b', { score: 100, accuracy: 0.5 }).isNew).toBe(true);
    expect(saved().a.score).toBe(500);
  });

  it('does not call a score of 0 a new best', () => {
    expect(recordRun('a', { score: 0, accuracy: 0 })).toEqual({ isNew: false, score: 0, saved: true });
    expect(store.size).toBe(0);
  });

  it.each(['{broken', 'null', '[]', '"text"', '{"a":null}', '{"a":{"score":"x"}}'])('recovers from damaged data: %s', (raw) => {
    store.set(KEY, raw);
    expect(recordRun('a', { score: 500, accuracy: 0.8 }).isNew).toBe(true);
    expect(saved().a.score).toBe(500);
  });

  it('returns null without a song id', () => {
    expect(recordRun(null, { score: 500, accuracy: 0.8 })).toBeNull();
    expect(store.size).toBe(0);
  });

  it('returns null when reading storage is blocked', () => {
    localStorage.getItem = fail('SecurityError');
    expect(recordRun('a', { score: 500, accuracy: 0.8 })).toBeNull();
  });

  it('returns null when the browser refuses access to localStorage itself', () => {
    vi.unstubAllGlobals();
    vi.stubGlobal('localStorage', undefined);
    expect(recordRun('a', { score: 500, accuracy: 0.8 })).toBeNull();
  });

  it('reports an unsaved best when storage is full, and keeps the old one', () => {
    recordRun('a', { score: 500, accuracy: 0.8 });
    localStorage.setItem = fail('QuotaExceededError');
    expect(recordRun('a', { score: 600, accuracy: 0.9 })).toEqual({ isNew: true, score: 600, saved: false });
    expect(saved().a.score).toBe(500);
  });

  it('never changes the old leaderboard', () => {
    const scores = JSON.stringify([{ name: 'Sam', score: 7375 }]);
    store.set('beatstrike_leaderboard', scores);
    copyOldSavedData();
    recordRun('a', { score: 9000, accuracy: 1 });
    expect(store.get('beatstrike_leaderboard')).toBe(scores);
    expect(store.get('anybeat_leaderboard')).toBe(scores);
  });
});
