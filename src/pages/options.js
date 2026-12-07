import { GENDER_LABELS } from '../lib/config.js';

export const GENDER_OPTIONS = [
  { value: '', label: 'Not set', ariaLabel: GENDER_LABELS[''] },
  { value: 'F', label: 'F', ariaLabel: GENDER_LABELS.F },
  { value: 'M', label: 'M', ariaLabel: GENDER_LABELS.M },
  { value: 'O', label: 'Other', ariaLabel: GENDER_LABELS.O },
];

export const SKILL_OPTIONS = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n), ariaLabel: `Skill ${n}` }));
