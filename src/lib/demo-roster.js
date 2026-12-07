// Synthetic demo roster (SPEC.md Section 4.3). Not real people.
export const DEMO_PLAYERS = [
  { id: 1, name: 'Ada', gender: 'F', rating: 5 },
  { id: 2, name: 'Ben', gender: 'M', rating: 4 },
  { id: 3, name: 'Cal', gender: 'M', rating: 4 },
  { id: 4, name: 'Dee', gender: 'F', rating: 3 },
  { id: 5, name: 'Eli', gender: 'M', rating: 3 },
  { id: 6, name: 'Fay', gender: 'F', rating: 3 },
  { id: 7, name: 'Gus', gender: 'M', rating: 3 },
  { id: 8, name: 'Hal', gender: 'M', rating: 2 },
  { id: 9, name: 'Ivy', gender: 'F', rating: 2 },
  { id: 10, name: 'Jay', gender: 'M', rating: 2 },
  { id: 11, name: 'Kim', gender: 'F', rating: 1 },
  { id: 12, name: 'Lou', gender: 'M', rating: 4 },
  { id: 13, name: 'Max', gender: 'O', rating: 3 },
  { id: 14, name: 'Ned', gender: 'M', rating: 2 },
];

export const DEMO_RULES = [
  { id: 15, a: 1, b: 2, type: 'apart' },
  { id: 16, a: 3, b: 4, type: 'together' },
];

export const demoRoster = () => ({
  players: DEMO_PLAYERS.map((p) => ({ ...p })),
  rules: DEMO_RULES.map((r) => ({ ...r })),
  nextId: 17,
});
