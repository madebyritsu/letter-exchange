// Input: click delegation on the stable containers plus keyboard play. Every control is a real
// <button>, so keyboard tab + Enter works too. First gesture unlocks audio.

import { doBuy, doTrayAdd, doTrayRemove, doClearTray, doSell, doEndDay, startGame, createWorld } from './world.js';
import { PHASE_PLAY, PHASE_END } from './world.js';
import { unlockAudio, toggleSound, sfxBuy, sfxPick, sfxSell, sfxError, sfxDay, sfxWin } from './audio.js';

export function attachInput(state, render, restart) {
  const marketBox = document.getElementById('market');
  const rackBox = document.getElementById('rack');
  const trayBox = document.getElementById('tray');

  function after(action) {
    render(state);
  }

  marketBox.addEventListener('click', (ev) => {
    unlockAudio();
    const btn = ev.target.closest('button[data-tile-id]');
    if (!btn) return;
    const ok = doBuy(state, Number(btn.dataset.tileId));
    if (ok) sfxBuy();
    else sfxError();
    after();
  });

  rackBox.addEventListener('click', (ev) => {
    unlockAudio();
    const btn = ev.target.closest('button[data-rack-index]');
    if (!btn) return;
    if (doTrayAdd(state, Number(btn.dataset.rackIndex))) sfxPick();
    after();
  });

  trayBox.addEventListener('click', (ev) => {
    unlockAudio();
    const btn = ev.target.closest('button[data-tray-index]');
    if (!btn) return;
    if (doTrayRemove(state, Number(btn.dataset.trayIndex))) sfxPick();
    after();
  });

  document.getElementById('sell-btn').addEventListener('click', () => {
    unlockAudio();
    const result = doSell(state);
    if (result === 'sold') sfxSell();
    else sfxError();
    after();
  });

  document.getElementById('clear-btn').addEventListener('click', () => {
    unlockAudio();
    if (doClearTray(state)) sfxPick();
    after();
  });

  document.getElementById('endday-btn').addEventListener('click', () => {
    unlockAudio();
    if (!doEndDay(state)) return;
    if (state.phase === PHASE_END) sfxWin();
    else sfxDay();
    after();
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    unlockAudio();
    startGame(state);
    sfxDay();
    after();
  });

  document.getElementById('again-btn').addEventListener('click', () => {
    unlockAudio();
    restart();
  });

  document.getElementById('help-btn').addEventListener('click', () => {
    unlockAudio();
    state.showHowto = true;
    after();
  });

  document.getElementById('howto-close').addEventListener('click', () => {
    unlockAudio();
    state.showHowto = false;
    after();
  });

  document.getElementById('sound-btn').addEventListener('click', (ev) => {
    unlockAudio();
    const on = toggleSound();
    ev.currentTarget.textContent = on ? 'SOUND ON' : 'SOUND OFF';
    after();
  });

  document.addEventListener('keydown', (ev) => {
    if (state.phase !== PHASE_PLAY || state.showHowto) return;
    if (ev.key === 'Enter') {
      const result = doSell(state);
      if (result === 'sold') sfxSell();
      else sfxError();
      after();
      return;
    }
    if (ev.key === 'Backspace') {
      ev.preventDefault();
      if (state.tray.length > 0) {
        doTrayRemove(state, state.tray.length - 1);
        sfxPick();
        after();
      }
      return;
    }
    if (ev.key === 'Escape') {
      doClearTray(state);
      after();
      return;
    }
    const letter = ev.key.toUpperCase();
    if (/^[A-Z]$/.test(letter)) {
      const idx = state.rack.indexOf(letter);
      if (idx !== -1) {
        unlockAudio();
        doTrayAdd(state, idx);
        sfxPick();
        after();
      }
    }
  });
}
