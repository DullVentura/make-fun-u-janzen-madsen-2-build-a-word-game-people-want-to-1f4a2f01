// Everything the player sees: the title screen with its how-to-play panel,
// the forge floor where words are built, the forged banner and the end
// screen. One fixed 1280x720 logical field, scaled to the window.
import { FIELD, HINT_COST, PALETTE, FONT, ROUND_SECONDS, ROUNDS, SPARKS_PER_ROUND, streakMultiplier } from './config.js';
import { endStats } from './forge.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_FORGED = 'forged';
export const SCREEN_OVER = 'over';

/** Geometry of every clickable thing, shared by drawing and input. */
export function hitTargets(game) {
  const targets = [];
  if (game.screen === SCREEN_TITLE) {
    targets.push({ kind: 'start', rect: startButtonRect() });
  } else if (game.screen === SCREEN_PLAY) {
    for (const [index, rect] of rackRects(game).entries()) {
      targets.push({ kind: 'tile', index, rect });
    }
    targets.push({ kind: 'hint', rect: hintButtonRect() });
    targets.push({ kind: 'mute', rect: muteButtonRect() });
  } else if (game.screen === SCREEN_FORGED) {
    targets.push({ kind: 'advance', rect: { x: 0, y: 0, w: FIELD.width, h: FIELD.height } });
  } else if (game.screen === SCREEN_OVER) {
    targets.push({ kind: 'again', rect: startButtonRect() });
  }
  return targets;
}

export function startButtonRect() {
  return { x: 490, y: 592, w: 300, h: 64 };
}

function hintButtonRect() {
  return { x: 80, y: 628, w: 190, h: 52 };
}

function muteButtonRect() {
  return { x: 1080, y: 628, w: 120, h: 52 };
}

