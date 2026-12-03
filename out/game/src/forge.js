// The forge itself: the whole game state and its rules. No drawing here,
// no input here — just words, sparks, streaks and scores, so the rules can
// be played forward by a human, by the screenshot autopilot, or by a test.
import {
  BEST_KEY,
  FLAWLESS_BONUS,
  HINT_COST,
  POINTS_PER_SECOND_LEFT,
  POINTS_PER_SYLLABLE,
  ROUND_SECONDS,
  ROUNDS,
  SPARKS_PER_ROUND,
  rankFor,
  streakMultiplier,
} from './config.js';
import { createRandom, shuffled } from './random.js';
import { tierForRound } from './words.js';

/** How long the FORGED / LOST banner stays up before the next round. */
export const BANNER_SECONDS = 2.4;

export function createGame(seed) {
  return {
    seed,
    screen: 'title', // title | play | forged | over
    score: 0,
    best: loadBest(),
    streak: 0,
    bestStreak: 0,
    round: 0,
    queue: [],
    entry: null, // the word being forged this round
    rack: [], // { text, slot, used, shake }
    slots: [], // rack index per slot, or -1 when empty
    sparksLeft: SPARKS_PER_ROUND,
    timeLeft: ROUND_SECONDS,
    hintUsed: false,
    mistakesThisRound: 0,
    placements: 0,
    correctPlacements: 0,
    flawlessCount: 0,
    forgedWords: [],
    lostWords: [],
    wordLog: [], // { word, won } in play order, for the end screen
    outcome: null, // { won, lines } shown on the forged banner
    bannerTime: 0,
    holdBanner: false, // screenshot scenes freeze the banner in place
    message: '',
    messageTime: 0,
    pendingSound: null,
    muted: false,
  };
}

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(game) {
  if (game.score <= game.best) return;
  game.best = game.score;
  try {
    window.localStorage.setItem(BEST_KEY, String(game.best));
  } catch {
    // A browser that refuses storage still plays fine.
  }
}

/** Deal ten words, one per round, no repeats inside a game. */
export function startGame(game) {
  const random = createRandom(game.seed);
  game.queue = [];
  for (let round = 1; round <= ROUNDS; round += 1) {
    const tier = tierForRound(round);
    const picks = shuffled(tier.words, random);
    game.queue.push({ tier, word: picks[(round - 1) % picks.length] });
  }
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.placements = 0;
  game.correctPlacements = 0;
  game.flawlessCount = 0;
  game.forgedWords = [];
  game.lostWords = [];
  game.wordLog = [];
  game.round = 0;
  setupRound(game);
}

/** Lay out the next round's slots and rack. */
export function setupRound(game) {
  const random = createRandom(game.seed * 1000 + game.round + 1);
  game.round += 1;
  const { tier, word } = game.queue[game.round - 1];
  game.entry = word;
  game.slots = word.parts.map(() => -1);
  const decoys = shuffled(
    tier.decoyPool.filter((d) => !word.parts.includes(d)),
    random,
  ).slice(0, tier.decoys);
  const tiles = word.parts.map((text, slot) => ({ text, slot, used: false, shake: 0 }));
  for (const text of decoys) tiles.push({ text, slot: -1, used: false, shake: 0 });
  game.rack = shuffled(tiles, random);
  game.sparksLeft = SPARKS_PER_ROUND;
  game.timeLeft = ROUND_SECONDS;
  game.hintUsed = false;
  game.mistakesThisRound = 0;
  game.screen = 'play';
  game.message = 'Click a tile — or press its number key.';
  game.messageTime = 4;
  game.outcome = null;
}

/** The rack index of the tile that belongs in the next empty slot. */
export function nextCorrectTileIndex(game) {
  const slot = game.slots.indexOf(-1);
  if (slot < 0) return -1;
  return game.rack.findIndex((t) => !t.used && t.slot === slot);
}

/** A rack index whose tile does NOT belong in the next empty slot. */
export function anyWrongTileIndex(game) {
  const slot = game.slots.indexOf(-1);
  if (slot < 0) return -1;
  return game.rack.findIndex((t) => !t.used && t.slot !== slot);
}

/**
 * Try to forge `rackIndex` into the next empty slot. A tile that fits locks
 * in green at once; one that does not shakes red, bounces back to the rack
 * and costs a spark. Returns 'correct' | 'wrong' | 'forged' | 'lost' | null.
 */
