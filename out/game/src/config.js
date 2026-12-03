// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One full game: ten words to forge, easy two-syllable words first. */
export const ROUNDS = 10;

/** Seconds of furnace heat per round; the bar drains while you think. */
export const ROUND_SECONDS = 60;

/** Sparks (mistakes) allowed per round before the word is lost. */
export const SPARKS_PER_ROUND = 3;

/** Points for one syllable locked in its right slot. */
export const POINTS_PER_SYLLABLE = 10;

/** Time bonus per second left on the furnace when a word is forged. */
export const POINTS_PER_SECOND_LEFT = 2;

/** Bonus for forging a word with no mistake and no hint. */
export const FLAWLESS_BONUS = 50;

/** Points a hint costs; one hint per round, it locks the next syllable. */
export const HINT_COST = 25;

/** Streak multiplier: x2 from a 3-round streak, x3 from a 5-round streak. */
export function streakMultiplier(streak) {
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

/** Rank titles on the end screen, by final score. */
export const RANKS = [
  { min: 1400, title: 'GRAND WORDSMITH', line: 'The forge sings your name.' },
  { min: 1000, title: 'MASTER SMITH', line: 'Steel bends to your syllables.' },
  { min: 600, title: 'JOURNEYMAN SMITH', line: 'A steady hand, a hot forge.' },
  { min: 0, title: 'APPRENTICE SMITH', line: 'Every master was once a beginner.' },
];

export function rankFor(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank;
  return RANKS[RANKS.length - 1];
}

export const PALETTE = {
  backdrop: '#171310',
  backdropTop: '#241b14',
  panel: '#2a211a',
  panelEdge: '#4a3826',
  slotEmpty: '#241c15',
  slotEdge: '#6b543a',
  tile: '#f2e3c6',
  tileEdge: '#b08d4f',
  tileText: '#241a10',
  tileUsed: '#3a2f24',
  correct: '#4ade80',
  correctDark: '#166534',
  wrong: '#f87171',
  ember: '#f59e0b',
  flame: '#ea580c',
  gold: '#fbbf24',
  text: '#f5efe6',
  muted: '#b8a88f',
  dim: '#7d6f5c',
  clue: '#ffe9b8',
  hint: '#93c5fd',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'syllable-smith.best';
