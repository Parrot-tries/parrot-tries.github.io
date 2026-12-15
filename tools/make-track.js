/* Build an original rock instrumental for the page.

   Instruments: electric guitar (rhythm, clean arpeggios, lead), bass,
   drum kit and piano. Everything is synthesised from scratch: no samples,
   no loops, no borrowed recordings.

   Key E, 148 BPM, 56 bars. I-V-vi-IV through the verses and choruses,
   half-time bridge, last chord left ringing.

   Usage: node make-track.js out.wav
*/

const fs = require("node:fs");

const SR = 44100;
const BPM = 148;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const EIGHTH = BEAT / 2;
const SIXTEENTH = BEAT / 4;

const BARS = 56;
const TAIL = 2.2;
const TOTAL = BARS * BAR + TAIL;
const N = Math.ceil(TOTAL * SR);

const L = new Float32Array(N);
const R = new Float32Array(N);
const SEND = new Float32Array(N);   /* reverb bus */

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const barT = (bar) => bar * BAR;

let seed = 0x9e3779b9;
function noise() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

function clearNoise() {
  seed = 0x9e3779b9;
}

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

/* RBJ biquad, in place */
function biquad(buf, type, freq, q, gainDb) {
  const w0 = (2 * Math.PI * clamp(freq, 20, SR * 0.45)) / SR;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const alpha = sin / (2 * Math.max(0.0001, q));
  let b0, b1, b2, a0, a1, a2;

  if (type === "lp") {
    b0 = (1 - cos) / 2;
    b1 = 1 - cos;
    b2 = (1 - cos) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else if (type === "hp") {
    b0 = (1 + cos) / 2;
    b1 = -(1 + cos);
    b2 = (1 + cos) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else if (type === "bp") {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else {
    const A = Math.pow(10, (gainDb || 0) / 40);
    b0 = 1 + alpha * A;
    b1 = -2 * cos;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cos;
    a2 = 1 - alpha / A;
  }

  const nb0 = b0 / a0;
  const nb1 = b1 / a0;
  const nb2 = b2 / a0;
  const na1 = a1 / a0;
  const na2 = a2 / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;

  for (let i = 0; i < buf.length; i += 1) {
    const x = buf[i];
    const y = nb0 * x + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    buf[i] = y;
  }
}

function add(buf, start, gainL, gainR, destL, destR) {
  const s = Math.round(start * SR);
  const gL = gainL;
  const gR = gainR;
  for (let i = 0; i < buf.length; i += 1) {
    const j = s + i;
    if (j < 0 || j >= N) continue;
    const v = buf[i];
    destL[j] += v * gL;
    destR[j] += v * gR;
  }
}

/* ------------------------------------------------------------------ */
/* chords                                                              */
/* ------------------------------------------------------------------ */

const CHORDS = {
  E: { gtr: 40, bass: 28, piano: [52, 56, 59, 64], lead: 64 },
  B: { gtr: 47, bass: 35, piano: [51, 54, 59, 63], lead: 63 },
  Cm: { gtr: 49, bass: 37, piano: [49, 52, 56, 61], lead: 61 },
  A: { gtr: 45, bass: 33, piano: [45, 48, 52, 57], lead: 57 }
};

const PROG = ["E", "B", "Cm", "A"];

/* ------------------------------------------------------------------ */
/* electric guitar                                                     */
/* ------------------------------------------------------------------ */

function sawVoice(buf, startIdx, freq, len, amp) {
  let ph = Math.random();
  const dt = freq / SR;
  for (let i = 0; i < len; i += 1) {
    ph += dt;
    if (ph >= 1) ph -= 1;
    buf[startIdx + i] += (2 * ph - 1 - polyBlep(ph, dt)) * amp;
  }
}

function guitarChord(start, dur, root, gain, palm, bright) {
  const len = Math.min(Math.floor((dur + 0.45) * SR), Math.floor((TOTAL - start) * SR));
  if (len <= 0) return;
  const bufL = new Float32Array(len);
  const bufR = new Float32Array(len);
  const notes = [root, root + 7, root + 12];
  let phL = [Math.random(), Math.random(), Math.random()];
  let phR = [Math.random(), Math.random(), Math.random()];
  const detune = [0.996, 1, 1.004];

  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    let vL = 0;
    let vR = 0;
    for (let n = 0; n < notes.length; n += 1) {
      const f = midi(notes[n]);
      for (let k = 0; k < 3; k += 1) {
        const dt = (f * detune[k]) / SR;
        phL[n] += dt;
        phR[n] += dt;
        if (phL[n] >= 1) phL[n] -= 1;
        if (phR[n] >= 1) phR[n] -= 1;
        vL += 2 * phL[n] - 1 - polyBlep(phL[n], dt);
        vR += 2 * phR[n] - 1 - polyBlep(phR[n], dt);
      }
    }
    vL = Math.tanh((vL / 9) * 6.4);
    vR = Math.tanh((vR / 9) * 6.4);

    let env;
    if (palm) {
      env = Math.min(1, t / 0.004) * (0.86 * Math.exp(-t / 0.085) + 0.14 * Math.exp(-t / 0.32));
    } else {
      env = Math.min(1, t / 0.012) * (0.62 + 0.38 * Math.exp(-t / 0.9));
      if (t > dur) env *= Math.max(0, 1 - (t - dur) / 0.12);
    }
    bufL[i] = vL * env;
    bufR[i] = vR * env;
  }

  biquad(bufL, "hp", 85, 0.7);
  biquad(bufR, "hp", 85, 0.7);
  biquad(bufL, "lp", bright ? 4200 : 3200, 0.9);
  biquad(bufR, "lp", bright ? 4000 : 3100, 0.9);

  add(bufL, start, gain * 1.02, gain * 0.82, L, R);
  add(bufR, start + 0.009, gain * 0.82, gain * 1.02, L, R);
}

function cleanArp(start, dur, note, gain, pan) {
  const len = Math.min(Math.floor((dur + 0.9) * SR), Math.floor((TOTAL - start) * SR));
  if (len <= 0) return;
  const buf = new Float32Array(len);
  const f = midi(note);
  let ph = Math.random();
  let ph2 = Math.random();
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const dt = f / SR;
    ph += dt;
    ph2 += dt * 1.002;
    if (ph >= 1) ph -= 1;
    if (ph2 >= 1) ph2 -= 1;
    let v = (2 * ph - 1 - polyBlep(ph, dt)) * 0.55;
    v += (2 * ph2 - 1 - polyBlep(ph2, dt)) * 0.35;
    v = Math.tanh(v * 1.5);
    const env = Math.min(1, t / 0.009) * (0.5 * Math.exp(-t / 0.5) + 0.5 * Math.exp(-t / 1.1));
    buf[i] = v * env;
  }
  biquad(buf, "hp", 160, 0.7);
  biquad(buf, "lp", 1900, 1.0);
  add(buf, start, gain * (1 - pan), gain * (1 + pan), L, R);
}

function leadNote(start, dur, note, gain, vibrato) {
  const len = Math.min(Math.floor((dur + 0.55) * SR), Math.floor((TOTAL - start) * SR));
  if (len <= 0) return;
  const buf = new Float32Array(len);
  const f0 = midi(note);
  let ph = Math.random();
  let ph2 = Math.random();
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const vib = 1 + (vibrato ? Math.sin(2 * Math.PI * 5.1 * t) * 0.0032 * Math.min(1, t / 0.28) : 0);
    const dt = (f0 * vib) / SR;
    ph += dt;
    ph2 += dt * 1.004;
    if (ph >= 1) ph -= 1;
    if (ph2 >= 1) ph2 -= 1;
    let v = (2 * ph - 1 - polyBlep(ph, dt)) * 0.62;
    v += (2 * ph2 - 1 - polyBlep(ph2, dt)) * 0.3;
    v += Math.sin(2 * Math.PI * f0 * t) * 0.16;
    v = Math.tanh(v * 2.2);
    let env = Math.min(1, t / 0.014) * (0.68 + 0.32 * Math.exp(-t / 0.7));
    if (t > dur) env *= Math.max(0, 1 - (t - dur) / 0.13);
    buf[i] = v * env;
  }
  biquad(buf, "hp", 180, 0.7);
  biquad(buf, "lp", 3600, 0.9);
  biquad(buf, "peak", 1400, 1.2, 2);

  add(buf, start, gain * 0.92, gain * 0.8, L, R);
  add(buf, start + 0.012, gain * 0.8, gain * 0.92, L, R);

  /* a short echo, the way a lead sits in a room */
  const echo = Math.floor(0.26 * SR);
  for (let i = 0; i < buf.length; i += 1) {
    const j = Math.round(start * SR) + i + echo;
    if (j >= N) break;
    L[j] += buf[i] * gain * 0.16;
    R[j] += buf[i] * gain * 0.2;
  }
  for (let i = 0; i < len; i += 1) {
    const j = Math.round(start * SR) + i;
    if (j < N) SEND[j] += buf[i] * gain * 0.35;
  }
}

