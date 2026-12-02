// The letter market: a persistent row of 12 priced tiles. Prices move with play — buying a
// letter raises the price of its twins still on the board, and every unsold tile gets cheaper
// at the end of a day. All draws come from one seeded stream, so a game replays identically.

import {
  LETTER_FREQ, LETTER_VALUE, MARKET_SIZE, PRICE_BUY_UP, PRICE_DAY_DOWN, PRICE_MIN,
  PRICE_MAX, basePrice,
} from './config.js';
import { makeRandom, randInt, weightedPick } from './random.js';

let tileIdCounter = 0;

function drawLetter(rng) {
  return weightedPick(rng, LETTER_FREQ);
}

function makeTile(rng, letter) {
  const wobble = randInt(rng, 0, 2);
  return {
    id: tileIdCounter += 1,
    letter,
    price: Math.min(PRICE_MAX, basePrice(letter, wobble)),
    moved: 0, // price delta shown since the last render: +2 buy-up, -1 day-down, 0 new
  };
}

// A fresh market for day 1: 12 seeded tiles, at least 3 of them vowels.
export function freshMarket(rng) {
  const tiles = [];
  let vowels = 0;
  while (tiles.length < MARKET_SIZE) {
    const letter = drawLetter(rng);
    if ('AEIOU'.includes(letter)) vowels += 1;
    tiles.push(makeTile(rng, letter));
  }
  if (vowels < 3) {
    for (let i = 0; i < 3 - vowels; i += 1) {
      tiles[i] = makeTile(rng, 'AEIOU'[i]);
    }
  }
  return tiles;
}

// Buy a tile: it leaves the market, and every remaining tile with the same letter gets pricier.
export function buyTile(market, tileId) {
  const tile = market.find((t) => t.id === tileId);
  if (!tile) return null;
  const rest = market.filter((t) => t.id !== tileId);
  for (const t of rest) {
    if (t.letter === tile.letter) {
      t.price = Math.min(PRICE_MAX, t.price + PRICE_BUY_UP);
      t.moved = PRICE_BUY_UP;
    } else {
      t.moved = 0;
    }
  }
  return { tile, market: rest };
}

// End of day: unsold tiles get cheaper, empty slots refill with fresh seeded letters.
export function endDayMarket(rng, market) {
  const kept = market.map((t) => ({
    ...t,
    price: Math.max(PRICE_MIN, t.price - PRICE_DAY_DOWN),
    moved: -PRICE_DAY_DOWN,
  }));
  while (kept.length < MARKET_SIZE) kept.push(makeTile(rng, drawLetter(rng)));
  return kept;
}

export function letterCost(letter) {
  return LETTER_VALUE[letter] ?? 1;
}
