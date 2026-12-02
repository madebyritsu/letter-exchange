// Letter Exchange — bootstrap. Event-driven DOM game: state changes re-render; there is no
// per-frame loop. The 1024x576 stage scales to the window so screenshots match the layout.

import { createWorld } from './world.js';
import { cacheRefs, render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { SEED_BASE } from './config.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || SEED_BASE) || SEED_BASE;

let state = shotName ? applyShot(seed, shotName) : createWorld(seed);

cacheRefs();

function scaleStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1024, window.innerHeight / 576);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function renderAll() {
  render(state);
  scaleStage();
}

function restart() {
  state = createWorld(seed + 1);
  renderAll();
}

window.addEventListener('resize', scaleStage);
attachInput(state, renderAll, restart);
renderAll();

// Exposed for headless checks: the live state, read-only for tests.
window.__letterExchange = { getState: () => state };