/* ------------------------------------------------------------------ */
/* piano                                                               */
/* ------------------------------------------------------------------ */

function pianoNote(start, dur, note, gain, pan) {
  const ring = 2.6 * Math.pow(0.5, (note - 45) / 18);
  const len = Math.min(Math.floor((dur + ring) * SR), Math.floor((TOTAL - start) * SR));
  if (len <= 0) return;
  const buf = new Float32Array(len);
  const f = midi(note);
  const bright = clamp(gain * 1.6, 0.15, 1);
  const partials = [1, 2, 3, 4, 5, 6, 7, 8, 10];
  const amps = [1, 0.52, 0.31, 0.19, 0.12, 0.085, 0.06, 0.04, 0.022];
  const stretch = 1 + 0.00035 * (note - 48) * 0.4;

  for (let p = 0; p < partials.length; p += 1) {
    const pf = f * partials[p] * (1 + 0.00028 * partials[p] * partials[p]);
    if (pf > SR * 0.42) continue;
    const amp = amps[p] * bright;
    const tau = (1.9 / (1 + p * 0.55)) * (1 + Math.max(0, 60 - note) / 30);
    const ph0 = Math.random() * Math.PI * 2;
    const ph1 = Math.random() * Math.PI * 2;
    const beat = 1 + Math.random() * 0.0009;
    for (let i = 0; i < len; i += 1) {
      const t = i / SR;
      const env = Math.min(1, t / 0.0035) * Math.exp(-t / tau);
      const s = Math.sin(ph0 + 2 * Math.PI * pf * t) + Math.sin(ph1 + 2 * Math.PI * pf * beat * t);
      buf[i] += s * 0.5 * amp * env;
    }
  }

  /* hammer and key noise, very short */
  const hammer = Math.floor(0.012 * SR);
  for (let i = 0; i < hammer && i < len; i += 1) {
    const t = i / SR;
    buf[i] += noise() * 0.05 * Math.exp(-t / 0.0035) * bright;
  }

  biquad(buf, "hp", 42, 0.7);
  biquad(buf, "lp", 6800, 0.75);
  if (dur < ring) {
    const rel = Math.floor(dur * SR);
    const fade = Math.floor(0.09 * SR);
    for (let i = rel; i < len; i += 1) {
      const k = Math.max(0, 1 - (i - rel) / fade);
      buf[i] *= k;
    }
  }

  add(buf, start, gain * (1 - pan), gain * (1 + pan), L, R);
  add(buf, start, gain * 0.13, gain * 0.13, SEND, SEND);
  biquad(buf, "lp", 6000, 0.7);
}

