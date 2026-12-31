import { describe, it, expect } from 'vitest';
import { cleanTitle, titleLang, titlePieces, titleShape } from './title.js';

describe('cleanTitle', () => {
  it.each([
    ['Hush.mp3', 'Hush'],
    ['03_-_The_Paper_Lanterns_-_Slow_Fuse_(Official_Video)_[HQ]_320kbps_FINAL(2).mp3', 'The Paper Lanterns - Slow Fuse'],
    ['07 Rain (Official Music Video).MP3', 'Rain'],
    ['3. Rain [Official Audio].flac', 'Rain'],
    ['Rain (1).mp3', 'Rain'],
    ['夜明けのペーパームーン.mp3', '夜明けのペーパームーン'],
  ])('cleans %s', (file, expected) => {
    expect(cleanTitle(file)).toBe(expected);
  });

  it.each([
    ['99 Problems.mp3', '99 Problems'],
    ['7.5.mp3', '7.5'],
    ['24-7.mp3', '24-7'],
    ['1979 (Live).mp3', '1979 (Live)'],
    ['The Final.mp3', 'The Final'],
    ['Song (Extended Version).mp3', 'Song (Extended Version)'],
    ['Video.mp3', 'Video'],
  ])('leaves real title words alone in %s', (file, expected) => {
    expect(cleanTitle(file)).toBe(expected);
  });

  it('keeps the name when everything in it looks like a tag', () => {
    expect(cleanTitle('[HQ].mp3')).toBe('[HQ]');
  });

  it('always returns something to show', () => {
    expect(cleanTitle('.mp3')).toBe('Untitled song');
    expect(cleanTitle('')).toBe('Untitled song');
    expect(cleanTitle(undefined)).toBe('Untitled song');
  });

  it('joins the split characters macOS uses in filenames', () => {
    expect(cleanTitle('비 오는 날.mp3'.normalize('NFD'))).toBe('비 오는 날');
  });
});

describe('titleLang', () => {
  it('recognises Japanese and Korean, and leaves the rest to the browser', () => {
    expect(titleLang('夜明けの月')).toBe('ja');
    expect(titleLang('비 오는 날')).toBe('ko');
    expect(titleLang('Hush')).toBeUndefined();
    expect(titleLang('مطر')).toBeUndefined();
  });
});

describe('titlePieces', () => {
  it('breaks Japanese between words, keeping particles with their word', () => {
    expect(titlePieces('夜明けのペーパームーン')).toEqual(['夜明けの', 'ペーパー', 'ムーン']);
  });

  it('never loses or reorders a character', () => {
    for (const title of ['眠れない夜に君と歩いた海沿いの長い道', 'あいのうた (Live) 2', 'ー']) {
      expect(titlePieces(title).join('')).toBe(title);
    }
  });

  it('leaves other languages to the browser', () => {
    expect(titlePieces('The Paper Lanterns')).toEqual(['The Paper Lanterns']);
  });
});

describe('titleShape', () => {
  it('is stable for a song and never picks the paper-coloured lane', () => {
    for (const title of ['Hush', 'Rain', '夜明けの月', '비 오는 날', '']) {
      expect(titleShape(title)).toBe(titleShape(title));
      expect([0, 1, 2]).toContain(titleShape(title));
    }
  });
});
