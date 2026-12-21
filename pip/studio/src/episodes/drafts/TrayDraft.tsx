// ЧЕРНЕТКА · draft-2026-12-19-tilting-tray · Pip's Tray Tilts Every Time · 20 с (600 кадрів)
// 0–2 с: Піп ставить чашку на край таці — таця на одному виступі різко хилиться, чашка їде.
// 2–8 с: Піп підпихає під край серветку — таця вирівнюється, але серветка зминається, і таця знову хилиться.
// 8–14 с: Хмарка приносить другу чашку; обоє одночасно ставлять чашки на протилежні краї — таця рівна.
// 14–20 с: відпускають; дві паперові цівки пари піднімаються прямо. Гарячої рідини в кадрі немає.
// Звук: 0–2 с tok.wav (глухий «тук» таці), 14 с clink.wav ×2 синхронно — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_TRAY = {id: 'Draft1219Tray', key: 'draft-2026-12-19-tilting-tray', duration: 600};
export const COVER_TRAY = {frame: 26, title: 'WOBBLY TRAY!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Oops, it tilts!'},
  {from: 330, to: 420, text: 'Together… now!'},
];

const TABLE_Y = 1330;
const PIVOT: [number, number] = [580, 1274];
const HALF = 220;
const PIP_X = 175;
const LAND = 420;

const sfx: Sfx[] = [
  [6, 'pat.wav', 0.4],
  [14, 'tok.wav', 1.0], // акцент гачка: таця б'ється об стіл
  [18, 'slide.wav', 0.4],
  [40, 'sad.wav', 0.35],
  [70, 'rustle.wav', 0.45],
  [96, 'slide.wav', 0.4],
  [112, 'pop.wav', 0.5],
  [124, 'fold.wav', 0.45],
  [150, 'tok.wav', 0.75],
  [170, 'sad.wav', 0.4],
  [244, 'whoosh.wav', 0.4],
  [276, 'pat.wav', 0.35],
  [340, 'tick.wav', 0.35],
  [LAND, 'clink.wav', 0.8], // акцент розв'язки: дві чашки разом
  [LAND + 1, 'clink.wav', 0.6],
  [452, 'grow.wav', 0.35],
  [476, 'chime.wav', 0.55],
  [530, 'twinkle.wav', 0.4],
];

// висота серветки під лівим краєм
const napH = (f: number) => (f < 120 ? 40 : lerp(f, [120, 150], [40, 14], Easing.in(Easing.quad)));
const napX = (f: number) => lerp(f, [86, 108], [330, 376]);
const angle = (f: number) => {
  const tiltFor = (h: number) => -(Math.asin((TABLE_Y - h - 8 - PIVOT[1]) / HALF) * 180) / Math.PI;
  if (f < 6) return 0;
  if (f < 90) return tiltFor(0) * lerp(f, [6, 14], [0, 1], Easing.in(Easing.quad));
  if (f < 120) return tiltFor(0) + (tiltFor(40) - tiltFor(0)) * lerp(f, [90, 110], [0, 1]);
  if (f < LAND) return tiltFor(napH(f));
  const s = springAt(f, LAND, {damping: 7, mass: 0.6});
  return tiltFor(14) * (1 - s);
};
// точка в координатах таці → світ
const onTray = (f: number, u: number, v = 0): [number, number] => {
  const a = (angle(f) * Math.PI) / 180;
  return [PIVOT[0] + u * Math.cos(a) - v * Math.sin(a), PIVOT[1] + u * Math.sin(a) + v * Math.cos(a)];
};