/* ------------------------------------------------------------------ */
/* bass                                                                */
/* ------------------------------------------------------------------ */

function bassNote(start, dur, note, gain) {
  const len = Math.min(Math.floor((dur + 0.06) * SR), Math.floor((TOTAL - start) * SR));
  if (len <= 0) return;
  const buf = new Float32Array(len);
  const f = midi(note);
  let ph = 0;
  let ph2 = 0.25;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const dt = f / SR;
    ph += dt;
    ph2 += dt * 0.5;
    if (ph >= 1) ph -= 1;
    if (ph2 >= 1) ph2 -= 1;
    const saw = 2 * ph - 1 - polyBlep(ph, dt);
    const sub = Math.sin(2 * Math.PI * ph2);
    const env = Math.min(1, t / 0.006) * (0.72 + 0.28 * Math.exp(-t / 0.25));
    const rel = t > dur ? Math.max(0, 1 - (t - dur) / 0.05) : 1;
    buf[i] = (saw * 0.45 + sub * 0.75) * env * rel;
  }
  biquad(buf, "lp", 720, 0.9);
  biquad(buf, "hp", 38, 0.7);
  add(buf, start, gain * 0.96, gain * 0.96, L, R);
}

/* ------------------------------------------------------------------ */
/* drums                                                               */
/* ------------------------------------------------------------------ */

