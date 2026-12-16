// pip-013 · Too Cloudy for Fireworks · 20 с (600 кадрів) — вихід 31.12
// Піп чекає новорічного салюту, але сонна Хмарка закриває небо. Піп показує на годинник —
// Хмарка прокидається, відпливає вниз до Піпа, і небо вибухає салютом. Обійми.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP013 = {id: 'Pip013', key: 'pip-013', duration: 600};
export const COVER013 = {frame: 470, title: 'HAPPY NEW YEAR!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#16204a', '#3a4c86'], hill: '#2c3b6a', ground: '#dfe6f2', groundDark: '#b9c6dc'});
const CLOCK = {x: 175, y: 1150, r: 78};
const MIDNIGHT = 330;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Fireworks tonight!'},
  {from: 60, to: 240, text: "I can't see!"},
  {from: 240, to: 420, text: 'Look at the clock!'},
  {from: 420, to: 600, text: 'Happy New Year!'},
];

// салют: [кадр вибуху, x, y, колір, розмір]
type Fw = [number, number, number, string, number];
const HIDDEN: Fw[] = [
  [118, 600, 920, '#f6c85f', 1.45],
  [158, 520, 880, '#e56b8a', 1.4],
  [196, 690, 950, '#6ad1c9', 1.45],
];
const SHOW: Fw[] = [
  [412, 540, 930, '#f6c85f', 1.15],
  [436, 280, 830, '#e56b8a', 0.95],
  [458, 810, 860, '#6ad1c9', 1],
  [484, 450, 760, '#b48ef0', 0.9],
  [508, 720, 740, '#f6c85f', 1],
  [534, 250, 1000, '#7cbf5a', 0.85],
  [556, 870, 1020, '#e56b8a', 0.85],
  [572, 560, 820, '#ffffff', 1.1],
];

const sfx: Sfx[] = [
  [2, 'pop.wav', 0.5], [8, 'tick.wav', 0.5], [38, 'tick.wav', 0.5],
  [60, 'whoosh.wav', 0.5], [70, 'puff.wav', 0.4],
  ...HIDDEN.flatMap(([at]): Sfx[] => [[at - 16, 'whoosh.wav', 0.25], [at, 'pop.wav', 0.25]]),
  [120, 'boing.wav', 0.5], [165, 'boing.wav', 0.5], [212, 'sad.wav', 0.5],
  [244, 'step.wav', 0.5], [262, 'step.wav', 0.5], [280, 'step.wav', 0.5],
  [270, 'tick.wav', 0.7], [300, 'tick.wav', 0.7], [MIDNIGHT, 'chime.wav', 0.9], [336, 'pop.wav', 0.6], [350, 'whoosh.wav', 0.6],
  ...SHOW.flatMap(([at], i): Sfx[] => [[at - 16, 'whoosh.wav', 0.45], [at, 'pop.wav', 0.85], [at + 4, 'twinkle.wav', i % 2 ? 0.5 : 0.35]]),
  [470, 'chime.wav', 0.5],
];

const pipX = (f: number) => (f < 240 ? 560 : 560 - lerp(f, [240, 290], [0, 230]));

