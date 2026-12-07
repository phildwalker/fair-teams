// Central limits and tuning. Plain data, no browser globals.
export const limits = {
  nameMax: 40,
  players: 200,
  rosters: 50,
  perTeamMin: 1,
  perTeamMax: 50,
};

export const search = {
  attempts: 80,
  climbPasses: 100,
  genderWeight: 10,
  rulePenalty: 1000,
};

export const signup = {
  codeAlphabet: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  codeLength: 5,
  ttlDays: 7,
};

export const autosaveMs = 500;

export const DAY_MS = 24 * 60 * 60 * 1000;

export const GENDERS = ['', 'F', 'M', 'O'];

export const GENDER_LABELS = {
  '': 'Not set',
  F: 'Girl or woman',
  M: 'Boy or man',
  O: 'Other',
};

export const GENDER_SHORT = { '': '', F: 'F', M: 'M', O: 'O' };