function kick(start, gain) {
  const len = Math.floor(0.34 * SR);
  const s = Math.round(start * SR);
  let ph = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const f = 46 + 108 * Math.exp(-t / 0.032);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t / 0.15);
    const click = Math.exp(-t / 0.0035) * 0.28;
    const v = (Math.sin(ph) * env + noise() * click) * gain;
    if (s + i < N) {
      L[s + i] += v;
      R[s + i] += v;
    }
  }
}

function snare(start, gain) {
  const len = Math.floor(0.3 * SR);
  const s = Math.round(start * SR);
  const buf = new Float32Array(len);
  let ph = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    ph += (2 * Math.PI * 188) / SR;
    buf[i] = Math.sin(ph) * Math.exp(-t / 0.055) * 0.42 + noise() * Math.exp(-t / 0.075);
  }
  biquad(buf, "hp", 260, 0.8);
  biquad(buf, "lp", 9000, 0.7);
  for (let i = 0; i < len; i += 1) {
    const v = buf[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.95;
      R[s + i] += v;
      SEND[s + i] += v * 0.22;
    }
  }
}

function hat(start, gain, open) {
  const len = Math.floor((open ? 0.2 : 0.055) * SR);
  const s = Math.round(start * SR);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    buf[i] = noise() * Math.exp(-t / (open ? 0.075 : 0.014));
  }
  biquad(buf, "hp", 7400, 0.8);
  for (let i = 0; i < len; i += 1) {
    const v = buf[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.82;
      R[s + i] += v;
    }
  }
}

function crash(start, gain) {
  const len = Math.floor(1.0 * SR);
  const s = Math.round(start * SR);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    buf[i] = noise() * Math.exp(-t / 0.42);
  }
  biquad(buf, "hp", 4300, 0.7);
  for (let i = 0; i < len; i += 1) {
    const v = buf[i] * gain;
    if (s + i < N) {
      L[s + i] += v * 0.85;
      R[s + i] += v;
      SEND[s + i] += v * 0.12;
    }
  }
}

function tom(start, gain, pitch) {
  const len = Math.floor(0.24 * SR);
  const s = Math.round(start * SR);
  let ph = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR;
    const f = pitch * (1 + 0.4 * Math.exp(-t / 0.05));
    ph += (2 * Math.PI * f) / SR;
    const v = Math.sin(ph) * Math.exp(-t / 0.12) * gain;
    if (s + i < N) {
      L[s + i] += v * 0.9;
      R[s + i] += v;
      SEND[s + i] += v * 0.15;
    }
  }
}

/* ------------------------------------------------------------------ */
/* parts                                                               */
/* ------------------------------------------------------------------ */

