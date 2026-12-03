# Syllable Smith

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DullVentura/make-fun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DullVentura/make-fun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

**The twist:** you never guess letters — you forge the whole word from its
spoken syllables. Read the clue, lay the syllable tiles in order, and every
tile answers at once: one that fits locks in green (+10), one that doesn't
shakes red and costs a spark. Forge all 10 words before the furnace cools.
Streaks multiply your bonus, a flawless forge earns +50, and a hint (−25)
locks the next syllable when you're stuck. Words grow from 2 syllables to 4,
and decoy syllables join the rack as the forge heats up.

- **Play:** open `game/index.html` in a desktop browser (or `node serve.ts`,
  then http://localhost:8080). No network requests, no build step.
- **Controls:** click a tile or press its number key (1–9), H for a hint,
  M to mute, Enter to start / play again.
- **Files:** `main.ts` hands the game in (copies `game/` and `screenshots/`,
  writes `dossier.json`); `game/src/` holds one module per job — `words.js`
  (the word bank), `forge.js` (rules), `render.js` (drawing), `input.js`
  (mouse + keyboard), `shots.js` (deterministic screenshot scenes),
  `audio.js` (synthesized sounds); `vendor/` holds the kit's make.fun
  library unchanged.
- **Screenshots:** real renders of the game's own code (`?shot=` scenes).

License: MIT.
