// DOM renderer: reads the world state and syncs the page. Cached element references, only
// textContent / classList updates — the DOM structure is built once in index.html and never
// rebuilt during play. Market, rack and tray tiles are re-created only when their contents
// change (tracked by a version stamp on the state).

import { targetFor, trayWord, trayValue, endSummary } from './world.js';
import { MIN_WORD } from './config.js';

const refs = {};
let lastMarketSig = '';
let lastRackSig = '';
let lastTraySig = '';

export function cacheRefs() {
  const ids = ['hud-day', 'hud-coins', 'hud-target', 'hud-words', 'hud-best', 'market', 'rack',
    'tray', 'word-value', 'sell-btn', 'clear-btn', 'endday-btn', 'feedback', 'howto', 'end',
    'end-wealth', 'end-target', 'end-words', 'end-earned', 'end-best', 'end-rank', 'end-note',
    'sound-btn', 'help-btn', 'market-note'];
  for (const id of ids) refs[id] = document.getElementById(id);
}

function tileButton(letter, extra, label, disabled) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `tile ${extra}`;
  b.textContent = letter;
  if (label) b.setAttribute('aria-label', label);
  if (disabled) b.disabled = true;
  return b;
}

function renderMarket(state) {
  const sig = state.market.map((t) => `${t.id}:${t.letter}:${t.price}:${t.moved}`).join('|');
  if (sig === lastMarketSig) return;
  lastMarketSig = sig;
  const box = refs.market;
  box.replaceChildren();
  for (const tile of state.market) {
    const wrap = document.createElement('div');
    wrap.className = 'market-tile';
    const btn = tileButton(tile.letter, 'market-letter', `Buy ${tile.letter} for ${tile.price} coins`);
    btn.dataset.tileId = String(tile.id);
    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = `${tile.price}`;
    const delta = document.createElement('span');
    delta.className = `delta ${tile.moved > 0 ? 'up' : tile.moved < 0 ? 'down' : ''}`;
    delta.textContent = tile.moved > 0 ? '▲' : tile.moved < 0 ? '▼' : '·';
    wrap.append(btn, price, delta);
    box.append(wrap);
  }
  refs['market-note'].textContent = 'Buy a letter and its twins get pricier (▲). Unsold letters get cheaper each day (▼).';
}

function renderRack(state) {
  const sig = state.rack.join(',');
  if (sig === lastRackSig) return;
  lastRackSig = sig;
  const box = refs.rack;
  box.replaceChildren();
  if (state.rack.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'Your rack is empty — buy letters from the market.';
    box.append(empty);
    return;
  }
  state.rack.forEach((letter, i) => {
    const btn = tileButton(letter, 'rack-letter', `Use ${letter}`);
    btn.dataset.rackIndex = String(i);
    box.append(btn);
  });
}

function renderTray(state) {
  const sig = state.tray.join(',');
  if (sig === lastTraySig) return;
  lastTraySig = sig;
  const box = refs.tray;
  box.replaceChildren();
  if (state.tray.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'Click rack letters (or type A–Z) to spell a word.';
    box.append(empty);
  } else {
    state.tray.forEach((letter, i) => {
      const btn = tileButton(letter, 'tray-letter', `Remove ${letter}`);
      btn.dataset.trayIndex = String(i);
      box.append(btn);
    });
  }
  const word = trayWord(state);
  const value = trayValue(state);
  const valueEl = refs['word-value'];
  if (word.length === 0) {
    valueEl.textContent = 'WORD VALUE: —';
    valueEl.className = 'word-value';
  } else if (word.length < MIN_WORD) {
    valueEl.textContent = `"${word}" — need ${MIN_WORD - word.length} more letter${MIN_WORD - word.length > 1 ? 's' : ''}`;
    valueEl.className = 'word-value';
  } else {
    valueEl.textContent = `"${word}" — WORTH ${value} COINS`;
    valueEl.className = 'word-value live';
  }
  refs['sell-btn'].disabled = word.length < MIN_WORD;
  refs['clear-btn'].disabled = word.length === 0;
}

export function render(state) {
  refs['hud-day'].textContent = `DAY ${state.day} / 10`;
  refs['hud-coins'].textContent = `${state.coins}`;
  refs['hud-target'].textContent = `${targetFor(state)}`;
  refs['hud-words'].textContent = `${state.wordsSold}`;
  refs['hud-best'].textContent = state.bestWord ? `"${state.bestWord.word}" ${state.bestWord.value}` : '—';
  renderMarket(state);
  renderRack(state);
  renderTray(state);
  const fb = refs.feedback;
  if (state.feedback) {
    fb.textContent = state.feedback.text;
    fb.className = `feedback show ${state.feedback.kind}`;
  } else {
    fb.className = 'feedback';
    fb.textContent = '';
  }
  refs.howto.classList.toggle('hidden', !state.showHowto);
  const endBox = refs.end;
  if (state.phase === 'end') {
    const s = endSummary(state);
    refs['end-wealth'].textContent = `${s.wealth} COINS`;
    refs['end-target'].textContent = `Target was ${s.target} — ${s.met ? 'TARGET MET!' : 'target missed'}`;
    refs['end-words'].textContent = `${s.wordsSold} words sold`;
    refs['end-earned'].textContent = `${s.totalEarned} coins earned from words`;
    refs['end-best'].textContent = s.bestWord ? `Best word: "${s.bestWord.word}" for ${s.bestWord.value}` : 'No word sold';
    refs['end-rank'].textContent = s.rank;
    refs['end-note'].textContent = s.met
      ? 'You beat the market. Play again for a new market.'
      : 'The market wins this time. Play again — prices reset, skill stays.';
    endBox.classList.remove('hidden');
  } else {
    endBox.classList.add('hidden');
  }
}
