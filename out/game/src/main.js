// Boot: size the canvas to the window, run the fixed-step loop, and, for
// ?shot=start|play|forge|end, stage one deterministic scene instead and
// raise window.__shotReady once it is drawn, for the screenshot driver.
import { FIELD, STEP } from './config.js';
import { createGame, tick } from './forge.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;
const shot = params.get('shot');

const game = createGame(seed);

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}

window.addEventListener('resize', resize);
resize();
attachInput(canvas, game);

function announce() {
  if (game.screen === 'title') status.textContent = 'Syllable Smith. Press Enter to start forging words from their syllables.';
  else if (game.screen === 'play') status.textContent = `Round ${game.round} of 10. Clue: ${game.entry.clue}. Score ${game.score}.`;
  else if (game.screen === 'forged') status.textContent = game.outcome?.won ? `Forged ${game.entry.word}.` : `Lost ${game.entry.word}.`;
  else if (game.screen === 'over') status.textContent = `Game over. Score ${game.score}.`;
}

if (shot) {
  const staged = stageShot(shot, game);
  game.screen = staged.screen;
  resize();
  render(ctx, game, 0);
  announce();
  window.__shotReady = true;
  window.__game = game;
} else {
  let last = performance.now();
  let accumulator = 0;
  let clock = 0;
  let lastScreen = game.screen;
  window.__game = game;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      tick(game, STEP);
      accumulator -= STEP;
    }
    clock += dt;
    if (game.pendingSound) {
      playSound(game.pendingSound);
      game.pendingSound = null;
    }
    if (game.screen !== lastScreen) {
      lastScreen = game.screen;
      announce();
      if (game.screen === 'over') playSound('over');
    }
    render(ctx, game, clock);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);
}
