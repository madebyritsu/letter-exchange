// Deterministic screenshot states (?shot=howto|day1|play|sale|end). Every shot is staged
// by PLAYING the game for real: createWorld(seed), then the same doBuy / doTrayAdd /
// doSell / doEndDay calls a player would make. No rack, tray or market field is ever set
// by hand, and no counter (coins, wordsSold, totalEarned, bestWord) is ever set either —
// they are whatever the actions above produced. A screenshot can therefore only show a
// state the game itself can reach. The only hand-picked inputs are which letters to buy
// and which word to spell, chosen after probing the seeded market.
//
// Probed with seed 1 (the seed shots.json uses), all by construction:
// - day1: buy H,O,M,E, tray HOME (36), buy W,I,D toward the next word.
//   Market 12 -> 5 tiles, rack W,I,D, tray HOME, coins 60 -> 31, wordsSold 0.
// - play: days 1-3 played by the bot below (2 sales/day max), day 4 buys P,E,R,F,E,C,T,
//   trays PERFECT (98), buys one cheap W. Market 12 -> 4 tiles, rack W, tray PERFECT,
//   coins 162 -> 130, wordsSold 4, best FRIEND/62.
// - sale: play, then doSell. Coins 130 -> 228, wordsSold 5, totalEarned 277,
//   best PERFECT/98, rack W, tray empty, market 4 tiles.
// - end: the bot plays all 10 days. Coins 414, wordsSold 11, totalEarned 578,
//   best PERFECT/98, market 6 tiles, target 360 met (MARKET MASTER).

import { createWorld, startGame, doBuy, doTrayAdd, doSell, doEndDay } from './world.js';
import { WORDS } from './words.js';
import { wordValue } from './config.js';

// Buy the cheapest market tile carrying this letter. Returns true on purchase.
function buyLetter(state, letter) {
  const tiles = state.market.filter((t) => t.letter === letter).sort((a, b) => a.price - b.price);
  if (tiles.length === 0) return false;
  return doBuy(state, tiles[0].id);
}

// Buy the cheapest market tile that still has a twin on the board, so the price-move
// chip (▲) survives in the final state: a buy raises its twins' prices, and the last
// buy of a staging sequence is what the screenshot's chips show. Falls back to the
// cheapest tile when no letter has a twin left.
function buyTwinCheapest(state) {
  const withTwin = state.market.filter((t) => state.market.some((u) => u !== t && u.letter === t.letter));
  const pool = withTwin.length > 0 ? withTwin : state.market;
  if (pool.length === 0) return false;
  const cheapest = pool.reduce((a, b) => (b.price < a.price ? b : a));
  return doBuy(state, cheapest.id);
}

// Buy the cheapest tile on the market, whatever its letter.
function buyCheapest(state) {
  if (state.market.length === 0) return false;
  const cheapest = state.market.reduce((a, b) => (b.price < a.price ? b : a));
  return doBuy(state, cheapest.id);
}

// Move a word's letters from the rack into the tray, in order. True when all moved.
function trayWord(state, word) {
  for (const ch of word) {
    const i = state.rack.indexOf(ch);
    if (i < 0) return false;
    if (!doTrayAdd(state, i)) return false;
  }
  return true;
}

// Highest-value word (uppercase) spellable from these uppercase letters, at least minLen.
function bestWordFrom(letters, minLen) {
  const have = {};
  for (const l of letters) have[l] = (have[l] || 0) + 1;
  let best = null;
  for (const w of WORDS) {
    if (w.length < minLen) continue;
    const up = w.toUpperCase();
    const need = {};
    for (const ch of up) need[ch] = (need[ch] || 0) + 1;
    let ok = true;
    for (const l of Object.keys(need)) {
      if ((have[l] || 0) < need[l]) { ok = false; break; }
    }
    if (!ok) continue;
    const value = wordValue(up);
    if (!best || value > best.value) best = { word: up, value };
  }
  return best;
}

// Play one day the way a thrifty player would: sell up to maxSales words (from the rack
// alone when possible, else by buying the missing letters), then the caller ends the day.
function playDay(state, maxSales) {
  for (let n = 0; n < maxSales; n += 1) {
    const fromRack = bestWordFrom(state.rack, 3);
    if (fromRack && trayWord(state, fromRack.word) && doSell(state) === 'sold') continue;
    const avail = [...state.rack, ...state.market.map((t) => t.letter)];
    const w = bestWordFrom(avail, 4);
    if (!w) break;
    const need = {};
    for (const ch of w.word) need[ch] = (need[ch] || 0) + 1;
    const haveRack = {};
    for (const ch of state.rack) haveRack[ch] = (haveRack[ch] || 0) + 1;
    let ok = true;
    for (const l of Object.keys(need)) {
      for (let k = 0; k < need[l] - (haveRack[l] || 0); k += 1) {
        if (!buyLetter(state, l)) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (!ok) break;
    if (!trayWord(state, w.word)) break;
    if (doSell(state) !== 'sold') break;
  }
}

// Spell the biggest word this market offers (6 letters if one exists, else shorter),
// buying its missing letters first. Returns the word or null.
function stageBigWord(state) {
  for (const minLen of [6, 5, 4, 3]) {
    const avail = [...state.rack, ...state.market.map((t) => t.letter)];
    const w = bestWordFrom(avail, minLen);
    if (!w) continue;
    const need = {};
    for (const ch of w.word) need[ch] = (need[ch] || 0) + 1;
    const haveRack = {};
    for (const ch of state.rack) haveRack[ch] = (haveRack[ch] || 0) + 1;
    let ok = true;
    for (const l of Object.keys(need)) {
      for (let k = 0; k < need[l] - (haveRack[l] || 0); k += 1) {
        if (!buyLetter(state, l)) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (!ok) continue;
    if (trayWord(state, w.word)) return w;
  }
  return null;
}

// Days 1-3 played, day 4 with a big word trayed (and one cheap tile bought after,
// the way a player grabs the next word's first letter before selling).
function stagePlay(seed) {
  const state = createWorld(seed);
  startGame(state);
  for (let day = 1; day <= 3; day += 1) {
    playDay(state, 2);
    doEndDay(state);
  }
  stageBigWord(state);
  buyTwinCheapest(state);
  return state;
}

export function applyShot(seed, shot) {
  if (shot === 'howto') {
    const state = createWorld(seed);
    state.showHowto = true;
    return state;
  }
  if (shot === 'day1') {
    // Live Day 1 board: the best word the opening market offers, spelled and left
    // unsold mid-day, plus three cheap tiles already bought toward the next word.
    // Market thins as letters leave it, exactly like real play.
    const state = createWorld(seed);
    startGame(state);
    const w = bestWordFrom(state.market.map((t) => t.letter), 4)
      || bestWordFrom(state.market.map((t) => t.letter), 3);
    if (w) {
      const need = {};
      for (const ch of w.word) need[ch] = (need[ch] || 0) + 1;
      for (const l of Object.keys(need)) {
        for (let k = 0; k < need[l]; k += 1) buyLetter(state, l);
      }
      trayWord(state, w.word);
    }
    buyCheapest(state);
    buyCheapest(state);
    buyTwinCheapest(state);
    return state;
  }
  if (shot === 'play') {
    return stagePlay(seed);
  }
  if (shot === 'sale') {
    const state = stagePlay(seed);
    doSell(state);
    return state;
  }
  if (shot === 'end') {
    const state = createWorld(seed);
    startGame(state);
    for (let day = 1; day <= 10; day += 1) {
      playDay(state, 2);
      doEndDay(state);
    }
    return state;
  }
  return createWorld(seed);
}
