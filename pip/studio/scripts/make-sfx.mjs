// Процедурні звуки та музика: усе синтезується кодом, без зовнішніх семплів.
// Запуск: npm run sfx  → public/sfx/*.wav (44.1 кГц, моно, 16 біт)
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = path.resolve('public/sfx');
fs.mkdirSync(OUT, {recursive: true});

// детермінований шум, щоб звук щоразу був однаковим
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

const make = (sec, fn) => {
  const n = Math.floor(sec * SR);
  const buf = new Float32Array(n);
  fn(buf, n);
  return buf;
};

const writeWav = (name, data, gain = 1) => {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const norm = peak > 0 ? (0.89 / peak) * gain : 1;
  const b = Buffer.alloc(44 + data.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + data.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * norm)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(OUT, name), b);
  console.log('✓', name, (data.length / SR).toFixed(2) + 's');
};

const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

// pop — короткий «чпок» для появи тексту
writeWav('pop.wav', make(0.12, (b, n) => {
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (500 + 1400 * (t / 0.12))) / SR;
    b[i] = Math.sin(ph) * env(t, 0.003, 0.03);
  }
}), 0.8);

// boing — пружинний стрибок
writeWav('boing.wav', make(0.5, (b, n) => {
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 150 + 420 * (1 - Math.exp(-t * 9)) + 40 * Math.sin(2 * Math.PI * 14 * t) * Math.exp(-t * 4);
    ph += (2 * Math.PI * f) / SR;
    b[i] = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * env(t, 0.005, 0.16);
  }
}));

// thud — м'яке приземлення
writeWav('thud.wav', make(0.25, (b, n) => {
  let ph = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (95 - 45 * (t / 0.25))) / SR;
    lp += 0.08 * (rnd() - lp);
    b[i] = (Math.sin(ph) * 0.9 + lp * 1.2) * env(t, 0.002, 0.06);
  }
}));

// sad — «ва-ва» вниз
writeWav('sad.wav', make(0.9, (b, n) => {
  let ph = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const note = t < 0.4 ? 330 : 262;
    const f = note * (1 - 0.06 * ((t % 0.45) / 0.45)) * (1 + 0.012 * Math.sin(2 * Math.PI * 6 * t));
    ph += f / SR;
    const saw = 2 * (ph % 1) - 1;
    lp += 0.06 * (saw - lp);
    const seg = t < 0.4 ? env(t, 0.03, 0.25) : env(t - 0.42, 0.03, 0.3);
    b[i] = lp * seg;
  }
}));

// whoosh — пролітає хмарка
writeWav('whoosh.wav', make(0.8, (b, n) => {
  let bp1 = 0;
  let bp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = t / 0.8;
    const fc = 300 + 2200 * Math.sin(Math.PI * p);
    const k = Math.min(0.9, (2 * Math.PI * fc) / SR);
    bp1 += k * (rnd() - bp1);
    bp2 += k * (bp1 - bp2);
    b[i] = (bp1 - bp2) * Math.sin(Math.PI * p) ** 1.5;
  }
}));

// rain — дощик: шум + краплі
writeWav('rain.wav', make(1.6, (b, n) => {
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    lp += 0.25 * (rnd() - lp);
    const fade = Math.min(1, t / 0.15) * Math.min(1, (1.6 - t) / 0.3);
    b[i] = lp * 0.35 * fade;
  }
  for (let d = 0; d < 38; d++) {
    const start = Math.floor(((d + 0.5 + rnd() * 0.4) / 38) * (n - SR * 0.05));
    const f = 1800 + rnd() * 900;
    for (let j = 0; j < SR * 0.04; j++) {
      const t = j / SR;
      b[start + j] += Math.sin(2 * Math.PI * f * (1 - t * 6) * t) * Math.exp(-t / 0.008) * 0.5;
    }
  }
}));

// grow — паросток росте
writeWav('grow.wav', make(1.1, (b, n) => {
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 180 * Math.pow(5, t / 1.1);
    ph += (2 * Math.PI * f) / SR;
    const trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 18 * t);
    b[i] = (Math.sin(ph) * 0.8 + 0.2 * Math.sin(3 * ph)) * trem * Math.min(1, t / 0.05) * Math.min(1, (1.1 - t) / 0.15);
  }
}));

// pluck (Karplus–Strong) — схопив яблуко
const pluckInto = (b, start, freq, amp, decay = 0.996) => {
  const len = Math.round(SR / freq);
  const ring = new Float32Array(len).map(() => rnd() * 0.5);
  let idx = 0;
  for (let i = start; i < b.length && i < start + SR * 1.6; i++) {
    const next = (idx + 1) % len;
    const v = ring[idx];
    ring[idx] = decay * 0.5 * (ring[idx] + ring[next]);
    idx = next;
    b[i] += v * amp;
  }
};
writeWav('pluck.wav', make(0.6, (b) => {
  pluckInto(b, 0, 523.25, 1, 0.994);
  pluckInto(b, Math.floor(SR * 0.06), 783.99, 0.8, 0.994);
}));

// chime — дзвіночки успіху (C6–E6–G6–C7)
writeWav('chime.wav', make(1.6, (b, n) => {
  const notes = [1046.5, 1318.5, 1568, 2093];
  notes.forEach((f, k) => {
    const st = Math.floor(k * 0.08 * SR);
    for (let i = st; i < n; i++) {
      const t = (i - st) / SR;
      const partials = Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6) + 0.2 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 10);
      b[i] += partials * env(t, 0.002, 0.45) * 0.5;
    }
  });
}));