const pipPose = (f: number): PipPose => {
  const air = hop(f, 120, 140, 150) + hop(f, 165, 185, 170) + hop(f, 336, 350, 70) + hop(f, 414, 430, 60) + hop(f, 460, 474, 40);
  const sq = squash(f, 119, 0.18) + squash(f, 141, 0.2) + squash(f, 164, 0.18) + squash(f, 186, 0.22) + squash(f, 351, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [0, -16];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  if (f < 60) arms = f > 20 ? ARMS.waveR(f) : ARMS.down;
  else if (f < 200) {
    mood = air > 10 ? 'determined' : 'surprised';
    arms = air > 10 ? ARMS.up : ARMS.front;
  } else if (f < 240) {
    mood = 'sad';
    arms = ARMS.front;
    look = [-4, -10];
  } else if (f < 290) {
    mood = 'determined';
    look = [-14, -6];
    lean = Math.sin(f / 3) * 4;
  } else if (f < MIDNIGHT) {
    mood = 'determined';
    look = [-14, -14];
    arms = {armL: [-R - 50, -R * 2.55], armR: ARMS.down.armR}; // показує на годинник
  } else if (f < 400) {
    mood = 'wow';
    look = [12, -14];
    arms = f < 360 ? ARMS.up : ARMS.down;
  } else {
    mood = 'joy';
    look = [8, -16];
    arms = f >= 462 && f < 520 ? {armL: ARMS.down.armL, armR: [R + 70, -R * 0.9]} : ARMS.up;
  }
  return {x: pipX(f), base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [44, 228, 520].some((b) => f >= b && f < b + 4), ...arms};
};

// Хмарка: спить у небі → прокидається → спускається до Піпа → обіймає
const cloudState = (f: number) => {
  const sky = {x: 600, y: 930, s: 1.3};
  const low = {x: 600, y: GROUND - 150, s: 0.75};
  const hug = {x: 550, y: GROUND - 150, s: 0.75};
  if (f < 60) return null;
  if (f < 110) {
    const k = springAt(f, 60, {damping: 16});
    return {x: 1350 + (sky.x - 1350) * k, y: sky.y, s: sky.s, face: 'smile' as const};
  }
  if (f < 250) return {x: sky.x + Math.sin(f / 20) * 8, y: sky.y + Math.sin(f / 13) * 6, s: sky.s, face: 'sleepy' as const};
  if (f < MIDNIGHT + 10) return {x: sky.x, y: sky.y, s: sky.s, face: f < 290 ? ('worried' as const) : ('smile' as const)};
  if (f < 400) {
    const k = lerp(f, [MIDNIGHT + 10, 395], [0, 1], Easing.inOut(Easing.cubic));
    return {x: sky.x + (low.x - sky.x) * k, y: sky.y + (low.y - sky.y) * k, s: sky.s + (low.s - sky.s) * k, face: 'happy' as const};
  }
  const k = lerp(f, [458, 476], [0, 1], Easing.out(Easing.back(1.6)));
  return {x: low.x + (hug.x - low.x) * k, y: low.y + Math.sin(f / 12) * 5, s: low.s, face: f >= 470 ? ('wink' as const) : ('happy' as const)};
};

const Firework: React.FC<{f: number; fw: Fw}> = ({f, fw: [at, x, y, c, size]}) => {
  if (f < at - 18 || f > at + 44) return null;
  if (f < at) {
    const k = lerp(f, [at - 18, at], [0, 1], Easing.out(Easing.quad));
    const ry = GROUND - 60 + (y - GROUND + 60) * k;
    return (
      <g>
        <path d={`M${x},${ry} L${x + Math.sin(f) * 4},${ry + 90}`} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        <circle cx={x} cy={ry} r={9} fill="#fff6d0" />
      </g>
    );
  }
  const t = f - at;
  const rad = lerp(t, [0, 22], [10, 190 * size], Easing.out(Easing.cubic));
  const o = lerp(t, [24, 44], [1, 0]);
  const drop = lerp(t, [10, 44], [0, 40]);
  const n = 14;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={rad * 1.35} fill={c} opacity={0.16 * lerp(t, [0, 6], [0, 1])} />
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`fa${at}`) * 0.4;
        const r1 = rad * 0.45;
        const ex = x + Math.cos(a) * rad;
        const ey = y + Math.sin(a) * rad + drop;
        return (
          <g key={i}>
            <path d={`M${x + Math.cos(a) * r1},${y + Math.sin(a) * r1 + drop * 0.5} L${ex},${ey}`} stroke={c} strokeWidth={7} strokeLinecap="round" />
            <circle cx={ex} cy={ey} r={9} fill={i % 3 === 0 ? '#ffffff' : c} />
          </g>
        );
      })}
    </g>
  );
};

