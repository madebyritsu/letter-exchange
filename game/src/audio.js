// Web Audio sound effects, synthesized — no audio files, no network. The context is created
// on the first user gesture (unlock), and a toggle silences everything.

let audioCtx = null;
let soundOn = true;

export function isSoundOn() {
  return soundOn;
}

export function toggleSound() {
  soundOn = !soundOn;
  return soundOn;
}

export function unlockAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, startAt, dur, type, vol) {
  if (!soundOn || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(vol, audioCtx.currentTime + startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + startAt + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + startAt);
  osc.stop(audioCtx.currentTime + startAt + dur + 0.05);
}

export function sfxBuy() {
  tone(520, 0, 0.09, 'triangle', 0.12);
}

export function sfxPick() {
  tone(660, 0, 0.06, 'triangle', 0.08);
}

export function sfxSell() {
  tone(523, 0, 0.1, 'triangle', 0.14);
  tone(659, 0.08, 0.1, 'triangle', 0.14);
  tone(784, 0.16, 0.18, 'triangle', 0.16);
}

export function sfxError() {
  tone(180, 0, 0.14, 'sawtooth', 0.07);
}

export function sfxDay() {
  tone(392, 0, 0.12, 'triangle', 0.12);
  tone(523, 0.1, 0.2, 'triangle', 0.12);
}

export function sfxWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, 'triangle', 0.14));
}
