// Deterministic screenshot states (?shot=howto|play|sale|end). Each builds a fixed, seeded
// world so the four screenshots show the same game every time they are taken.

import { createWorld, PHASE_PLAY, PHASE_END } from './world.js';
import { freshMarket } from './market.js';
import { makeRandom } from './random.js';
import { wordValue, PRICE_BUY_UP, PRICE_MAX } from './config.js';

// Staged word values are computed from wordValue() so the screenshots can never show a
// price the game itself would not pay.

function basePlay(seed) {
  const state = createWorld(seed);
  state.phase = PHASE_PLAY;
  state.showHowto = false;
  state.day = 4;
  state.coins = 127;
  state.wordsSold = 5;
  state.totalEarned = 148;
  state.bestWord = { word: 'MARKET', value: wordValue('MARKET') };
  state.market = freshMarket(makeRandom(seed + 4 * 7919));
  // Show the trend chip in the contact sheet: one twin's price rose after an earlier
  // buy (price raised by the same +2 the game applies, so the chip tells the truth).
  const seenLetters = new Set();
  for (const tile of state.market) {
    if (seenLetters.has(tile.letter)) {
      tile.price = Math.min(PRICE_MAX, tile.price + PRICE_BUY_UP);
      tile.moved = PRICE_BUY_UP;
      break;
    }
    seenLetters.add(tile.letter);
  }
  return state;
}

export function applyShot(seed, shot) {
  if (shot === 'howto') {
    const state = createWorld(seed);
    state.showHowto = true;
    return state;
  }
  if (shot === 'day1') {
    // Live Day 1 board, no modal: the cover shot. A word mid-spell, prices on show.
    const state = createWorld(seed);
    state.phase = PHASE_PLAY;
    state.showHowto = false;
    state.day = 1;
    state.coins = 36;
    state.wordsSold = 0;
    state.totalEarned = 0;
    state.bestWord = null;
    state.rack = ['S', 'O', 'N', 'P', 'L'];
    state.tray = ['C', 'A', 'T'];
    state.feedback = { text: `"CAT" is worth ${wordValue('CAT')} coins — press SELL or Enter.`, kind: 'info' };
    return state;
  }
  if (shot === 'play') {
    const state = basePlay(seed);
    state.rack = ['M', 'A', 'R', 'K', 'E', 'T', 'S', 'O', 'N'];
    state.tray = ['M', 'A', 'R', 'K', 'E', 'T'];
    state.feedback = { text: `MARKET is worth ${wordValue('MARKET')} coins — press SELL or Enter.`, kind: 'info' };
    return state;
  }
  if (shot === 'sale') {
    const state = basePlay(seed);
    const value = wordValue('MARKET');
    state.rack = ['S', 'O', 'N'];
    state.tray = [];
    state.coins = 127 + value;
    state.wordsSold = 6;
    state.totalEarned = 148 + value;
    state.feedback = { text: `SOLD "MARKET" FOR ${value} COINS!`, kind: 'good' };
    return state;
  }
  if (shot === 'end') {
    const state = createWorld(seed);
    const exchangeValue = wordValue('EXCHANGE');
    state.phase = PHASE_END;
    state.showHowto = false;
    state.day = 10;
    state.coins = 412;
    state.wordsSold = 14;
    state.totalEarned = 534;
    state.bestWord = { word: 'EXCHANGE', value: exchangeValue };
    state.sales = [
      { day: 9, word: 'TRADE', value: 33 },
      { day: 9, word: 'GOLDEN', value: 48 },
      { day: 10, word: 'MARKET', value: wordValue('MARKET') },
      { day: 10, word: 'EXCHANGE', value: exchangeValue },
    ];
    return state;
  }
  return createWorld(seed);
}