function barDrums(bar, style, fill) {
  const t0 = barT(bar);
  const hats = [0.85, 0.42, 0.66, 0.42, 0.8, 0.44, 0.68, 0.46];

  if (style === "verse") {
    kick(t0, 0.72);
    kick(t0 + BEAT * 2, 0.6);
    if (bar % 2) kick(t0 + BEAT * 3.5, 0.42);
    snare(t0 + BEAT, 0.58);
    snare(t0 + BEAT * 3, 0.63);
    for (let i = 0; i < 8; i += 1) hat(t0 + i * EIGHTH, hats[i] * 0.18, false);
  } else if (style === "chorus") {
    crash(t0, bar % 4 === 0 ? 0.26 : 0.07);
    kick(t0, 0.86);
    kick(t0 + BEAT * 2, 0.72);
    kick(t0 + BEAT * 2.75, 0.46);
    snare(t0 + BEAT, 0.72);
    snare(t0 + BEAT * 3, 0.76);
    for (let i = 0; i < 8; i += 1) hat(t0 + i * EIGHTH, hats[i] * 0.2, false);
    if (bar % 4 === 3) hat(t0 + BEAT * 3.5, 0.11, true);
  } else if (style === "bridge") {
    kick(t0, 0.66);
    snare(t0 + BEAT * 2, 0.52);
    for (let i = 0; i < 4; i += 1) hat(t0 + i * BEAT, 0.13, false);
    if (bar % 2 === 1) crash(t0, 0.08);
  } else if (style === "intro") {
    kick(t0, 0.42);
    if (bar % 2) snare(t0 + BEAT * 2, 0.2);
    for (let i = 0; i < 8; i += 1) hat(t0 + i * EIGHTH, hats[i] * 0.1, false);
  }

  if (fill) {
    const p = t0 + BEAT * 3;
    for (let i = 0; i < 4; i += 1) {
      const t = p + i * SIXTEENTH;
      if (i === 3) snare(t, 0.5);
      else tom(t, 0.3 + i * 0.03, i % 2 ? 118 : 92);
    }
  }
}

function strumBar(bar, chord, palm, gain, bright) {
  const c = CHORDS[chord];
  if (palm) {
    for (let i = 0; i < 8; i += 1) {
      const t = barT(bar) + i * EIGHTH;
      guitarChord(t, EIGHTH * 0.82, c.gtr, gain, true, bright);
    }
  } else {
    guitarChord(barT(bar), BAR * 0.86, c.gtr, gain, false, bright);
    guitarChord(barT(bar) + BEAT * 2.5, BEAT * 1.2, c.gtr, gain * 0.85, false, bright);
  }
}

function pianoBar(bar, chord, style) {
  const c = CHORDS[chord];
  const t0 = barT(bar);
  const notes = c.piano;

  if (style === "intro") {
    const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
    for (let i = 0; i < 8; i += 1) {
      pianoNote(t0 + i * EIGHTH, EIGHTH * 1.1, notes[pattern[i]], 0.24, (i % 2 ? 0.12 : -0.1));
    }
  } else if (style === "verse") {
    pianoNote(t0, BEAT * 0.9, notes[0], 0.27, -0.08);
    pianoNote(t0, BEAT * 0.9, notes[2], 0.23, 0.06);
    pianoNote(t0 + BEAT * 2, BEAT * 0.9, notes[1], 0.25, -0.04);
    pianoNote(t0 + BEAT * 2, BEAT * 0.9, notes[3], 0.21, 0.1);
    pianoNote(t0 + BEAT * 3.5, BEAT * 0.5, notes[2], 0.16, 0);
  } else if (style === "chorus") {
    for (const n of [notes[0], notes[1], notes[2], notes[3]]) {
      pianoNote(t0, BAR * 0.92, n, 0.23, (n - 58) / 60);
      pianoNote(t0, BAR * 0.9, n + 12, 0.13, (n - 58) / 50);
    }
    pianoNote(t0 + BEAT * 2, BEAT * 0.8, notes[3], 0.21, 0.08);
    pianoNote(t0 + BEAT * 3, BEAT * 0.6, notes[2], 0.17, -0.06);
  } else if (style === "bridge") {
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
    for (let i = 0; i < 8; i += 1) {
      pianoNote(t0 + i * EIGHTH, EIGHTH * 1.4, notes[pattern[i]], 0.23, (i % 2 ? 0.14 : -0.12));
    }
  } else if (style === "outro") {
    for (const n of notes) pianoNote(t0, BAR * 1.1, n, 0.22, (n - 58) / 70);
  }
}