/** Slot boxes for the word being forged, centred on the field. */
export function slotRects(game) {
  const count = game.entry.parts.length;
  const w = 170;
  const h = 84;
  const gap = 16;
  const total = count * w + (count - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  return game.entry.parts.map((_, i) => ({ x: x0 + i * (w + gap), y: 252, w, h }));
}

/** Rack tiles, centred on the field. */
export function rackRects(game) {
  const count = game.rack.length;
  const w = Math.min(160, (940 - (count - 1) * 14) / count);
  const h = 88;
  const gap = 14;
  const total = count * w + (count - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  return game.rack.map((_, i) => ({ x: x0 + i * (w + gap), y: 428, w, h }));
}

/** Draw the whole frame for `game` at clock time `t` (seconds). */
export function render(ctx, game, t) {
  ctx.save();
  drawBackdrop(ctx, t);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  else if (game.screen === SCREEN_PLAY) drawPlay(ctx, game, t);
  else if (game.screen === SCREEN_FORGED) {
    drawPlay(ctx, game, t);
    drawForgedBanner(ctx, game);
  } else if (game.screen === SCREEN_OVER) drawOver(ctx, game);
  ctx.restore();
}

function drawBackdrop(ctx, t) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, PALETTE.backdropTop);
  gradient.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Ember glow breathing at the bottom of the forge.
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
  const glow = ctx.createRadialGradient(640, 760, 40, 640, 760, 620);
  glow.addColorStop(0, `rgba(234, 88, 12, ${0.22 + 0.1 * pulse})`);
  glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Rivet dots along the top edge, a smithy frame.
  ctx.fillStyle = '#3a2d1f';
  for (let x = 24; x < FIELD.width; x += 48) {
    ctx.beginPath();
    ctx.arc(x, 12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function text(ctx, str, x, y, size, color, weight = 600, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.fillStyle = color;
  ctx.font = `500 ${size}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  for (const [i, l] of lines.entries()) ctx.fillText(l, x, y + i * lineHeight);
  return lines.length;
}

function panel(ctx, x, y, w, h, fill = PALETTE.panel, edge = PALETTE.panelEdge) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

function drawTitle(ctx, game) {
  text(ctx, 'SYLLABLE SMITH', 640, 78, 66, PALETTE.gold, 800);
  text(ctx, 'Forge words from their syllables', 640, 128, 26, PALETTE.text, 500);
  // A worked example of the mechanic: three tiles, the middle one locked.
  const demo = [
    { text: 'SYL', locked: false },
    { text: 'LA', locked: true },
    { text: 'BLE', locked: false },
  ];
  const dw = 120;
  const dh = 62;
  const gap = 14;
  const x0 = 640 - (3 * dw + 2 * gap) / 2;
  for (const [i, tile] of demo.entries()) {
    const x = x0 + i * (dw + gap);
    drawTile(ctx, x, 168, dw, dh, tile.text, tile.locked, false, 0);
  }
  text(ctx, 'The word is built one syllable at a time — and every tile answers at once.', 640, 254, 18, PALETTE.muted, 500);

  // How-to-play panel: the rules, controls and twist, all on the cover.
  panel(ctx, 190, 268, 900, 316);
  text(ctx, 'HOW TO PLAY', 640, 298, 24, PALETTE.ember, 800);
  const rules = [
    '1.  Read the clue — it tells you the word to forge.',
    '2.  Click the syllable tiles (or press 1–9) to lay them in order.',
    '3.  A tile that fits locks in green (+10). One that doesn’t shakes red and costs a spark — 3 sparks per round.',
    '4.  Forge all 10 words before the furnace cools. Streaks multiply your bonus; a flawless forge earns +50.',
  ];
  let y = 328;
  for (const rule of rules) {
    y += wrapText(ctx, rule, 224, y, 832, 18, PALETTE.text, 24) * 24 + 8;
  }
  text(ctx, 'Controls:  mouse or keys 1–9  ·  H hint (−25)  ·  M mute  ·  Enter to start', 640, 512, 18, PALETTE.muted, 500);
  text(ctx, 'THE TWIST: you never guess letters — you forge the whole word', 640, 538, 18, PALETTE.gold, 700);
  text(ctx, 'from its spoken syllables, and every tile answers at once.', 640, 562, 18, PALETTE.gold, 700);

  drawButton(ctx, startButtonRect(), 'START FORGING', true);
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, 640, 688, 18, PALETTE.muted, 500);
  else text(ctx, '10 rounds  ·  keyboard + mouse  ·  no network, no setup', 640, 688, 18, PALETTE.muted, 500);
}

function drawButton(ctx, rect, label, primary, size = 24) {
  ctx.fillStyle = primary ? PALETTE.ember : PALETTE.panel;
  ctx.strokeStyle = primary ? PALETTE.gold : PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, size, primary ? '#fff7e6' : PALETTE.text, 800);
}

function drawPlay(ctx, game, t) {
  drawHud(ctx, game);
  drawFurnace(ctx, game);
  // Clue panel.
  text(ctx, 'FORGE THE WORD THAT MEANS', 640, 128, 18, PALETTE.muted, 700);
  wrapText(ctx, `“${game.entry.clue}”`, 320, 152, 640, 30, PALETTE.clue, 36);
  text(ctx, `${game.entry.parts.length} syllables  ·  round ${game.round} of ${ROUNDS}`, 640, 208, 17, PALETTE.dim, 500);
  // Slots.
  for (const [i, rect] of slotRects(game).entries()) {
    const filled = game.slots[i] >= 0;
    ctx.fillStyle = filled ? PALETTE.correctDark : PALETTE.slotEmpty;
    ctx.strokeStyle = filled ? PALETTE.correct : PALETTE.slotEdge;
    ctx.lineWidth = filled ? 3 : 2;
    ctx.setLineDash(filled ? [] : [8, 6]);
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (filled) {
      const tile = game.rack[game.slots[i]];
      text(ctx, tile.text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 32, '#eafff0', 800);
      text(ctx, '✓', rect.x + rect.w - 16, rect.y + 16, 18, PALETTE.correct, 800);
    } else {
      text(ctx, `${i + 1}`, rect.x + rect.w / 2, rect.y + rect.h / 2, 22, PALETTE.dim, 600);
    }
  }
  // Feedback line.
  if (game.messageTime > 0 && game.message) {
    text(ctx, game.message, 640, 372, 20, game.sparksLeft === 0 ? PALETTE.wrong : PALETTE.text, 600);
  }
  // Rack.
  text(ctx, 'YOUR RACK — click a tile or press its number', 640, 404, 16, PALETTE.muted, 700);
  for (const [i, rect] of rackRects(game).entries()) {
    const tile = game.rack[i];
    const shakeX = tile.shake > 0 ? Math.sin(t * 55) * 7 * tile.shake : 0;
    drawTile(ctx, rect.x + shakeX, rect.y, rect.w, rect.h, tile.text, false, tile.used, tile.shake > 0, i + 1);
  }
  // Bottom buttons.
  const hint = hintButtonRect();
  const hintLabel = game.hintUsed ? 'HINT USED' : `HINT  (H)  −${HINT_COST}`;
  drawButton(ctx, hint, hintLabel, false, 20);
  const mute = muteButtonRect();
  drawButton(ctx, mute, game.muted ? 'MUTED' : 'SOUND', false, 20);
  text(ctx, 'M mute', 1140, 694, 14, PALETTE.dim, 500);
}

function drawTile(ctx, x, y, w, h, label, locked, used, wrong, number) {
  if (used) {
    ctx.fillStyle = PALETTE.tileUsed;
    ctx.strokeStyle = '#241c15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    return;
  }
  ctx.fillStyle = locked ? PALETTE.correctDark : wrong ? '#5b1d1d' : PALETTE.tile;
  ctx.strokeStyle = locked ? PALETTE.correct : wrong ? PALETTE.wrong : PALETTE.tileEdge;
  ctx.lineWidth = wrong ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 30, locked || wrong ? '#ffffff' : PALETTE.tileText, 800);
  if (number !== undefined) {
    ctx.fillStyle = locked || wrong ? 'rgba(255,255,255,0.85)' : PALETTE.dim;
    ctx.font = `700 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(number), x + 10, y + 8);
  }
  if (locked) text(ctx, '✓', x + w - 16, y + 16, 18, '#eafff0', 800);
}

function drawHud(ctx, game) {
  text(ctx, `ROUND ${game.round} / ${ROUNDS}`, 130, 34, 20, PALETTE.text, 700, 'left');
  text(ctx, `SCORE  ${game.score}`, 640, 34, 26, PALETTE.gold, 800);
  const mult = streakMultiplier(game.streak);
  const streakText = game.streak > 1 ? `STREAK ${game.streak}  ×${mult}` : `BEST ${game.best}`;
  text(ctx, streakText, 1150, 34, 20, game.streak > 1 ? PALETTE.ember : PALETTE.muted, 700, 'right');
  // Sparks.
  text(ctx, 'SPARKS', 130, 62, 14, PALETTE.muted, 700, 'left');
  for (let i = 0; i < SPARKS_PER_ROUND; i += 1) {
    ctx.fillStyle = i < game.sparksLeft ? PALETTE.ember : '#3a2d1f';
    ctx.beginPath();
    ctx.arc(196 + i * 26, 62, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFurnace(ctx, game) {
  const x = 80;
  const y = 86;
  const w = 1120;
  const h = 12;
  const frac = Math.max(0, game.timeLeft / ROUND_SECONDS);
  ctx.fillStyle = '#241c15';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
  gradient.addColorStop(0, PALETTE.flame);
  gradient.addColorStop(1, PALETTE.gold);
  ctx.fillStyle = gradient;
  if (frac > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(14, w * frac), h, 6);
    ctx.fill();
  }
  text(ctx, 'FURNACE', x, y + h + 16, 13, PALETTE.muted, 700, 'left');
  text(ctx, `${Math.ceil(game.timeLeft)}s`, x + w, y + h + 16, 13, frac < 0.25 ? PALETTE.wrong : PALETTE.muted, 700, 'right');
}

function drawForgedBanner(ctx, game) {
  ctx.fillStyle = 'rgba(10, 7, 5, 0.85)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const outcome = game.outcome;
  panel(ctx, 300, 168, 680, 384);
  if (outcome.won) {
    text(ctx, 'FORGED!', 640, 228, 52, PALETTE.gold, 800);
    text(ctx, game.entry.word, 640, 292, 44, PALETTE.text, 800);
    text(ctx, game.entry.clue, 640, 336, 18, PALETTE.muted, 500);
    let y = 380;
    for (const line of outcome.lines) {
      text(ctx, line, 640, y, 19, PALETTE.text, 600);
      y += 28;
    }
    text(ctx, `+${outcome.points}  —  score ${game.score}`, 640, y + 12, 24, PALETTE.correct, 800);
  } else {
    text(ctx, 'WORD LOST', 640, 228, 52, PALETTE.wrong, 800);
    text(ctx, game.entry.word, 640, 292, 44, PALETTE.text, 800);
    text(ctx, game.entry.clue, 640, 336, 18, PALETTE.muted, 500);
    let y = 380;
    for (const line of outcome.lines) {
      text(ctx, line, 640, y, 19, PALETTE.text, 600);
      y += 28;
    }
    text(ctx, 'The streak cools to zero.', 640, y + 12, 20, PALETTE.muted, 600);
  }
  text(ctx, 'Click or wait for the next round', 640, 520, 16, PALETTE.dim, 500);
}

function drawOver(ctx, game) {
  const stats = endStats(game);
  text(ctx, 'THE FORGE COOLS', 640, 66, 30, PALETTE.muted, 700);
  text(ctx, stats.rank.title, 640, 128, 54, PALETTE.gold, 800);
  text(ctx, stats.rank.line, 640, 172, 20, PALETTE.text, 500);
  // Stats grid.
  const cells = [
    ['SCORE', String(stats.score)],
    ['BEST', String(stats.best)],
    ['WORDS FORGED', `${stats.forged} / ${stats.rounds}`],
    ['ACCURACY', `${stats.accuracy}%`],
    ['BEST STREAK', String(stats.bestStreak)],
    ['FLAWLESS', String(stats.flawless)],
  ];
  const cw = 280;
  const ch = 78;
  const gap = 16;
  const x0 = 640 - (3 * cw + 2 * gap) / 2;
  for (const [i, [label, value]] of cells.entries()) {
    const x = x0 + (i % 3) * (cw + gap);
    const y = 208 + Math.floor(i / 3) * (ch + gap);
    panel(ctx, x, y, cw, ch);
    text(ctx, label, x + cw / 2, y + 22, 15, PALETTE.muted, 700);
    text(ctx, value, x + cw / 2, y + 52, 30, PALETTE.text, 800);
  }
  // Forged words, two columns.
  panel(ctx, 190, 404, 900, 160);
  text(ctx, 'WORDS YOU FORGED', 640, 430, 18, PALETTE.ember, 800);
  const log = game.wordLog;
  ctx.font = `600 19px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const [i, entry] of log.entries()) {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    ctx.fillStyle = entry.won ? PALETTE.correct : PALETTE.wrong;
    ctx.fillText(`${entry.won ? '✓' : '✗'} ${entry.word}`, 260 + col * 450, 462 + row * 22);
  }
  if (log.length === 0) {
    text(ctx, 'No words this time — the forge awaits your return.', 640, 482, 18, PALETTE.muted, 500);
  }
  drawButton(ctx, startButtonRect(), 'FORGE AGAIN', true);
  text(ctx, 'Enter also starts a new game', 640, 688, 16, PALETTE.dim, 500);
}
