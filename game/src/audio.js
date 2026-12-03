// Tiny synthesized sounds: no audio files, no network. Plain WebAudio
// oscillator blips, created lazily on the first user gesture so browsers
// allow them. Mute with M or the speaker button.
let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

function tone(frequency, seconds, type, gainValue, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + when;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  } catch {
    // Sound is garnish; a silent game still plays.
  }
}

/** Play the named cue: click, correct, wrong, hint, forged, lost, over. */
export function playSound(name) {
  if (name === 'click') tone(660, 0.07, 'triangle', 0.08);
  else if (name === 'correct') {
    tone(523, 0.12, 'sine', 0.12);
    tone(784, 0.18, 'sine', 0.12, 0.08);
  } else if (name === 'wrong') tone(140, 0.25, 'sawtooth', 0.07);
  else if (name === 'hint') {
    tone(880, 0.1, 'sine', 0.1);
    tone(1175, 0.14, 'sine', 0.1, 0.07);
  } else if (name === 'forged') {
    tone(523, 0.14, 'triangle', 0.14);
    tone(659, 0.14, 'triangle', 0.14, 0.1);
    tone(784, 0.22, 'triangle', 0.16, 0.2);
    tone(1047, 0.3, 'sine', 0.14, 0.32);
  } else if (name === 'lost') {
    tone(330, 0.2, 'triangle', 0.1);
    tone(220, 0.3, 'triangle', 0.1, 0.15);
  } else if (name === 'over') {
    tone(392, 0.2, 'triangle', 0.12);
    tone(523, 0.2, 'triangle', 0.12, 0.18);
    tone(659, 0.4, 'triangle', 0.12, 0.36);
  }
}