export function placeTile(game, rackIndex) {
  if (game.screen !== 'play') return null;
  const tile = game.rack[rackIndex];
  if (!tile || tile.used) return null;
  const slot = game.slots.indexOf(-1);
  if (slot < 0) return null;
  game.placements += 1;
  if (tile.slot === slot) {
    tile.used = true;
    game.slots[slot] = rackIndex;
    game.correctPlacements += 1;
    game.score += POINTS_PER_SYLLABLE;
    game.pendingSound = 'correct';
    if (game.slots.every((s) => s >= 0)) return forgeWord(game);
    game.message = `That fits! +${POINTS_PER_SYLLABLE}`;
    game.messageTime = 1.6;
    return 'correct';
  }
  tile.shake = 0.45;
  game.sparksLeft -= 1;
  game.mistakesThisRound += 1;
  game.pendingSound = 'wrong';
  if (game.sparksLeft <= 0) {
    game.message = 'Out of sparks — the word cools unforged.';
    return loseRound(game, 'The sparks are spent.');
  }
  game.message = `That syllable doesn’t fit here — ${game.sparksLeft} spark${game.sparksLeft === 1 ? '' : 's'} left.`;
  game.messageTime = 2;
  return 'wrong';
}

/** The word is complete: pay the time and flawless bonuses, raise the streak. */
function forgeWord(game) {
  const flawless = game.mistakesThisRound === 0 && !game.hintUsed;
  if (flawless) game.flawlessCount += 1;
  const timeBonus = Math.ceil(game.timeLeft) * POINTS_PER_SECOND_LEFT;
  const multiplier = streakMultiplier(game.streak);
  const bonus = (timeBonus + (flawless ? FLAWLESS_BONUS : 0)) * multiplier;
  game.score += bonus;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.forgedWords.push(game.entry.word);
  game.wordLog.push({ word: game.entry.word, won: true });
  const lines = [
    `${game.entry.parts.length} syllables × ${POINTS_PER_SYLLABLE}  +  furnace ${timeBonus}`,
    flawless ? `Flawless forge +${FLAWLESS_BONUS}` : null,
    multiplier > 1 ? `Streak ×${multiplier} (streak ${game.streak})` : null,
  ].filter(Boolean);
  game.outcome = { won: true, points: bonus, lines };
  game.screen = 'forged';
  game.bannerTime = BANNER_SECONDS;
  game.pendingSound = 'forged';
  game.message = '';
  return 'forged';
}

/** The round is lost: reveal the word, break the streak, move on. */
function loseRound(game, why) {
  game.streak = 0;
  game.lostWords.push(game.entry.word);
  game.wordLog.push({ word: game.entry.word, won: false });
  game.outcome = { won: false, points: 0, lines: [why, `The word was ${game.entry.word}`] };
  game.screen = 'forged';
  game.bannerTime = BANNER_SECONDS;
  game.pendingSound = 'lost';
  game.message = '';
  return 'lost';
}

/** Spend points to lock the next syllable in place. One hint per round. */
export function useHint(game) {
  if (game.screen !== 'play' || game.hintUsed) return false;
  const index = nextCorrectTileIndex(game);
  if (index < 0) return false;
  game.hintUsed = true;
  game.mistakesThisRound += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  const tile = game.rack[index];
  tile.used = true;
  const slot = game.slots.indexOf(-1);
  game.slots[slot] = index;
  game.correctPlacements += 1;
  game.placements += 1;
  game.pendingSound = 'hint';
  if (game.slots.every((s) => s >= 0)) {
    forgeWord(game);
    return true;
  }
  game.message = `Hint: ${tile.text} locks in (−${HINT_COST}).`;
  game.messageTime = 2;
  return true;
}

/** Advance timers: the furnace drains, the banner counts down. */
export function tick(game, dt) {
  for (const tile of game.rack) if (tile.shake > 0) tile.shake = Math.max(0, tile.shake - dt);
  if (game.messageTime > 0) game.messageTime = Math.max(0, game.messageTime - dt);
  if (game.screen === 'play') {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseRound(game, 'The furnace went cold.');
    }
  } else if (game.screen === 'forged' && !game.holdBanner) {
    game.bannerTime -= dt;
    if (game.bannerTime <= 0) advance(game);
  }
}

/** After a banner: the next round, or the end screen. */
function advance(game) {
  if (game.round >= ROUNDS) {
    game.screen = 'over';
    saveBest(game);
  } else {
    setupRound(game);
  }
}

/** End-screen summary, for the renderer. */
export function endStats(game) {
  const accuracy = game.placements === 0 ? 100 : Math.round((100 * game.correctPlacements) / game.placements);
  return {
    score: game.score,
    best: game.best,
    forged: game.forgedWords.length,
    rounds: ROUNDS,
    accuracy,
    bestStreak: game.bestStreak,
    flawless: game.flawlessCount,
    rank: rankFor(game.score),
  };
}