function bassBar(bar, chord, style) {
  const c = CHORDS[chord];
  const t0 = barT(bar);
  if (style === "intro") {
    bassNote(t0, BAR * 0.95, c.bass, 0.3);
    return;
  }
  for (let i = 0; i < 8; i += 1) {
    const off = i === 7 ? 7 : 0;
    bassNote(t0 + i * EIGHTH, EIGHTH * 0.8, c.bass + off, 0.38 + (i % 2 ? 0 : 0.05));
  }
  if (style === "chorus" && bar % 2 === 1) {
    bassNote(t0 + BEAT * 3.5, BEAT * 0.45, c.bass + 12, 0.3);
  }
}

function leadBar(bar, notes, gain) {
  const t0 = barT(bar);
  for (const [beat, len, note] of notes) {
    leadNote(t0 + beat * BEAT, len * BEAT, note, gain, len > 0.75);
  }
}

/* ------------------------------------------------------------------ */
/* reverb                                                              */
/* ------------------------------------------------------------------ */

function reverb(input, wetL, wetR) {
  const combs = [
    { d: 1487, g: 0.78 },
    { d: 1663, g: 0.76 },
    { d: 1811, g: 0.74 },
    { d: 1933, g: 0.72 }
  ];
  const outL = new Float32Array(N);
  const outR = new Float32Array(N);

  for (let c = 0; c < combs.length; c += 1) {
    const d = combs[c].d;
    const g = combs[c].g;
    const buf = new Float32Array(d);
    let idx = 0;
    let damp = 0;
    for (let i = 0; i < N; i += 1) {
      const y = buf[idx];
      damp = y * 0.72 + damp * 0.28;
      buf[idx] = input[i] * 0.22 + damp * g;
      idx += 1;
      if (idx >= d) idx = 0;
      outL[i] += y * (c % 2 ? 0.9 : 1);
      outR[i] += y * (c % 2 ? 1 : 0.9);
    }
  }

  /* two allpass stages to blur the comb pattern */
  for (const a of [{ d: 241, g: 0.5 }, { d: 97, g: 0.5 }]) {
    const d = a.d;
    const g = a.g;
    const bl = new Float32Array(d);
    const br = new Float32Array(d);
    let il = 0;
    let ir = 0;
    for (let i = 0; i < N; i += 1) {
      const yl = bl[il];
      const yr = br[ir];
      bl[il] = outL[i] + yl * g;
      br[ir] = outR[i] + yr * g;
      il += 1;
      ir += 1;
      if (il >= d) il = 0;
      if (ir >= d) ir = 0;
      outL[i] = yl - outL[i] * g;
      outR[i] = yr - outR[i] * g;
    }
  }

  for (let i = 0; i < N; i += 1) {
    L[i] += outL[i] * wetL;
    R[i] += outR[i] * wetR;
  }
}

/* ------------------------------------------------------------------ */
/* arrangement                                                         */
/* ------------------------------------------------------------------ */

/* intro: 0-3 */
for (let b = 0; b < 4; b += 1) {
  const chord = PROG[b % 4];
  pianoBar(b, chord, "intro");
  bassBar(b, chord, "intro");
  if (b < 2) {
    for (let i = 0; i < 4; i += 1) {
      cleanArp(barT(b) + i * BEAT, BEAT * 0.9, CHORDS[chord].piano[i % 4] + 12, 0.13, i % 2 ? 0.16 : -0.16);
    }
  } else {
    strumBar(b, chord, false, 0.15, true);
  }
  barDrums(b, b < 2 ? "intro" : "intro", false);
}

/* the piano states the theme before the band comes in */
const introTheme = [
  [[0, 1.8, 76], [2, 1, 71], [3, 0.9, 68]],
  [[0, 1.8, 75], [2, 1, 71], [3, 0.9, 66]],
  [[0, 1.8, 73], [2, 1, 68], [3, 0.9, 64]],
  [[0, 2.8, 69], [3, 1, 73]]
];
for (let b = 0; b < 4; b += 1) {
  const t0 = barT(b);
  for (const [beat, len, note] of introTheme[b]) {
    pianoNote(t0 + beat * BEAT, len * BEAT, note, 0.2, 0.04);
  }
}

