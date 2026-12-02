// Letter Exchange — pure game state and rules. No DOM, no audio, no browser here: the world
// is data, and every action returns what happened so the renderer can show it.

import {
  START_COINS, DAYS_TOTAL, RACK_MAX, MIN_WORD, MAX_WORD, SEED_BASE, dayTarget,
  wordValue, rankTitle,
} from './config.js';
import { makeRandom } from './random.js';
import { freshMarket, buyTile, endDayMarket } from './market.js';
import { isWord } from './words.js';

export const PHASE_HOWTO = 'howto';
export const PHASE_PLAY = 'play';
export const PHASE_END = 'end';

export function createWorld(seed) {
  const rng = makeRandom(seed || SEED_BASE);
  return {
    seed: seed || SEED_BASE,
    rng,
    phase: PHASE_HOWTO,
    day: 1,
    coins: START_COINS,
    market: freshMarket(rng),
    rack: [],
    tray: [],
    wordsSold: 0,
    totalEarned: 0,
    bestWord: null, // { word, value }
    sales: [], // { day, word, value }
    feedback: null, // { text, kind: 'good' | 'bad' | 'info' }
    showHowto: true,
  };
}

export function targetFor(state) {
  return dayTarget(state.day);
}

export function trayWord(state) {
  return state.tray.join('');
}

export function trayValue(state) {
  const word = trayWord(state);
  return word.length >= MIN_WORD ? wordValue(word) : 0;
}

export function canAfford(state, price) {
  return state.coins >= price;
}

function setFeedback(state, text, kind) {
  state.feedback = { text, kind };
}

// Buy a market tile into the rack. Returns true when the purchase happened.
export function doBuy(state, tileId) {
  if (state.phase !== PHASE_PLAY) return false;
  const found = state.market.find((t) => t.id === tileId);
  if (!found) return false;
  if (state.rack.length >= RACK_MAX) {
    setFeedback(state, `RACK IS FULL — sell a word first (max ${RACK_MAX} letters).`, 'bad');
    return false;
  }
  if (!canAfford(state, found.price)) {
    setFeedback(state, `NOT ENOUGH COINS — ${found.letter} costs ${found.price}.`, 'bad');
    return false;
  }
  const result = buyTile(state.market, tileId);
  state.market = result.market;
  state.coins -= found.price;
  state.rack.push(found.letter);
  setFeedback(state, `Bought ${found.letter} for ${found.price} coins — its twins just got pricier.`, 'info');
  return true;
}

// Move a rack letter into the word tray (by rack index).
export function doTrayAdd(state, rackIndex) {
  if (state.phase !== PHASE_PLAY) return false;
  if (state.tray.length >= MAX_WORD) {
    setFeedback(state, `Words are at most ${MAX_WORD} letters — sell or clear first.`, 'bad');
    return false;
  }
  const letter = state.rack[rackIndex];
  if (letter === undefined) return false;
  state.rack.splice(rackIndex, 1);
  state.tray.push(letter);
  state.feedback = null;
  return true;
}

// Move a tray letter back to the rack (by tray index).
export function doTrayRemove(state, trayIndex) {
  if (state.phase !== PHASE_PLAY) return false;
  const letter = state.tray[trayIndex];
  if (letter === undefined) return false;
  state.tray.splice(trayIndex, 1);
  state.rack.push(letter);
  state.feedback = null;
  return true;
}

export function doClearTray(state) {
  if (state.phase !== PHASE_PLAY) return false;
  state.rack.push(...state.tray);
  state.tray = [];
  state.feedback = null;
  return true;
}

// Sell the word in the tray. Returns 'sold' | 'short' | 'notword'.
export function doSell(state) {
  if (state.phase !== PHASE_PLAY) return 'idle';
  const word = trayWord(state);
  if (word.length < MIN_WORD) {
    setFeedback(state, `TOO SHORT — a word needs at least ${MIN_WORD} letters.`, 'bad');
    return 'short';
  }
  if (!isWord(word)) {
    setFeedback(state, `"${word}" IS NOT IN THE WORD LIST — try another spelling.`, 'bad');
    return 'notword';
  }
  const value = wordValue(word);
  state.coins += value;
  state.totalEarned += value;
  state.wordsSold += 1;
  state.sales.push({ day: state.day, word, value });
  if (!state.bestWord || value > state.bestWord.value) state.bestWord = { word, value };
  state.tray = [];
  setFeedback(state, `SOLD "${word}" FOR ${value} COINS!`, 'good');
  return 'sold';
}

// End the day: unsold letters get cheaper, the market refills, tray letters return to the rack.
export function doEndDay(state) {
  if (state.phase !== PHASE_PLAY) return false;
  state.rack.push(...state.tray);
  state.tray = [];
  if (state.day >= DAYS_TOTAL) {
    state.phase = PHASE_END;
    state.feedback = null;
    return true;
  }
  state.market = endDayMarket(state.rng, state.market);
  state.day += 1;
  const behind = targetFor(state) - state.coins;
  if (behind > 0) {
    setFeedback(state, `Day ${state.day} — ${behind} coins behind target. Unsold letters got cheaper!`, 'info');
  } else {
    setFeedback(state, `Day ${state.day} — on target! Unsold letters got cheaper.`, 'good');
  }
  return true;
}

export function startGame(state) {
  state.phase = PHASE_PLAY;
  state.showHowto = false;
  state.feedback = { text: 'Buy letters, spell a word, sell it. Prices move after every deal.', kind: 'info' };
}

export function endSummary(state) {
  return {
    wealth: state.coins,
    target: dayTarget(DAYS_TOTAL),
    met: state.coins >= dayTarget(DAYS_TOTAL),
    wordsSold: state.wordsSold,
    totalEarned: state.totalEarned,
    bestWord: state.bestWord,
    rank: rankTitle(state.coins),
    sales: state.sales.slice(-5),
  };
}
