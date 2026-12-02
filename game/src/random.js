// Deterministic PRNG (mulberry32). Every market, price wobble and shuffle in the game comes
// from a seed — never from Date.now or Math.random — so a ?shot= state replays byte-identical.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Integer in [min, max] from the PRNG.
export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Fisher-Yates shuffle driven by the seeded PRNG; returns a new array.
export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Weighted pick of one key from a {key: weight} table, driven by the seeded PRNG.
export function weightedPick(rng, table) {
  let total = 0;
  for (const k of Object.keys(table)) total += table[k];
  let roll = rng() * total;
  for (const k of Object.keys(table)) {
    roll -= table[k];
    if (roll <= 0) return k;
  }
  return Object.keys(table)[0];
}
