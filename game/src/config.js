// Letter Exchange — tuning, palette tokens, letter values, targets. One place, no magic numbers
// scattered through the game. All money is in coins; all prices are integers.

export const STAGE = { width: 1024, height: 576 };
export const START_COINS = 60;
export const DAYS_TOTAL = 10;
export const MARKET_SIZE = 12;
export const RACK_MAX = 12;
export const MIN_WORD = 3;
export const MAX_WORD = 8;
export const SEED_BASE = 20261203;

// Wealth target at the end of each day (cumulative). Day 10 target is the win line.
export function dayTarget(day) {
  return START_COINS + 30 * day;
}

// Scrabble-style letter values: common letters are cheap, rare letters pay.
export const LETTER_VALUE = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// English letter frequency weights (per 1000) for seeded market draws.
export const LETTER_FREQ = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2,
  K: 8, L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91,
  U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};

// Price of a letter on the market: its value plus a small seeded wobble.
export function basePrice(letter, wobble) {
  return LETTER_VALUE[letter] + 1 + wobble;
}

export const PRICE_BUY_UP = 2; // a bought letter's price rises by this
export const PRICE_DAY_DOWN = 1; // an unsold letter's price falls by this each day
export const PRICE_MIN = 1;
export const PRICE_MAX = 15;

// Word value: sum of letter values x length bonus x rarity bonus, plus a craft bonus per letter.
// Length and rarity pay more than in v1: long words and rare letters must beat spamming
// short 4–5 letter words, or the market's interesting decision disappears.
export function lengthMultiplier(len) {
  if (len <= 3) return 1.0;
  if (len === 4) return 1.25;
  if (len === 5) return 1.6;
  if (len === 6) return 2.0;
  if (len === 7) return 2.4;
  return 2.9;
}
export const CRAFT_BONUS_PER_LETTER = 2;
export const RARITY_MULTIPLIER = 1.4; // word holds a letter worth 8+
export const WORD_VALUE_SCALE = 2.5; // a sold word must pay clearly more than its letters cost

export function wordValue(word) {
  let sum = 0;
  let rare = false;
  for (const ch of word) {
    const v = LETTER_VALUE[ch] ?? 1;
    sum += v;
    if (v >= 8) rare = true;
  }
  const value = Math.round(sum * lengthMultiplier(word.length) * (rare ? RARITY_MULTIPLIER : 1) * WORD_VALUE_SCALE)
    + CRAFT_BONUS_PER_LETTER * word.length;
  return value;
}

// Final rank titles by closing wealth.
export function rankTitle(wealth) {
  if (wealth >= dayTarget(DAYS_TOTAL)) return 'MARKET MASTER';
  if (wealth >= 250) return 'WORD BROKER';
  if (wealth >= 150) return 'SHARP TRADER';
  return 'ROOKIE TRADER';
}