// music — легкий фоновий луп 26 с, 120 BPM: C – G – Am – F, плюс бас (затухання робить композиція)
writeWav('music.wav', make(26.2, (b) => {
  const beat = 0.5;
  const chords = [
    [261.63, 329.63, 392.0],
    [196.0, 246.94, 293.66],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
  ];
  const bass = [130.81, 98.0, 110.0, 87.31];
  for (let bar = 0; bar < 13; bar++) {
    const ch = chords[bar % 4];
    for (let e = 0; e < 8; e++) {
      const t0 = (bar * 4 + e * 0.5) * beat;
      const note = ch[[0, 1, 2, 1, 0, 2, 1, 2][e]] * (e % 4 === 3 ? 2 : 1);
      pluckInto(b, Math.floor(t0 * SR), note, e % 2 === 0 ? 0.5 : 0.35, 0.995);
    }
    const bs = Math.floor(bar * 4 * beat * SR);
    for (let i = 0; i < 2 * SR && bs + i < b.length; i++) {
      const t = i / SR;
      b[bs + i] += Math.sin(2 * Math.PI * bass[bar % 4] * t) * env(t, 0.01, 0.6) * 0.35;
    }
  }
}), 0.7);

// ---------- додаткові ефекти для серій ----------
const tone = (b, st, f0, f1, dur, amp, dec = 0.08) => {
  let ph = 0;
  for (let i = 0; i < dur * SR && st + i < b.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (f0 + (f1 - f0) * (t / dur))) / SR;
    b[st + i] += Math.sin(ph) * env(t, 0.003, dec) * amp;
  }
};
// drip — крапля
writeWav('drip.wav', make(0.3, (b) => tone(b, 0, 900, 2200, 0.12, 1, 0.04)), 0.7);
// twinkle — сніжинки/чари
writeWav('twinkle.wav', make(1.4, (b) => {
  [2093, 2637, 3136, 2637, 3520, 4186].forEach((f, k) => tone(b, Math.floor(k * 0.11 * SR), f, f, 0.5, 0.5, 0.12));
}), 0.6);
// step — м'який крок
writeWav('step.wav', make(0.15, (b, n) => {
  let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; lp += 0.15 * (rnd() - lp); b[i] = (lp + Math.sin(2 * Math.PI * 120 * t) * 0.3) * env(t, 0.002, 0.03); }
}), 0.7);
// chirp — пташка
writeWav('chirp.wav', make(0.7, (b) => {
  [0, 0.16, 0.32].forEach((d, k) => tone(b, Math.floor(d * SR), 3200 + k * 300, 4400 + k * 200, 0.09, 0.8, 0.05));
}), 0.6);
// splash — плюх у воду
writeWav('splash.wav', make(0.9, (b, n) => {
  let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; lp += 0.35 * (rnd() - lp); b[i] = lp * env(t, 0.005, 0.18); }
  for (let k = 0; k < 10; k++) tone(b, Math.floor((0.05 + rnd() * 0.5 + 0.5) * 0.4 * SR), 700 + rnd() * 900, 1600 + rnd() * 900, 0.08, 0.35, 0.03);
}), 0.8);
// rustle — шурхіт паперу/листя
writeWav('rustle.wav', make(0.8, (b, n) => {
  let hp = 0, prev = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const x = rnd(); hp = 0.8 * (hp + x - prev); prev = x; const crackle = rnd() > 0.96 ? 1.5 : 1; b[i] = hp * 0.5 * crackle * Math.sin(Math.PI * t / 0.8); }
}), 0.6);
// tick — годинник/нетерпіння
writeWav('tick.wav', make(2.0, (b) => { for (let k = 0; k < 4; k++) tone(b, Math.floor(k * 0.5 * SR), k % 2 ? 1800 : 2200, k % 2 ? 1800 : 2200, 0.04, 1, 0.01); }), 0.6);
// heartbeat — серце (страх)
writeWav('heartbeat.wav', make(1.6, (b) => { [0, 0.22, 0.8, 1.02].forEach((d, k) => tone(b, Math.floor(d * SR), 70, 45, 0.15, k % 2 ? 0.7 : 1, 0.05)); }), 0.8);
// puff — Хмарка дмухає
writeWav('puff.wav', make(0.9, (b, n) => {
  let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; lp += 0.12 * (rnd() - lp); b[i] = lp * Math.min(1, t / 0.08) * Math.exp(-Math.max(0, t - 0.2) / 0.25); }
}), 0.9);
// pat — шльоп (сніг, тісто)
writeWav('pat.wav', make(0.12, (b, n) => {
  let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; lp += 0.4 * (rnd() - lp); b[i] = lp * env(t, 0.001, 0.02); }
}), 0.7);
// lullaby — тиха колискова (на ніч), 6 с
writeWav('lullaby.wav', make(6.5, (b) => {
  const mel = [659.25, 587.33, 523.25, 587.33, 659.25, 659.25, 659.25, 0, 587.33, 587.33, 587.33, 0];
  mel.forEach((f, k) => { if (f) pluckInto(b, Math.floor(k * 0.5 * SR), f, 0.6, 0.997); });
}), 0.7);
