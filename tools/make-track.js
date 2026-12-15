/* Synthesise an original rock instrumental: drums, bass, rhythm guitar,
   lead. No samples, no dependencies. Writes a stereo 16-bit WAV. */
const fs = require("node:fs");

const SR = 44100;
const BPM = 168;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const STEP = BAR / 16;

const bars = 40;
const total = bars * BAR + 1.6;
const N = Math.ceil(total * SR);

const L = new Float32Array(N);
const R = new Float32Array(N);

/* ---------- helpers ---------- */

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function polyBlep(t, dt) {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/* one-pole low pass */
function lp(buf, cut) {
  const a = 1 - Math.exp((-2 * Math.PI * cut) / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i += 1) {
    y += a * (buf[i] - y);
    buf[i] = y;
  }
}

function hp(buf, cut) {
  const a = 1 - Math.exp((-2 * Math.PI * cut) / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i += 1) {
    y += a * (buf[i] - y);
    buf[i] -= y;
  }
}

/* ---------- guitar ---------- */

let seed = 12345;
function noise() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

function guitarNote(buf, start, dur, midiNote, gain, palm) {
  const f = midi(midiNote);
  const len = Math.floor(dur * SR);
  const detune = [0.994, 1, 1.006];
  const phases = [0, 0.33, 0.66];
  const attack = palm ? 0.002 : 0.012;
  const decay = palm ? 0.07 : 0.55;
  const aSamp = Math.max(1, Math.floor(attack * SR));
  const dSamp = Math.max(1, Math.floor(decay * SR));
  const startIdx = Math.floor(start * SR);

  for (let i = 0; i < len; i += 1) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / SR;
    let v = 0;
    for (let k = 0; k < 3; k += 1) {
      const dt = (f * detune[k]) / SR;
      phases[k] += dt;
      if (phases[k] >= 1) phases[k] -= 1;
      v += 2 * phases[k] - 1 - polyBlep(phases[k], dt);
    }
    v /= 3;
    /* soft clip, then a slow body roll-off */
    v = Math.tanh(v * 4.2);
    let env;
    if (palm) env = Math.exp(-t / 0.055) * 0.9 + Math.exp(-t / 0.22) * 0.1;
    else env = Math.min(1, t / attack) * (0.55 + 0.45 * Math.exp(-t / decay));
    if (i > aSamp) env *= 0.9 + 0.1 * Math.exp(-(i - aSamp) / dSamp);
    buf[idx] += v * env * gain;
  }
}

/* ---------- bass ---------- */

function bassNote(start, dur, midiNote, gain) {
  const buf = new Float32Array(Math.floor(dur * SR));
  const f = midi(midiNote);
  let ph = 0;
  let ph2 = 0.25;
  for (let i = 0; i < buf.length; i += 1) {
    const t = i / SR;
    const dt = f / SR;
    ph += dt;
    if (ph >= 1) ph -= 1;
    ph2 += dt * 0.5;
    if (ph2 >= 1) ph2 -= 1;
    const saw = 2 * ph - 1 - polyBlep(ph, dt);
    const sub = Math.sin(2 * Math.PI * ph2);
    const env = Math.min(1, t / 0.008) * Math.exp(-t / 0.42);
    buf[i] = (saw * 0.55 + sub * 0.75) * env * gain;
  }
  lp(buf, 520);
  hp(buf, 45);
  const startIdx = Math.floor(start * SR);
  for (let i = 0; i < buf.length; i += 1) {
    if (startIdx + i < N) L[startIdx + i] += buf[i];
  }
}

/* ---------- lead ---------- */

