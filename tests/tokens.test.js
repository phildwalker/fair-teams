import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colors, spacing } from '../src/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src', 'styles.css'), 'utf8');

test('styles.css custom properties match tokens.js colors and spacing', () => {
  for (const [name, value] of Object.entries(colors)) {
    const m = css.match(new RegExp(`--color-${name}:\\s*([^;]+);`));
    assert.ok(m, `missing --color-${name}`);
    assert.equal(m[1].trim().toLowerCase(), value.toLowerCase(), `--color-${name}`);
  }
  for (const [name, value] of Object.entries(spacing)) {
    const m = css.match(new RegExp(`--space-${name}:\\s*([^;]+);`));
    assert.ok(m, `missing --space-${name}`);
    assert.equal(m[1].trim(), `${value}px`);
  }
});

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

test('no hex colors in components or pages (only tokens.js and styles.css :root)', () => {
  const files = walk(join(root, 'src')).filter(
    (f) => /\.(jsx?|css)$/.test(f) && !f.endsWith('tokens.js') && !f.endsWith('styles.css'),
  );
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/, f);
  }
});

test('no external URLs in src', () => {
  for (const f of walk(join(root, 'src'))) {
    const text = readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /https?:\/\/(?!example\.invalid)[a-z0-9.-]+\.[a-z]{2,}/i, f);
  }
});