/* verse 1: 4-11 */
for (let b = 4; b < 12; b += 1) {
  const chord = PROG[(b - 4) % 4];
  bassBar(b, chord, "verse");
  strumBar(b, chord, true, 0.2, false);
  pianoBar(b, chord, "verse");
  barDrums(b, "verse", b === 11);
  if (b === 4) crash(barT(b), 0.1);
}

/* verse lead touches */
leadBar(6, [[0, 1.4, 61], [2.5, 1.0, 68]], 0.1);
leadBar(10, [[0, 1.2, 61], [2, 0.9, 68]], 0.1);

/* pre-chorus: 12-15 */
for (let b = 12; b < 16; b += 1) {
  const chord = b < 14 ? "Cm" : b === 14 ? "A" : "B";
  bassBar(b, chord, "chorus");
  if (b < 14) {
    strumBar(b, chord, true, 0.24, false);
    pianoBar(b, chord, "verse");
  } else {
    strumBar(b, chord, false, 0.22, true);
    pianoBar(b, chord, "chorus");
  }
  barDrums(b, "verse", b === 15);
  if (b === 14) crash(barT(b), 0.14);
}

/* chorus 1: 16-23 */
/* melody written against each chord, not transposed from E */
const chorusHookA = [
  [[0, 1.5, 76], [1.5, 0.5, 71], [2, 1, 68], [3, 0.8, 71]],
  [[0, 1.5, 75], [1.5, 0.5, 71], [2, 1, 66], [3, 0.9, 71]],
  [[0, 1, 73], [1, 1, 76], [2, 0.5, 73], [2.5, 0.5, 71], [3, 1, 68]],
  [[0, 2, 69], [2, 0.5, 73], [2.5, 0.5, 76], [3, 1, 73]]
];
const chorusHookB = [
  [[0, 1.5, 76], [1.5, 0.5, 71], [2, 1, 68], [3, 0.75, 73]],
  [[0, 1.5, 75], [1.5, 0.5, 71], [2, 1, 66], [3, 0.9, 71]],
  [[0, 1, 73], [1, 1, 76], [2, 0.5, 68], [2.5, 0.5, 71], [3, 1, 73]],
  [[0, 1.8, 69], [2, 1, 73], [3, 1, 76]]
];

for (let b = 16; b < 24; b += 1) {
  const chord = PROG[(b - 16) % 4];
  bassBar(b, chord, "chorus");
  strumBar(b, chord, false, 0.24, true);
  pianoBar(b, chord, "chorus");
  barDrums(b, "chorus", b === 23);
  const hook = (b - 16) % 8 < 4 ? chorusHookA[(b - 16) % 4] : chorusHookB[(b - 16) % 4];
  leadBar(b, hook, 0.16);
}

/* verse 2: 24-31 */
for (let b = 24; b < 32; b += 1) {
  const chord = PROG[(b - 24) % 4];
  bassBar(b, chord, "verse");
  strumBar(b, chord, true, 0.21, false);
  pianoBar(b, chord, "verse");
  barDrums(b, "verse", b === 31);
  if (b === 24) crash(barT(b), 0.09);
}
leadBar(26, [[0, 1.2, 61], [2, 1, 64]], 0.1);
leadBar(30, [[0, 1.5, 68], [2, 0.8, 64]], 0.1);

/* chorus 2: 32-39 */
for (let b = 32; b < 40; b += 1) {
  const chord = PROG[(b - 32) % 4];
  bassBar(b, chord, "chorus");
  strumBar(b, chord, false, 0.25, true);
  pianoBar(b, chord, "chorus");
  barDrums(b, "chorus", b === 39);
  const hook = (b - 32) % 4;
  leadBar(b, hook < 2 ? chorusHookB[hook] : chorusHookA[hook], 0.16);
}