function leadNote(start, dur, midiNote, gain) {
  const buf = new Float32Array(Math.floor(dur * SR));
  let ph = 0;
  let ph2 = 0.5;
  const f0 = midi(midiNote);
  for (let i = 0; i < buf.length; i += 1) {
    const t = i / SR;
    const vib = 1 + Math.sin(2 * Math.PI * 5.2 * t) * 0.004 * Math.min(1, t / 0.25);
    const f = f0 * vib;
    const dt = f / SR;
    ph += dt;
    if (ph >= 1) ph -= 1;
    ph2 += dt * 1.005;
    if (ph2 >= 1) ph2 -= 1;
    let v = 2 * ph - 1 - polyBlep(ph, dt);
    v += (2 * ph2 - 1 - polyBlep(ph2, dt)) * 0.45;
    v = Math.tanh(v * 2.6);
    const env = Math.min(1, t / 0.02) * Math.exp(-t / 0.5) * (t > dur - 0.06 ? Math.max(0, (dur - t) / 0.06) : 1);
    buf[i] = v * env * gain;
  }
  lp(buf, 4600);
  hp(buf, 180);
  const startIdx = Math.floor(start * SR);
  const echo = Math.floor(0.19 * SR);
  for (let i = 0; i < buf.length; i += 1) {
    if (startIdx + i < N) {
      L[startIdx + i] += buf[i] * 0.7;
      R[startIdx + i] += buf[i] * 0.5;
      if (startIdx + i + echo < N) {
        L[startIdx + i + echo] += buf[i] * 0.22;
        R[startIdx + i + echo] += buf[i] * 0.26;
      }
    }
  }
}

/* ---------- drums ---------- */

function kick(start, gain) {
  const len = Math.floor(0.32 * SR);
  const s = Math.floor(start * SR);
  let ph = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const f = 44 + 118 * Math.exp(-t / 0.035);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t / 0.16);
    const click = Math.exp(-t / 0.004) * 0.4;
    const v = (Math.sin(ph) * env + noise() * click) * gain;
    if (s + i < N) {
      L[s + i] += v;
      R[s + i] += v;
    }
  }
}

function snare(start, gain) {
  const len = Math.floor(0.26 * SR);
  const s = Math.floor(start * SR);
  const body = new Float32Array(len);
  let ph = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    ph += (2 * Math.PI * 186) / SR;
    body[i] = Math.sin(ph) * Math.exp(-t / 0.06) * 0.5 + noise() * Math.exp(-t / 0.085);
  }
  hp(body, 320);
  lp(body, 8200);
  for (let i = 0; i < len; i += 1) {
    const v = body[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.95;
      R[s + i] += v;
    }
  }
}

function hat(start, gain, open) {
  const len = Math.floor((open ? 0.18 : 0.05) * SR);
  const s = Math.floor(start * SR);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    buf[i] = noise() * Math.exp(-t / (open ? 0.07 : 0.016));
  }
  hp(buf, 7200);
  for (let i = 0; i < len; i += 1) {
    const v = buf[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.8;
      R[s + i] += v;
    }
  }
}

function crash(start, gain) {
  const len = Math.floor(0.9 * SR);
  const s = Math.floor(start * SR);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    buf[i] = noise() * Math.exp(-t / 0.4);
  }
  hp(buf, 4200);
  for (let i = 0; i < len; i += 1) {
    const v = buf[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.85;
      R[s + i] += v;
    }
  }
}

/* ---------- arrangement ---------- */

const E2 = 40;
const G2 = 43;
const A2 = 45;
const B2 = 47;
const C3 = 48;
const D3 = 50;

function barStart(bar) {
  return bar * BAR;
}

/* palm-muted rhythm, 8ths across a given root */
function chug(bar, root, vel) {
  for (let s = 0; s < 8; s += 1) {
    const t = barStart(bar) + s * (STEP * 2);
    guitarNote(L, t, STEP * 1.7, root, vel, true);
    guitarNote(R, t + 0.011, STEP * 1.7, root, vel * 0.85, true);
  }
}

function openChord(bar, root, vel) {
  guitarNote(L, barStart(bar), BAR * 0.92, root, vel, false);
  guitarNote(R, barStart(bar) + 0.012, BAR * 0.92, root, vel * 0.9, false);
  guitarNote(L, barStart(bar) + 0.004, BAR * 0.92, root + 7, vel * 0.55, false);
  guitarNote(R, barStart(bar) + 0.016, BAR * 0.92, root + 12, vel * 0.35, false);
}

