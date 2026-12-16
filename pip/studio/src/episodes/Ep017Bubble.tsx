// pip-017 · Bubble Ride · 20 с (600 кадрів)
// Піп хоче велику бульбашку, але дме надто сильно — всі лопаються. Хмарка дмухає лагідно:
// гігантська бульбашка огортає Піпа й піднімає в небо. Бульбашка лопається — Хмарка ловить друга.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Sun, wobble} from '../lib/kit';

export const EP017 = {id: 'Pip017', key: 'pip-017', duration: 600};
export const COVER017 = {frame: 470, title: 'BUBBLE RIDE!', sub: 'Pip & Cloud'};

const theme = paper();
const PX = 360;
const POP = 556;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Bubble time!'},
  {from: 60, to: 240, text: 'Pop! Pop! Pop!'},
  {from: 240, to: 420, text: 'Blow gently…'},
  {from: 420, to: 600, text: 'Bubble ride!'},
];
// маленькі бульбашки на початку: [старт, швидкість x, швидкість y, радіус, життя]
const SMALL: Array<[number, number, number, number, number]> = [
  [8, 3.2, -4.2, 40, 46], [18, 4.5, -3.2, 30, 40], [30, 2.4, -5, 46, 34], [42, 5, -2.6, 34, 30],
];
// спроби великої бульбашки: [старт, лопнула]
const TRIES: Array<[number, number]> = [[66, 108], [118, 156], [166, 204]];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.4], [8, 'puff.wav', 0.4], [30, 'twinkle.wav', 0.3],
  ...SMALL.map(([s, , , , l]): Sfx => [s + l, 'pop.wav', 0.35]),
  ...TRIES.flatMap(([a, b]): Sfx[] => [[a, 'puff.wav', 0.6], [b, 'pop.wav', 0.9]]),
  [206, 'splash.wav', 0.4], [214, 'sad.wav', 0.5],
  [244, 'whoosh.wav', 0.5], [300, 'puff.wav', 0.5], [312, 'grow.wav', 0.7], [350, 'grow.wav', 0.5], [392, 'twinkle.wav', 0.6],
  [420, 'chime.wav', 0.5], [450, 'whoosh.wav', 0.4], [500, 'twinkle.wav', 0.5],
  [POP, 'pop.wav', 1], [POP + 2, 'twinkle.wav', 0.5], [POP + 14, 'boing.wav', 0.6], [576, 'chime.wav', 0.5],
];

// центр великої бульбашки після того, як вона огорнула Піпа
const rideC = (f: number): [number, number] => {
  const start: [number, number] = [PX, GROUND - R];
  if (f < 380) return start;
  if (f < 420) return [PX, start[1] - lerp(f, [380, 420], [0, 160], Easing.inOut(Easing.cubic))];
  const k = lerp(f, [420, POP], [0, 1], Easing.inOut(Easing.sin));
  const x = PX + 220 * k + Math.sin(k * Math.PI * 2) * 70;
  const y = start[1] - 160 - Math.sin(k * Math.PI) * 300 - k * 200;
  return [x, y + Math.sin(f / 9) * 8];
};
const cloudPos = (f: number): [number, number, number] | null => {
  if (f < 240) return null;
  const k = springAt(f, 240, {damping: 14});
  const near: [number, number] = [720, 1030];
  if (f < 420) return [-300 + (near[0] + 300) * k, near[1] + Math.sin(f / 14) * 6, 0.9];
  const c = rideC(f);
  if (f < 520) return [c[0] + 280, c[1] + 140 + Math.sin(f / 12) * 10, 0.9];
  // підпливає під бульбашку й ловить Піпа
  const kk = lerp(f, [520, POP], [0, 1], Easing.inOut(Easing.cubic));
  const end = rideC(POP);
  const catchAt: [number, number] = [end[0], end[1] + R + 200];
  const from: [number, number] = [rideC(520)[0] + 280, rideC(520)[1] + 140];
  return [from[0] + (catchAt[0] - from[0]) * kk, from[1] + (catchAt[1] - from[1]) * kk + Math.sin(f / 12) * 4, 0.9];
};

