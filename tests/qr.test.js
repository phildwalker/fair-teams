import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeQR } from '../src/lib/qr.js';

const GOLDEN = [
  '111111101101001111111',
  '100000100110101000001',
  '101110100111101011101',
  '101110101001001011101',
  '101110101000101011101',
  '100000101011001000001',
  '111111101010101111111',
  '000000001111100000000',
  '100010111111011111001',
  '000111001011100101111',
  '101100101011001110010',
  '111001000100011010000',
  '001011100100111000110',
  '000000001110111001011',
  '111111101100110001010',
  '100000100001100100010',
  '101110101001001110101',
  '101110100001100001011',
  '101110100111001111000',
  '100000100100011000000',
  '111111101000111110101',
];

const toRows = (m) => m.map((r) => r.map((b) => (b ? '1' : '0')).join(''));

test('golden matrix for HELLO', () => {
  assert.deepEqual(toRows(makeQR('HELLO')), GOLDEN);
});

test('size table', () => {
  for (const [n, size] of [
    [5, 21],
    [14, 21],
    [15, 25],
    [100, 41],
    [300, 69],
    [600, 93],
  ]) {
    const m = makeQR('x'.repeat(n));
    assert.equal(m.length, size, `${n} bytes`);
    assert.ok(m.every((row) => row.length === size));
  }
});

test('throws past version 20', () => {
  assert.throws(() => makeQR('x'.repeat(2000)), { message: 'Text too long for QR code' });
});

export function hasFinder(m, r0, c0) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
      if (m[r0 + r][c0 + c] !== (ring !== 2)) return false;
    }
  }
  return true;
}

test('finder patterns at three corners', () => {
  for (const text of ['HELLO', 'https://example.invalid/join?code=ABCDE', 'y'.repeat(300)]) {
    const m = makeQR(text);
    const s = m.length;
    assert.ok(hasFinder(m, 0, 0));
    assert.ok(hasFinder(m, 0, s - 7));
    assert.ok(hasFinder(m, s - 7, 0));
  }
});
