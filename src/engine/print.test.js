import { describe, it, expect } from 'vitest';
import { printLayout, printSlip } from './print.js';
import { CANVAS_W, CANVAS_H } from '../constants.js';

describe('printLayout', () => {
  it.each([1, 2, 5, 17, 60, 247, 600, 2400, 12000])('fits all %i notes inside the poster', (count) => {
    const { cols, cell, left, top } = printLayout(count);
    const rows = Math.ceil(count / cols);
    expect(cols * rows).toBeGreaterThanOrEqual(count);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + cols * cell).toBeLessThanOrEqual(CANVAS_W);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top + rows * cell).toBeLessThanOrEqual(CANVAS_H);
  });

  it('never lines the lanes up into stripes', () => {
    for (let count = 1; count < 1500; count++) {
      expect(printLayout(count).cols % 4).not.toBe(0);
    }
  });
});

describe('printSlip', () => {
  it('keeps a clean run in place and slips fully on a very rough one', () => {
    expect(printSlip(1)).toBe(0);
    expect(printSlip(0.9)).toBe(0);
    expect(printSlip(0.6)).toBeCloseTo(0.5);
    expect(printSlip(0.28)).toBe(1);
    expect(printSlip(0)).toBe(1);
  });
});