const pipPose = (f: number): PipPose => {
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, -14];
  let arms: {armL: [number, number]; armR: [number, number]} = {armL: ARMS.down.armL, armR: [R + 40, -R * 1.6]};
  let x = PX;
  let base = GROUND;
  let lean = 0;
  if (f >= 60 && f < 205) {
    const t = TRIES.find(([a, b]) => f >= a && f < b);
    mood = t ? 'determined' : 'surprised';
  } else if (f >= 205 && f < 240) {
    mood = 'sad';
    arms = ARMS.front;
    look = [8, -6];
  } else if (f >= 240 && f < 380) {
    mood = f < 300 ? 'surprised' : 'wow';
    arms = {armL: ARMS.down.armL, armR: [R + 70, -R * 2]};
  } else if (f >= 380 && f < POP) {
    mood = f < 420 ? 'wow' : 'joy';
    arms = f < 420 ? ARMS.front : ARMS.up;
    const c = rideC(f);
    x = c[0];
    base = c[1] + R;
    lean = Math.sin(f / 10) * 8;
  } else if (f >= POP) {
    const cp = cloudPos(f)!;
    const fall = lerp(f, [POP, POP + 12], [0, 1], Easing.in(Easing.quad));
    const c = rideC(POP);
    x = c[0];
    base = c[1] + R + (cp[1] - 95 - (c[1] + R)) * fall;
    mood = f < POP + 12 ? 'surprised' : 'joy';
    arms = f < POP + 12 ? ARMS.up : ARMS.waveR(f);
  }
  const sq = squash(f, POP + 13, 0.25);
  return {x, base, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [46, 230, 520].some((b) => f >= b && f < b + 4), ...arms};
};

const Bubble: React.FC<{x: number; y: number; r: number; f: number; o?: number}> = ({x, y, r, f, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="url(#bubG)" />
    <circle cx={x} cy={y} r={r} fill="none" stroke="url(#bubRim)" strokeWidth={Math.max(6, r * 0.06)} transform={`rotate(${f * 2} ${x} ${y})`} />
    <path d={`M${x - r * 0.55},${y - r * 0.35} A${r * 0.65},${r * 0.65} 0 0 1 ${x - r * 0.15},${y - r * 0.7}`} stroke="#ffffff" strokeWidth={Math.max(3, r * 0.07)} strokeLinecap="round" fill="none" opacity={0.85} />
    <circle cx={x + r * 0.45} cy={y - r * 0.45} r={Math.max(2, r * 0.06)} fill="#ffffff" opacity={0.9} />
  </g>
);

const Wand: React.FC<{hx: number; hy: number; rot?: number}> = ({hx, hy, rot = 0}) => (
  <g transform={`translate(${hx} ${hy}) rotate(${rot})`} filter="url(#paper)">
    <rect x={-6} y={-70} width={12} height={90} rx={6} fill="#6aa7c9" />
    <circle cx={0} cy={-110} r={42} fill="none" stroke="#6aa7c9" strokeWidth={10} />
  </g>
);

const Droplets: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  if (f < at || f > at + 20) return null;
  const t = f - at;
  return (
    <g opacity={lerp(t, [10, 20], [1, 0])}>
      {Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * t * 6} cy={y + Math.sin(a) * t * 6 + t * t * 0.3} r={6} fill="#bfe3f2" />;
      })}
    </g>
  );
};