const Clock: React.FC<{f: number}> = ({f}) => {
  // хвилинна стрілка стрибає щосекунди (кожні 30 кадрів) до 12 на MIDNIGHT
  const steps = Math.min(Math.floor(f / 30), 11);
  const minAng = f >= MIDNIGHT ? 0 : -66 + steps * 6;
  const glow = f >= MIDNIGHT ? lerp(f, [MIDNIGHT, MIDNIGHT + 8], [0, 1]) - lerp(f, [MIDNIGHT + 8, MIDNIGHT + 40], [0, 0.65]) : 0;
  const bounce = 1 + springAt(f, MIDNIGHT, {damping: 8}, 30) * 0.08 * (f < MIDNIGHT + 30 ? 1 : 0);
  return (
    <g>
      <g filter="url(#paper)">
        <rect x={CLOCK.x - 10} y={CLOCK.y} width={20} height={GROUND - CLOCK.y + 10} fill="#5a4636" />
        <rect x={CLOCK.x - 36} y={GROUND - 20} width={72} height={28} rx={8} fill="#5a4636" />
      </g>
      {glow > 0 && <circle cx={CLOCK.x} cy={CLOCK.y} r={150} fill="#fff3b0" opacity={glow * 0.5} />}
      <g transform={`translate(${CLOCK.x} ${CLOCK.y}) scale(${bounce})`}>
        <g filter="url(#paper)">
          <circle r={CLOCK.r + 14} fill="#c9a27a" />
          <circle r={CLOCK.r} fill="#fbf7ef" />
        </g>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d={`M0,${-CLOCK.r + 8} L0,${-CLOCK.r + (i % 3 === 0 ? 24 : 16)}`} stroke="#3a2e2a" strokeWidth={i === 0 ? 8 : 5} strokeLinecap="round" />
        ))}
        <path transform="rotate(-2)" d="M0,8 L0,-42" stroke="#3a2e2a" strokeWidth={10} strokeLinecap="round" />
        <path transform={`rotate(${minAng})`} d="M0,10 L0,-62" stroke="#d1495b" strokeWidth={7} strokeLinecap="round" />
        <circle r={8} fill="#3a2e2a" />
      </g>
    </g>
  );
};

const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <g stroke="#fbf7ef" strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const p = ((f + i * 18) % 54) / 54;
      const s = 0.6 + p * 0.7;
      return <path key={i} transform={`translate(${x + p * 70 + i * 10} ${y - p * 110}) scale(${s})`} d="M0,0 L26,0 L0,26 L26,26" opacity={Math.sin(p * Math.PI)} />;
    })}
  </g>
);

export const Ep013Fireworks: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const cloud = cloudState(f);
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.05]);
  return (
    <Frame bg={theme.sky[0]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1450]}>
        {Array.from({length: 22}, (_, i) => (
          <circle key={i} cx={60 + random(`sx${i}`) * 960} cy={420 + random(`sy${i}`) * 620} r={3 + random(`sr${i}`) * 3} fill="#fbf2c4" opacity={0.45 + 0.45 * Math.sin(f / 7 + i * 1.3)} />
        ))}
        {HIDDEN.map((fw, i) => <Firework key={`h${i}`} f={f} fw={fw} />)}
        {SHOW.map((fw, i) => <Firework key={`s${i}`} f={f} fw={fw} />)}
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        {/* вогники-гірлянда вздовж низу */}
        {Array.from({length: 9}, (_, i) => {
          const x = 60 + i * 120;
          const y = GROUND + 120 + Math.sin(i * 1.4) * 14;
          const on = f >= 412 || (i + Math.floor(f / 10)) % 3 === 0;
          return <circle key={i} cx={x} cy={y} r={on ? 13 : 9} fill={['#f6c85f', '#e56b8a', '#6ad1c9'][i % 3]} opacity={on ? 1 : 0.45} />;
        })}
        <Clock f={f} />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.15} />
        <Pip theme={theme} pose={pose} />
        {cloud && <Cloud theme={theme} x={cloud.x} y={cloud.y} scale={cloud.s} face={cloud.face} />}
        {cloud && f >= 110 && f < 250 && <Zzz f={f} x={cloud.x + 150} y={cloud.y - 120} />}
        <FloatHearts f={f} at={478} x={(pose.x + 550) / 2 + 20} y={GROUND - 330} color={theme.heart} spread={130} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP013.duration} />
      <Sound sfx={sfx} total={EP013.duration} musicVol={0.26} boost={[412, 590]} />
    </Frame>
  );
};