/* bridge: 40-43 */
const bridgeProg = ["Cm", "A", "E", "B"];
for (let b = 40; b < 44; b += 1) {
  const chord = bridgeProg[b - 40];
  pianoBar(b, chord, "bridge");
  bassBar(b, chord, "intro");
  barDrums(b, "bridge", false);
  guitarChord(barT(b), BAR * 0.95, CHORDS[chord].gtr + 12, 0.12, false, false);
  for (let i = 0; i < 4; i += 1) {
    cleanArp(barT(b) + i * BEAT, BEAT * 1.1, CHORDS[chord].piano[i % 4] + 12, 0.1, i % 2 ? 0.14 : -0.14);
  }
}
leadBar(41, [[0, 1.5, 69], [2, 1, 73], [3, 0.8, 76]], 0.13);
leadBar(42, [[0, 2, 76], [2.5, 1.2, 71]], 0.13);
leadBar(43, [[0, 1, 75], [1, 1, 71], [2, 1, 66], [3, 1, 71]], 0.13);
barDrums(43, "bridge", true);

/* final chorus: 44-51 */
for (let b = 44; b < 52; b += 1) {
  const chord = PROG[(b - 44) % 4];
  bassBar(b, chord, "chorus");
  strumBar(b, chord, false, 0.26, true);
  pianoBar(b, chord, "chorus");
  barDrums(b, "chorus", b === 51);
  const hook = (b - 44) % 4;
  const hookNotes = hook < 2 ? chorusHookA[hook] : chorusHookB[hook];
  leadBar(b, hookNotes, 0.17);
  for (const [beat, len, off] of hookNotes) {
    pianoNote(barT(b) + beat * BEAT, len * BEAT * 1.2, off - 12, 0.075, 0.06);
  }
  if (b >= 48) {
    const c = CHORDS[chord];
    leadNote(barT(b) + BEAT * 2.5, BEAT * 0.9, c.lead + (hook % 2 ? 7 : 12), 0.09, false);
  }
}

/* outro: 52-55 */
for (let b = 52; b < 55; b += 1) {
  const chord = b === 54 ? "A" : "E";
  pianoBar(b, chord, "outro");
  bassBar(b, chord, "intro");
  barDrums(b, "bridge", false);
  guitarChord(barT(b), BAR * 0.95, CHORDS[chord].gtr, 0.15, false, false);
}
pianoBar(55, "E", "outro");
bassNote(barT(55), BAR * 1.5, CHORDS.E.bass, 0.34);
guitarChord(barT(55), BAR * 1.6, CHORDS.E.gtr, 0.2, false, false);
crash(barT(55), 0.3);
kick(barT(55), 0.7);
snare(barT(55), 0.45);
for (const n of [52, 56, 59, 64, 68, 71, 76]) {
  pianoNote(barT(55) + 0.02 * (n % 5), BAR * 2.2, n, 0.16, (n - 58) / 60);
}

/* ------------------------------------------------------------------ */
/* mix                                                                 */
/* ------------------------------------------------------------------ */

reverb(SEND, 0.34, 0.36);

/* gentle top and bottom trim */
biquad(L, "hp", 30, 0.7);
biquad(R, "hp", 30, 0.7);
biquad(L, "lp", 15500, 0.7);
biquad(R, "lp", 15500, 0.7);

/* fade in and a long natural tail */
const fadeIn = 0.04;
const fadeOut = 2.0;
let peak = 0;
for (let i = 0; i < N; i += 1) {
  const t = i / SR;
  let g = 1;
  if (t < fadeIn) g = t / fadeIn;
  const from = TOTAL - fadeOut;
  if (t > from) g *= Math.max(0, 1 - (t - from) / fadeOut);
  L[i] *= g;
  R[i] *= g;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}

const drive = 1.15;
const norm = 0.92 / (peak || 1);
let sumSq = 0;
for (let i = 0; i < N; i += 1) {
  L[i] = Math.tanh(L[i] * norm * drive) / Math.tanh(drive);
  R[i] = Math.tanh(R[i] * norm * drive) / Math.tanh(drive);
  sumSq += (L[i] * L[i] + R[i] * R[i]) / 2;
}
const rms = Math.sqrt(sumSq / N);
console.log("seconds:", TOTAL.toFixed(2), "peak:", peak.toFixed(3), "rms:", rms.toFixed(4));

/* ------------------------------------------------------------------ */
/* wav                                                                 */
/* ------------------------------------------------------------------ */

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
