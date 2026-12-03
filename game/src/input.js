// Mouse and keyboard: translate a click or a key into a game action.
// Hit-testing uses the same rectangles the renderer draws, so a button
// that looks clickable is clickable.
import { FIELD } from './config.js';
import { placeTile, startGame, useHint } from './forge.js';
import { hitTargets } from './render.js';
import { isMuted, playSound, setMuted } from './audio.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Run one hit target's action. Returns true when something happened. */
export function activate(game, kind, index) {
  if (kind === 'start' || kind === 'again') {
    startGame(game);
    playSound('click');
    return true;
  }
  if (kind === 'tile') {
    const result = placeTile(game, index);
    return result !== null;
  }
  if (kind === 'hint') {
    const ok = useHint(game);
    if (ok) playSound('click');
    return ok;
  }
  if (kind === 'mute') {
    setMuted(!isMuted());
    game.muted = isMuted();
    return true;
  }
  if (kind === 'advance') {
    // Skip the banner: jump straight to the next round or the end screen.
    game.bannerTime = 0;
    return true;
  }
  return false;
}

export function attachInput(canvas, game) {
  canvas.addEventListener('click', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    for (const target of hitTargets(game)) {
      if (inside(point, target.rect)) {
        activate(game, target.kind, target.index);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      setMuted(!isMuted());
      game.muted = isMuted();
      return;
    }
    if (game.screen === 'title' && (key === 'enter' || key === ' ')) {
      event.preventDefault();
      activate(game, 'start');
      return;
    }
    if (game.screen === 'over' && (key === 'enter' || key === ' ')) {
      event.preventDefault();
      activate(game, 'again');
      return;
    }
    if (game.screen === 'forged' && (key === 'enter' || key === ' ')) {
      event.preventDefault();
      activate(game, 'advance');
      return;
    }
    if (game.screen !== 'play') return;
    if (key === 'h') {
      activate(game, 'hint');
      return;
    }
    const digit = Number.parseInt(key, 10);
    if (digit >= 1 && digit <= game.rack.length) {
      activate(game, 'tile', digit - 1);
    }
  });
}