export const Ep017Bubble: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const armR = pose.armR ?? ARMS.down.armR;
  const hand = {x: pose.x + armR[0], y: pose.base + armR[1]};
  const ring = {x: hand.x, y: hand.y - 110};
  const cloud = cloudPos(f);
  const holdingWand = f < 380;
  // спроби: бульбашка росте з кільця, хитається й лопається
  const tryNow = TRIES.find(([a, b]) => f >= a && f < b);
  const tryR = tryNow ? lerp(f, [tryNow[0], tryNow[1]], [20, tryNow === TRIES[2] ? 120 : 95], Easing.out(Easing.quad)) : 0;
  const tryC = tryNow ? {x: ring.x + (tryNow === TRIES[2] ? -lerp(f, [tryNow[0], tryNow[1]], [0, 150]) : tryR * 0.7), y: ring.y - tryR * 0.6} : null;
  // гігантська бульбашка
  const giantR = f >= 312 ? lerp(f, [312, 380], [40, 175], Easing.out(Easing.cubic)) : 0;
  const giantC: [number, number] = f < 380 ? [ring.x + (PX - ring.x) * lerp(f, [312, 380], [0, 1]), ring.y + (GROUND - R - ring.y) * lerp(f, [312, 380], [0, 1])] : rideC(f);
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1450]}>
        <defs>
          <radialGradient id="bubG" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
            <stop offset="0.7" stopColor="#dff3fb" stopOpacity={0.28} />
            <stop offset="1" stopColor="#9fd8ef" stopOpacity={0.7} />
          </radialGradient>
          <linearGradient id="bubRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4a6bb" />
            <stop offset="0.35" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#9fd8ef" />
            <stop offset="1" stopColor="#c7b3f2" />
          </linearGradient>
        </defs>
        <Sun theme={theme} x={880} y={760} f={f} scale={0.7} />
        <Hills theme={theme} />
        <Ground theme={theme} />
        {SMALL.map(([s, vx, vy, r, l], i) => {
          if (f < s || f > s + l + 10) return null;
          const t = f - s;
          const bx = ring.x + vx * t + Math.sin(t / 6 + i) * 14;
          const by = ring.y + vy * t;
          return f < s + l ? <Bubble key={i} x={bx} y={by} r={r} f={f} /> : <Burst key={i} f={f} at={s + l} x={bx} y={by} color="#bfe3f2" n={6} dist={60} />;
        })}
        {f < 380 && <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />}
        <Pip theme={theme} pose={pose} />
        {holdingWand && <Wand hx={hand.x} hy={hand.y} />}
        {tryC && <Bubble x={tryC.x} y={tryC.y} r={tryR} f={f} />}
        {TRIES.map(([, b], i) => (
          <Droplets key={i} f={f} at={b} x={i === 2 ? pose.x + 10 : ring.x + 80} y={i === 2 ? pose.base - R - 30 : ring.y - 60} />
        ))}
        {giantR > 0 && f < POP && <Bubble x={giantC[0]} y={giantC[1]} r={giantR} f={f} />}
        {f >= POP && <Burst f={f} at={POP} x={rideC(POP)[0]} y={rideC(POP)[1]} color="#9fd8ef" n={12} dist={260} />}
        {f >= POP && <Droplets f={f} at={POP} x={rideC(POP)[0]} y={rideC(POP)[1]} />}
        {f >= 380 && <Wand hx={PX + 150} hy={GROUND - 8} rot={-84} />}
        {cloud && <Cloud theme={theme} x={cloud[0]} y={cloud[1]} scale={cloud[2]} face={f >= 296 && f < 380 ? 'puff' : f >= POP + 14 ? 'wink' : 'happy'} puff={f >= 300 && f < 370 ? 0.35 : 0} />}
        {f >= 300 && f < 372 && (
          <g stroke="#ffffff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8}>
            {[0, 1, 2].map((i) => {
              const p = ((f - 300 + i * 8) % 24) / 24;
              const sx = cloud![0] - 150 - p * 120;
              const sy = cloud![1] - 40 + i * 30 - p * 50;
              return <path key={i} d={`M${sx},${sy} q-30,-14 -60,0`} opacity={Math.sin(p * Math.PI)} />;
            })}
          </g>
        )}
        <FloatHearts f={f} at={POP + 18} x={rideC(POP)[0]} y={rideC(POP)[1] - 80} color={theme.heart} spread={140} />
        {f >= 430 &&
          Array.from({length: 6}, (_, i) => {
            const t = (f - 430 + i * 22) % 130;
            return <Bubble key={`t${i}`} x={rideC(f)[0] - 200 + random(`bx${i}`) * 400 + Math.sin(t / 8) * 20} y={rideC(f)[1] + 260 - t * 4} r={14 + random(`br${i}`) * 16} f={f} o={lerp(t, [100, 130], [1, 0])} />;
          })}
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP017.duration} />
      <Sound sfx={sfx} total={EP017.duration} />
    </Frame>
  );
};
