// Sign-up service interface (both implementations follow it):
//
//   createSession()                              -> Promise<{ code, createdAt, expiresAt }>
//   closeSession(code)                           -> Promise<void>   sets open:false
//   watchSignups(code, onChange, onError)        -> unsubscribe     onChange(Signup[]) sorted by createdAt
//   removeSignup(code, id)                       -> Promise<void>
//   submitSignup({ code, name, gender, rating }) -> Promise<void>
//       rejects with an Error whose .code is 'NO_SESSION' | 'INVALID' | 'NETWORK'
//
// Signup { id, name, gender, rating, createdAt (ms), expiresAt (ms) }
// Implementations: ./firebase.js (real), ./fake.js (tests and demo mode).
// Pages receive a service object; they never import Firebase directly.

import { limits, GENDERS, DAY_MS, signup } from '../config.js';
import { normalizeCode } from '../ids.js';

export const ERRORS = {
  NO_SESSION: "That code isn't active. Check it with your coach.",
  NETWORK: "Couldn't sign you up. Check your connection and try again.",
};

export function signupError(code, message) {
  const err = new Error(message ?? ERRORS[code] ?? code);
  err.code = code;
  return err;
}

export const ttlMs = signup.ttlDays * DAY_MS;

// Validates and normalizes a submission. Returns the clean value or throws INVALID.
export function validateSignup({ code, name, gender, rating }) {
  const cleanCode = normalizeCode(code);
  if (cleanCode.length < 3 || cleanCode.length > signup.codeLength) {
    throw signupError('INVALID', `Enter the ${signup.codeLength}-character code from your coach.`);
  }
  const cleanName = String(name ?? '').trim();
  if (!cleanName) throw signupError('INVALID', "Enter the player's first name.");
  if (cleanName.length > limits.nameMax) {
    throw signupError('INVALID', `Use ${limits.nameMax} characters or fewer for the name.`);
  }
  const g = gender ?? '';
  if (!GENDERS.includes(g)) throw signupError('INVALID', 'Choose a gender option, or leave it as Not set.');
  const r = Number(rating);
  if (!Number.isInteger(r) || r < 1 || r > 5) throw signupError('INVALID', 'Choose a skill level from 1 to 5.');
  return { code: cleanCode, name: cleanName, gender: g, rating: r };
}

export function sortSignups(list) {
  return [...list].sort((a, b) => a.createdAt - b.createdAt || String(a.id).localeCompare(String(b.id)));
}
