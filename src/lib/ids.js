import { signup } from './config.js';

// A 5-character session code from the unambiguous alphabet.
export function makeCode(random = Math.random) {
  const { codeAlphabet, codeLength } = signup;
  let code = '';
  for (let i = 0; i < codeLength; i++) {
    code += codeAlphabet[Math.floor(random() * codeAlphabet.length)];
  }
  return code;
}

// Uppercase and strip anything that isn't A-Z or 0-9.
export function normalizeCode(raw) {
  return String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function slugify(name) {
  const slug = String(name ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'roster';
}
