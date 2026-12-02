// Deterministic screenshot states (?shot=howto|play|sale|end). Each builds a fixed, seeded
// world so the four screenshots show the same game every time they are taken.

import { createWorld, PHASE_PLAY, PHASE_END } from './world.js';
import { freshMarket } from './market.js';
import { makeRandom } from './random.js';

function basePlay(seed) {
  const state = createWorld(seed);
  state.phase = PHASE_PLAY;
  state.showHowto = false;
  state.day = 4;
  state.coins = 127;
  state.wordsSold = 5;
  state.totalEarned = 148;
  state.bestWord = { word: 'MARKET', value: 66 };
  state.market = freshMarket(makeRandom(seed + 4 * 7919));
  return state;
}

export function applyShot(seed, shot) {
  if (shot === 'howto') {
    const state = createWorld(seed);
    state.showHowto = true;
    return state;
  }
  if (shot === 'play') {
    const state = basePlay(seed);
    state.rack = ['M', 'A', 'R', 'K', 'E', 'T', 'S', 'O', 'N'];
    state.tray = ['M', 'A', 'R', 'K', 'E', 'T'];
    state.feedback = { text: 'MARKET is worth 66 coins — press SELL or Enter.', kind: 'info' };
    return state;
  }
  if (shot === 'sale') {
    const state = basePlay(seed);
    state.rack = ['S', 'O', 'N'];
    state.tray = [];
    state.coins = 193;
    state.wordsSold = 6;
    state.totalEarned = 214;
    state.feedback = { text: 'SOLD "MARKET" FOR 66 COINS!', kind: 'good' };
    return state;
  }
  if (shot === 'end') {
    const state = createWorld(seed);
    state.phase = PHASE_END;
    state.showHowto = false;
    state.day = 10;
    state.coins = 412;
    state.wordsSold = 14;
    state.totalEarned = 534;
    state.bestWord = { word: 'EXCHANGE', value: 187 };
    state.sales = [
      { day: 9, word: 'TRADE', value: 33 },
      { day: 9, word: 'GOLDEN', value: 48 },
      { day: 10, word: 'MARKET', value: 66 },
      { day: 10, word: 'EXCHANGE', value: 187 },
    ];
    return state;
  }
  return createWorld(seed);
}
