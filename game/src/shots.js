// The screenshot scenes behind ?shot=start|play|forge|end. Each one plays
// the real rules forward from a fresh game for a fixed number of steps,
// steered by a simple autopilot (always pick the tile that fits, except
// the end scene, which sometimes picks a wrong tile, as a hurried player
// does), so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { SCREEN_FORGED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { anyWrongTileIndex, nextCorrectTileIndex, placeTile, startGame, tick } from './forge.js';
import { STEP } from './config.js';

const START_SECONDS = 5;

/**
 * Set `game` to the named scene (start, play, forge or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'play') return stagePlay(game);
  if (name === 'forge') return stageForge(game);
  if (name === 'end') return stageEnd(game);
  return stageStart(game);
}

function stageStart(game) {
  // The title screen, breathing for a few seconds like a real visit.
  // Best is fixed to 0 here so the cover is identical on every capture.
  game.best = 0;
  for (let i = 0; i < START_SECONDS / STEP; i += 1) tick(game, STEP);
  return { screen: SCREEN_TITLE };
}

function stagePlay(game) {
  startGame(game);
  game.best = 0;
  // Forge all but the last syllable of round 1, so the frame shows a
  // locked green tile, an empty slot still waiting, the clue, the rack
  // and the furnace mid-drain.
  const toPlace = Math.max(1, game.entry.parts.length - 1);
  for (let placed = 0; placed < toPlace; placed += 1) {
    const index = nextCorrectTileIndex(game);
    if (index < 0) break;
    placeTile(game, index);
  }
  game.timeLeft = 37;
  return { screen: SCREEN_PLAY };
}

function stageForge(game) {
  startGame(game);
  game.best = 0;
  // Forge round 1 completely: the FORGED banner, held in place.
  for (let guard = 0; guard < 10; guard += 1) {
    const index = nextCorrectTileIndex(game);
    if (index < 0) break;
    if (placeTile(game, index) === 'forged') break;
  }
  game.holdBanner = true;
  return { screen: SCREEN_FORGED };
}

function stageEnd(game) {
  startGame(game);
  // Play all ten rounds: mostly right, sometimes wrong, until the forge
  // cools and the end screen shows the rank and the forged words.
  let guard = 0;
  while (game.screen !== SCREEN_OVER && guard < 4000) {
    guard += 1;
    if (game.screen === 'play') {
      const wrong = anyWrongTileIndex(game);
      const correct = nextCorrectTileIndex(game);
      // One wrong pick early in each round, then the right ones.
      const pickWrong = game.mistakesThisRound === 0 && wrong >= 0 && game.round % 3 === 0;
      placeTile(game, pickWrong ? wrong : correct);
    } else if (game.screen === 'forged') {
      game.bannerTime = 0;
      tick(game, STEP);
    } else {
      tick(game, STEP);
    }
  }
  // Best is the game's own score here, so the end screen is identical on
  // every capture no matter what an earlier visit stored.
  game.best = game.score;
  return { screen: SCREEN_OVER };
}