/* ---- intro 0-1 ---- */
for (let b = 0; b < 2; b += 1) {
  kick(barStart(b), 0.5);
  for (let s = 0; s < 8; s += 1) hat(barStart(b) + s * STEP * 2, s % 2 ? 0.1 : 0.16, false);
  chug(b, E2, 0.1);
}
snare(barStart(1) + BEAT * 3, 0.3);

/* ---- verse 2-9 ---- */
for (let b = 2; b < 10; b += 1) {
  const t0 = barStart(b);
  kick(t0, 0.72);
  kick(t0 + BEAT * 2, 0.66);
  if (b % 2) kick(t0 + BEAT * 3.5, 0.5);
  snare(t0 + BEAT * 1, 0.62);
  snare(t0 + BEAT * 3, 0.68);
  for (let s = 0; s < 8; s += 1) hat(t0 + s * STEP * 2, s % 2 ? 0.11 : 0.2, false);
  hat(t0 + BEAT * 3.5, 0.14, true);

  if (b % 4 === 3) {
    chug(b, E2, 0.12);
    chug(b, G2, 0.0);
    for (let k = 0; k < 4; k += 1) {
      guitarNote(L, t0 + BEAT * 3 + k * (BEAT / 4), 0.09, k === 3 ? B2 : E2, 0.1, true);
      guitarNote(R, t0 + BEAT * 3 + k * (BEAT / 4) + 0.008, 0.09, k === 3 ? B2 : E2, 0.09, true);
    }
  } else {
    chug(b, E2, 0.13);
  }
  bassNote(t0, BEAT * 1.6, E2 - 12, 0.5);
  bassNote(t0 + BEAT * 2, BEAT * 1.6, E2 - 12, 0.45);
  bassNote(t0 + BEAT * 3.5, BEAT * 0.5, G2 - 12, 0.4);
}

/* ---- chorus 10-17 ---- */
const chorusRoots = [E2, C3, G2, D3];
for (let b = 10; b < 18; b += 1) {
  const t0 = barStart(b);
  const root = chorusRoots[(b - 10) % 4];
  crash(t0, b === 10 ? 0.34 : 0.12);
  kick(t0, 0.8);
  kick(t0 + BEAT * 2, 0.7);
  kick(t0 + BEAT * 2.75, 0.5);
  snare(t0 + BEAT * 1, 0.7);
  snare(t0 + BEAT * 3, 0.74);
  for (let s = 0; s < 8; s += 1) hat(t0 + s * STEP * 2, s % 2 ? 0.12 : 0.22, false);

  openChord(b, root, 0.1);
  chug(b, root + 12, 0.05);

  bassNote(t0, BEAT * 1.9, root - 12, 0.55);
  bassNote(t0 + BEAT * 2, BEAT * 1.4, root - 12, 0.5);
  bassNote(t0 + BEAT * 3.5, BEAT * 0.5, root - 5, 0.42);

  /* hook */
  const hook = [
    [E2 + 24, 0, 1],
    [G2 + 24, 1, 1],
    [A2 + 24, 2, 1],
    [B2 + 24, 3, 1]
  ];
  if (b % 4 === 0) {
    hook.forEach(([n, beat, dur]) => leadNote(t0 + beat * BEAT, dur * BEAT * 0.9, n, 0.2));
  } else if (b % 4 === 1) {
    leadNote(t0 + 0.5 * BEAT, BEAT, A2 + 24, 0.2);
    leadNote(t0 + 1.5 * BEAT, BEAT, G2 + 24, 0.2);
    leadNote(t0 + 2.5 * BEAT, BEAT * 1.2, E2 + 24, 0.2);
  } else if (b % 4 === 2) {
    leadNote(t0 + 0 * BEAT, BEAT, D3 + 24, 0.2);
    leadNote(t0 + 1 * BEAT, BEAT, E2 + 24, 0.2);
    leadNote(t0 + 2 * BEAT, BEAT * 1.6, G2 + 24, 0.2);
  }
}