const Cup: React.FC<{x: number; y: number; rot?: number; color: string; flip?: boolean}> = ({x, y, rot = 0, color, flip}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`} filter="url(#paper)">
    <path d="M30,-46 Q62,-44 58,-26 Q54,-10 26,-14" fill="none" stroke={color} strokeWidth={10} />
    <path d="M-36,-62 L36,-62 L28,0 L-28,0 Z" fill={color} />
    <rect x={-38} y={-66} width={76} height={10} rx={4} fill="#fbf7ef" />
  </g>
);

const nod = (f: number) => (f >= 330 && f < 404 ? Math.abs(Math.sin(((f - 330) / 26) * Math.PI)) * 16 : 0);

// чашка Піпа
const pipCup = (f: number) => {
  const u = f < 14 ? -220 : lerp(f, [14, 34], [-220, -238], Easing.out(Easing.quad));
  if (f < 6) return {x: 320, y: lerp(f, [0, 6], [1236, onTray(0, -220, -8)[1]]), rot: 0, onTray: false, u};
  if (f < 260) return {onTray: true, u, x: 0, y: 0, rot: 0};
  const from = onTray(260, u, -8);
  const k = lerp(f, [260, 290], [0, 1]);
  let x = from[0] + (362 - from[0]) * k;
  let y = from[1] + (1210 - from[1]) * k - nod(f);
  if (f >= 404 && f < LAND) {
    x = 362;
    y = lerp(f, [404, LAND], [1210, PIVOT[1] - 8], Easing.in(Easing.quad));
  }
  if (f >= LAND) return {onTray: true, u: -218, x: 0, y: 0, rot: 0};
  return {x, y, rot: lerp(f, [260, 290], [angle(260), 0]), onTray: false, u};
};

const cloudState = (f: number) => {
  const enter = springAt(f, 240, {damping: 14}, 34);
  let y = 1090 + Math.sin(f / 9) * 6 - nod(f);
  if (f >= 404) y = lerp(f, [404, LAND], [1090, 1170], Easing.in(Easing.quad)) - lerp(f, [440, 470], [0, 120]);
  const x = 1300 - enter * 502;
  let face: CloudFace = 'smile';
  if (f < 300) face = 'worried';
  else if (f >= LAND && f < 440) face = 'puff';
  else if (f >= 440) face = 'happy';
  return {x, y, face};
};

const Steam: React.FC<{x: number; y: number; t: number; phase: number}> = ({x, y, t, phase}) => {
  if (t <= 0) return null;
  const h = 200 * t;
  const d = Array.from({length: 13}, (_, i) => {
    const yy = -i * (h / 12);
    const xx = Math.sin(i * 0.9 + phase) * 12;
    return `${i ? 'L' : 'M'}${x + xx},${y + yy}`;
  }).join(' ');
  return <path d={d} fill="none" stroke="#fbf7ef" strokeWidth={14} strokeLinecap="round" opacity={0.9} filter="url(#paper)" />;
};

export const TrayDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const a = angle(f);
  const cup = pipCup(f);
  const c = cloudState(f);
  const base = GROUND;
  const sq = squash(f, 112, 0.1);
  const br = wobble(f);
  // руки Піпа
  const cupWorld: [number, number] = cup.onTray ? onTray(f, cup.u, -8) : [cup.x, cup.y];
  let armR: [number, number] = ARMS.down.armR;
  if (f < 30 || (f >= 256 && f < 440)) armR = [cupWorld[0] - 36 - PIP_X, cupWorld[1] - 30 - base];
  else if (f >= 60 && f < 116) armR = [napX(f) - 30 - PIP_X, TABLE_Y - 24 - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -8];
  if (f < 6) mood = 'happy';
  else if (f < 60) {
    mood = 'surprised';
    look = [16, -2];
  } else if (f < 110) mood = 'determined';
  else if (f < 124) mood = 'proud';
  else if (f < 160) {
    mood = 'surprised';
    look = [12, 6];
  } else if (f < 244) {
    mood = 'sad';
    look = [12, 4];
  } else if (f < 300) {
    mood = 'wow';
    look = [16, -12];
  } else if (f < LAND) mood = 'determined';
  else if (f < 450) {
    mood = 'wow';
    look = [16, -6];
  } else mood = 'joy';
  const pose: PipPose = {x: PIP_X, base: base - nod(f) * 0.6, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armR, blink: [52, 210, 560].some((b) => f >= b && f < b + 4)};
  const steamT = lerp(f, [450, 540], [0, 1], Easing.out(Easing.quad));
  const cupL = onTray(f, -218, -8);
  const cupR = onTray(f, 218, -8);
  const cloudCupX = c.x;
  const cloudCupY = c.y + 105;
  const left = onTray(f, -HALF, 8);
  const nh = napH(f);
  const nx = napX(f);
  const zoom = 1.1;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[560, 1300]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[60, 1000]} />
        {/* стіл і центральний виступ */}
        <g filter="url(#paper)">
          <rect x={300} y={TABLE_Y} width={570} height={24} rx={6} fill="#b5835a" />
          <rect x={330} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
          <rect x={816} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
          <path d={`M${PIVOT[0] - 26},${TABLE_Y} L${PIVOT[0]},${PIVOT[1] + 4} L${PIVOT[0] + 26},${TABLE_Y} Z`} fill="#7a5fa8" />
        </g>
        {/* серветка */}
        <g filter="url(#paper)">
          {f < 120 ? (
            <rect x={nx - 28} y={TABLE_Y - nh} width={56} height={nh} fill="#fbf7ef" />
          ) : (
            <path
              d={`M${nx - 30},${TABLE_Y} L${nx - 30},${TABLE_Y - nh} L${nx - 18},${TABLE_Y - nh + 6} L${nx - 6},${TABLE_Y - nh} L${nx + 6},${TABLE_Y - nh + 6} L${nx + 18},${TABLE_Y - nh} L${nx + 30},${TABLE_Y - nh + 4} L${nx + 32},${TABLE_Y} Z`}
              fill="#fbf7ef"
            />
          )}
        </g>
        {/* таця */}
        <g transform={`translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${a})`} filter="url(#paper)">
          <rect x={-HALF} y={-8} width={HALF * 2} height={16} rx={6} fill="#e8b84a" />
          <rect x={-HALF} y={-30} width={12} height={30} rx={5} fill="#d9a33a" />
          <rect x={HALF - 12} y={-30} width={12} height={30} rx={5} fill="#d9a33a" />
        </g>
        {f >= 12 && f < 20 && <path d={`M${left[0] - 30},${left[1] + 10} l-22,10 M${left[0] - 26},${left[1] - 6} l-26,-4`} stroke={theme.eye} strokeWidth={6} strokeLinecap="round" />}
        {cup.onTray ? <Cup x={f >= LAND ? cupL[0] : onTray(f, cup.u, -8)[0]} y={f >= LAND ? cupL[1] : onTray(f, cup.u, -8)[1]} rot={a} color="#6aa7c9" flip /> : <Cup x={cup.x} y={cup.y} rot={cup.rot} color="#6aa7c9" flip />}
        {f >= 240 && (f >= LAND ? <Cup x={cupR[0]} y={cupR[1]} rot={a} color="#e56b8a" /> : <Cup x={cloudCupX} y={cloudCupY} color="#e56b8a" />)}
        <Steam x={cupL[0]} y={cupL[1] - 78} t={steamT} phase={f / 14} />
        <Steam x={cupR[0]} y={cupR[1] - 78} t={steamT} phase={f / 14 + 2} />
        <ellipse cx={PIP_X} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {f >= 240 && <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.6} puff={f >= LAND && f < 440 ? 0.4 : 0} />}
        <FloatHearts f={f} at={500} x={580} y={1000} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_TRAY.duration} />
      <Sound sfx={sfx} total={DRAFT_TRAY.duration} />
    </Frame>
  );
};