/* ---- bridge 18-21: half time ---- */
for (let b = 18; b < 22; b += 1) {
  const t0 = barStart(b);
  const root = b % 2 ? C3 : D3;
  kick(t0, 0.7);
  snare(t0 + BEAT * 2, 0.62);
  for (let s = 0; s < 8; s += 1) hat(t0 + s * STEP * 2, s % 2 ? 0.08 : 0.14, false);
  openChord(b, root, 0.09);
  bassNote(t0, BAR * 0.95, root - 12, 0.5);
  leadNote(t0 + BEAT * 1, BEAT * 1.4, root + 12, 0.16);
  leadNote(t0 + BEAT * 2.5, BEAT * 1.2, root + 19, 0.14);
}

/* ---- final chorus 22-33 ---- */
for (let b = 22; b < 34; b += 1) {
  const t0 = barStart(b);
  const root = chorusRoots[(b - 22) % 4];
  crash(t0, b === 22 ? 0.36 : 0.1);
  kick(t0, 0.82);
  kick(t0 + BEAT * 2, 0.72);
  kick(t0 + BEAT * 2.75, 0.52);
  snare(t0 + BEAT * 1, 0.72);
  snare(t0 + BEAT * 3, 0.76);
  for (let s = 0; s < 8; s += 1) hat(t0 + s * STEP * 2, s % 2 ? 0.12 : 0.22, false);
  openChord(b, root, 0.11);
  chug(b, root + 12, 0.06);
  bassNote(t0, BEAT * 1.9, root - 12, 0.58);
  bassNote(t0 + BEAT * 2, BEAT * 1.4, root - 12, 0.52);
  bassNote(t0 + BEAT * 3.5, BEAT * 0.5, root - 5, 0.44);
  if (b % 2 === 0) {
    leadNote(t0 + 0.0 * BEAT, BEAT * 0.9, E2 + 24, 0.22);
    leadNote(t0 + 1.0 * BEAT, BEAT * 0.9, G2 + 24, 0.22);
    leadNote(t0 + 2.0 * BEAT, BEAT * 0.9, B2 + 24, 0.22);
    leadNote(t0 + 3.0 * BEAT, BEAT * 0.9, D3 + 24, 0.22);
  } else {
    leadNote(t0 + 0.5 * BEAT, BEAT * 1.4, A2 + 24, 0.22);
    leadNote(t0 + 2.0 * BEAT, BEAT * 1.4, G2 + 24, 0.2);
  }
}

/* ---- outro 34-39 ---- */
for (let b = 34; b < 39; b += 1) {
  const t0 = barStart(b);
  kick(t0, 0.68);
  snare(t0 + BEAT * 2, 0.6);
  for (let s = 0; s < 8; s += 1) hat(t0 + s * STEP * 2, s % 2 ? 0.1 : 0.17, false);
  chug(b, E2, 0.11 - (b - 34) * 0.015);
  bassNote(t0, BAR * 0.9, E2 - 12, 0.42 - (b - 34) * 0.06);
}
crash(barStart(39), 0.4);
openChord(39, E2, 0.1);
bassNote(barStart(39), BAR * 1.2, E2 - 12, 0.4);

/* ---------- master ---------- */

let peak = 0;
for (let i = 0; i < N; i += 1) {
  const t = i / SR;
  /* fade the last 1.3s */
  const fadeStart = total - 1.3;
  const g = t > fadeStart ? Math.max(0, 1 - (t - fadeStart) / 1.3) : 1;
  L[i] = Math.tanh(L[i] * 0.85) * g;
  R[i] = Math.tanh(R[i] * 0.85) * g;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}

const norm = 0.89 / (peak || 1);
let sumSq = 0;
for (let i = 0; i < N; i += 1) {
  L[i] *= norm;
  R[i] *= norm;
  sumSq += L[i] * L[i];
}
const rms = Math.sqrt(sumSq / N);
console.log("seconds:", total.toFixed(2), "peak in:", peak.toFixed(3), "rms out:", rms.toFixed(4));

/* ---------- wav ---------- */

const bytes = 44 + N * 4;
const buf = Buffer.alloc(bytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(bytes - 8, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);

let o = 44;
for (let i = 0; i < N; i += 1) {
  buf.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), o);
  buf.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), o + 2);
  o += 4;
}

const out = process.argv[2] || "side-street.wav";
fs.writeFileSync(out, buf);
console.log("wrote", out, (bytes / 1048576).toFixed(2), "MiB");
