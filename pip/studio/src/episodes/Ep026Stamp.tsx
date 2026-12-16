// pip-026 · The Too-Big Stamp · 20 с (600 кадрів)
// Вигляд згори на стіл (flat lay). Марка розгортається на весь конверт; Піп знаходить
// пунктир і ділить її на шість маленьких: одну — на лист, з решти Хмарка складає мозаїку.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, Heart, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../lib/kit';

export const EP026 = {id: 'Pip026', key: 'pip-026', duration: 600};
export const COVER026 = {frame: 60, title: 'TOO BIG!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'One little stamp…'},
  {from: 60, to: 240, text: 'Too big!'},
  {from: 240, to: 420, text: 'Tear along the dots'},
  {from: 420, to: 600, text: 'A stamp and a picture!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [18, 'pat.wav', 0.7],
  [30, 'rustle.wav', 0.6],
  [36, 'grow.wav', 0.5],
  [56, 'boing.wav', 0.5],
  [60, 'pop.wav', 0.5],
  [72, 'rustle.wav', 0.5],
  [90, 'rustle.wav', 0.5],
  [112, 'boing.wav', 0.8],
  [118, 'thud.wav', 0.5],
  [146, 'boing.wav', 0.4],
  [158, 'thud.wav', 0.5],
  [170, 'tick.wav', 0.4],
  [180, 'tick.wav', 0.4],
  [190, 'tick.wav', 0.4],
  [200, 'boing.wav', 0.9],
  [224, 'thud.wav', 0.6],
  [228, 'sad.wav', 0.45],
  [240, 'pop.wav', 0.6],
  [256, 'twinkle.wav', 0.5],
  [278, 'rustle.wav', 0.8],
  [308, 'rustle.wav', 0.8],
  [338, 'rustle.wav', 0.8],
  [362, 'pop.wav', 0.7],
  [366, 'chime.wav', 0.35],
  [404, 'pat.wav', 0.8],
  [420, 'pop.wav', 0.6],
  [426, 'whoosh.wav', 0.4],
  [444, 'puff.wav', 0.6],
  [452, 'whoosh.wav', 0.5],
  [458, 'pop.wav', 0.5],
  [466, 'pop.wav', 0.5],
  [474, 'pop.wav', 0.5],
  [482, 'pop.wav', 0.5],
  [490, 'pop.wav', 0.5],
  [500, 'chime.wav', 0.6],
  [504, 'twinkle.wav', 0.6],
  [512, 'boing.wav', 0.4],
  [562, 'twinkle.wav', 0.5],
];

// ---------- геометрія ----------
const ENV = {x: 140, y: 780, w: 480, h: 320};
const TW = 150;
const GX = ENV.x + 15;
const GY = ENV.y + 10;
// клітинки 3×2; кутова (col 2, row 0) — та сама «маленька марка»
const CELLS: Array<[number, number]> = [
  [2, 0],
  [1, 0],
  [0, 0],
  [2, 1],
  [1, 1],
  [0, 1],
];
const cellCenter = (c: number, r: number): [number, number] => [GX + c * TW + TW / 2, GY + r * TW + TW / 2];
const CORNER = cellCenter(2, 0);
const ON_LETTER: [number, number] = [ENV.x + ENV.w - 58, ENV.y + 58];
const MOS_C: [number, number] = [300, 1300];
const MOSAIC: Array<[number, number]> = [
  [MOS_C[0], MOS_C[1] - 96],
  [MOS_C[0] - 96, MOS_C[1]],
  [MOS_C[0], MOS_C[1]],
  [MOS_C[0] + 96, MOS_C[1]],
  [MOS_C[0], MOS_C[1] + 96],
];
const ICONS = ['sun', 'heart', 'star', 'apple', 'flower', 'cloud'] as const;
const TILE_BG = ['#f9e3a3', '#f6c6cf', '#c9e4f0', '#d7ecc4', '#f3d2e6', '#cfe0f5'];

// розгортання: 0 — складена в кутку, 1 — на весь конверт
const unfold = (f: number) => {
  if (f < 30) return 0;
  if (f < 70) return springAt(f, 30, {damping: 10}, 30);
  if (f < 112) return 1 - lerp(f, [72, 108], [0, 0.85]);
  if (f < 140) return 0.15 + 0.85 * springAt(f, 112, {damping: 7}, 26);
  if (f < 200) return 1 - lerp(f, [146, 160], [0, 0.9]);
  return 0.1 + 0.9 * springAt(f, 200, {damping: 7}, 26);
};

// ---------- Піп (вигляд згори: base — y «ніжок») ----------
type P2 = [number, number];
const pipSpot = (f: number): P2 => {
  const path: Array<[number, P2]> = [
    [0, [760, 1000]],
    [140, [760, 1000]],
    [152, [600, 960]],
    [200, [600, 960]],
    [224, [770, 1010]],
    [244, [770, 1010]],
    [266, [430, 1000]],
    [276, [430, 1000]],
    [292, [430, 1300]],
    [300, [580, 1000]],
    [306, [580, 1000]],
    [322, [580, 1300]],
    [334, [720, 1150]],
    [356, [270, 1150]],
    [372, [330, 1240]],
    [394, [700, 1050]],
    [496, [700, 1050]],
    [526, [680, 1400]],
  ];
  for (let i = 1; i < path.length; i++) {
    const [t1, p1] = path[i];
    const [t0, p0] = path[i - 1];
    if (f < t1) {
      const k = lerp(f, [t0, t1], [0, 1]);
      return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k];
    }
  }
  return path[path.length - 1][1];
};

const tearArm = (f: number): P2 | null => {
  if (f >= 270 && f < 296) return [GX + TW, GY + lerp(f, [276, 292], [0, 2 * TW])];
  if (f >= 300 && f < 326) return [GX + 2 * TW, GY + lerp(f, [306, 322], [0, 2 * TW])];
  if (f >= 334 && f < 358) return [GX + 3 * TW - lerp(f, [334, 356], [0, 3 * TW]), GY + TW];
  return null;
};

const pipPose = (f: number): PipPose => {
  const [x, b] = pipSpot(f);
  const air = hop(f, 112, 132, 120) + hop(f, 140, 152, 160) + hop(f, 200, 224, 260) + hop(f, 372, 394, 120) + hop(f, 496, 526, 160) + hop(f, 546, 562, 50);
  const sq = squash(f, 18, 0.12) + squash(f, 133, 0.2) + squash(f, 153, 0.22) + squash(f, 225, 0.25) + squash(f, 395, 0.18) + squash(f, 527, 0.22) + (f >= 160 && f < 198 ? 0.12 : 0);
  const br = wobble(f);
  const base = b - air;
  const rel = (p: P2): [number, number] => [p[0] - x, p[1] - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [-12, -6];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  let lean = 0;
  if (f < 20) {
    armL = rel([CORNER[0] + lerp(f, [4, 18], [60, 0]), CORNER[1]]);
    look = [-12, -10];
  } else if (f < 30) mood = 'proud';
  else if (f < 70) {
    mood = f < 40 ? 'surprised' : 'wow';
    look = [-14, -8];
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else if (f < 112) {
    mood = 'determined';
    lean = -10;
    // тисне на ближній край марки, а вона складається
    const push = Math.sin(f / 3) * 6;
    armL = rel([CORNER[0] + TW / 2 + 6 + push, CORNER[1] - 30]);
    armR = rel([CORNER[0] + TW / 2 + 6 + push, CORNER[1] + 50]);
  } else if (f < 140) {
    mood = f < 132 ? 'scared' : 'surprised';
    look = [-14, -4];
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else if (f < 200) {
    mood = 'determined';
    look = [0, 10];
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f < 226) {
    mood = 'scared';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else if (f < 244) {
    mood = 'sad';
    look = [-12, 8];
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f < 270) {
    mood = 'wow';
    look = [-14, -14];
  } else if (f < 360) {
    const t = tearArm(f);
    mood = 'determined';
    look = [-10, -14];
    if (t) armL = rel(t);
  } else if (f < 372) {
    mood = 'joy';
  } else if (f < 420) {
    mood = f < 396 ? 'happy' : 'proud';
    look = [-14, -10];
    if (f >= 396 && f < 412) armL = rel(ON_LETTER);
  } else if (f < 496) {
    mood = 'wow';
    look = [-14, 12];
  } else if (f < 540) {
    mood = 'joy';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
    look = [-14, -6];
  } else {
    mood = 'happy';
    look = [-14, -8];
  }
  return {x, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, lean, mood, look, armL, armR, blink: [48, 250, 440, 580].some((b2) => f >= b2 && f < b2 + 4)};
};

// ---------- марка ----------
const Icon: React.FC<{kind: (typeof ICONS)[number]}> = ({kind}) => {
  switch (kind) {
    case 'sun':
      return (
        <g>
          {Array.from({length: 8}, (_, i) => (
            <path key={i} transform={`rotate(${i * 45})`} d="M-7,-34 L0,-50 L7,-34 Z" fill="#f2a65a" />
          ))}
          <circle r={28} fill="#f6c85f" />
        </g>
      );
    case 'heart':
      return <Heart x={0} y={4} s={2.2} color="#e56b8a" />;
    case 'star':
      return <Star x={0} y={0} s={1.7} color="#6aa7c9" />;
    case 'apple':
      return (
        <g>
          <circle r={30} cy={6} fill="#d1495b" />
          <path d="M0,-22 q6,-16 20,-18" stroke="#6aa84f" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 20} cy={Math.sin((a * Math.PI) / 180) * 20} r={16} fill="#c77dba" />
          ))}
          <circle r={12} fill="#f6c85f" />
        </g>
      );
    default:
      return (
        <g fill="#ffffff">
          <circle cx={-18} cy={6} r={18} />
          <circle cx={4} cy={-6} r={22} />
          <circle cx={22} cy={8} r={16} />
        </g>
      );
  }
};

const Tile: React.FC<{x: number; y: number; s: number; i: number; rot?: number; perf?: number}> = ({x, y, s, i, rot = 0, perf = 0}) => {
  const h = TW / 2 - 4;
  const holes = Array.from({length: 9}, (_, k) => -h + (k * 2 * h) / 8);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter="url(#paper)">
        <rect x={-h} y={-h} width={2 * h} height={2 * h} fill="#fbf7ef" />
      </g>
      {/* перфорація по краю */}
      {holes.map((k, j) => (
        <g key={j} fill="#d9a877">
          <circle cx={k} cy={-h} r={5} />
          <circle cx={k} cy={h} r={5} />
          <circle cx={-h} cy={k} r={5} />
          <circle cx={h} cy={k} r={5} />
        </g>
      ))}
      <rect x={-h + 14} y={-h + 14} width={2 * h - 28} height={2 * h - 28} fill={TILE_BG[i]} />
      <Icon kind={ICONS[i]} />
      {perf > 0 && <rect x={-h} y={-h} width={2 * h} height={2 * h} fill="none" stroke="#f6c85f" strokeWidth={6} strokeDasharray="10 8" opacity={perf} />}
    </g>
  );
};

type TS = {x: number; y: number; s: number; rot: number};
const tileState = (idx: number, f: number): TS => {
  const [c, r] = CELLS[idx];
  const final = cellCenter(c, r);
  // розгортання з кутка (дальні клітинки — трохи пізніше)
  const lag = (2 - c + r) * 0.08;
  const u = Math.max(0, Math.min(1.2, (unfold(f) - lag) / (1 - lag)));
  let x = CORNER[0] + (final[0] - CORNER[0]) * u;
  let y = CORNER[1] + (final[1] - CORNER[1]) * u;
  if (f < 18) {
    // Піп несе марку
    const k = lerp(f, [4, 18], [0, 1]);
    x = CORNER[0] + 60 * (1 - k);
    y = CORNER[1];
  }
  // розриви по пунктиру
  const g1 = lerp(f, [276, 292], [0, 12]);
  const g2 = lerp(f, [306, 322], [0, 12]);
  const g3 = lerp(f, [336, 352], [0, 12]);
  if (f >= 240) {
    x = final[0] + (c === 0 ? -g1 : 0) + (c === 2 ? g2 : 0);
    y = final[1] + (r === 0 ? -g3 : g3);
  }
  let s = 1;
  let rot = 0;
  if (f >= 358) s = 1 - lerp(f, [358, 372], [0, 0.4], Easing.out(Easing.back(2)));
  if (idx === 0 && f >= 372) {
    const k = lerp(f, [380, 404], [0, 1]);
    x = x + (ON_LETTER[0] - x) * k;
    y = y + (ON_LETTER[1] - y) * k;
    s = 0.6 - 0.1 * k;
    rot = 4 * k;
  }
  if (idx > 0 && f >= 450) {
    const st = 450 + (idx - 1) * 8;
    const k = lerp(f, [st, st + 14], [0, 1], Easing.inOut(Easing.cubic));
    const m = MOSAIC[idx - 1];
    x = x + (m[0] - x) * k - Math.sin(k * Math.PI) * 60;
    y = y + (m[1] - y) * k - Math.sin(k * Math.PI) * 40;
    s = 0.6;
    rot = Math.sin(k * Math.PI) * 30;
  }
  return {x, y, s, rot};
};

const Envelope: React.FC = () => (
  <g>
    <g filter="url(#paper)">
      <rect x={ENV.x} y={ENV.y} width={ENV.w} height={ENV.h} rx={6} fill="#fbf7ef" />
    </g>
    <path d={`M${ENV.x},${ENV.y} L${ENV.x + ENV.w / 2},${ENV.y + ENV.h * 0.55} L${ENV.x + ENV.w},${ENV.y}`} stroke="#e3d6bf" strokeWidth={6} fill="none" />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={ENV.x + 150} y1={ENV.y + 205 + i * 36} x2={ENV.x + (i === 2 ? 300 : 360)} y2={ENV.y + 205 + i * 36} stroke="#a7b6c2" strokeWidth={9} strokeLinecap="round" />
    ))}
    <Heart x={ENV.x + 80} y={ENV.y + 250} s={1.6} color="#e56b8a" />
  </g>
);

const Table: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#d9a877" />
    {[260, 560, 860, 1160, 1460, 1760].map((y) => (
      <g key={y}>
        <rect x={0} y={y} width={1080} height={8} fill="#c4915f" />
        <path d={`M${(y * 7) % 900},${y + 120} q60,-14 120,0`} stroke="#c99a68" strokeWidth={5} fill="none" />
      </g>
    ))}
  </g>
);

export const Ep026Stamp: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const perf = f >= 248 && f < 360 ? 0.55 + 0.45 * Math.sin(f / 4) : 0;
  const tiles = CELLS.map((_, i) => tileState(i, f));
  // Хмарка
  const enter = springAt(f, 420, {damping: 14});
  const cx = 1340 - enter * 720;
  const cy = 770 + Math.sin(f / 9) * 10;
  const cface: CloudFace = f >= 440 && f < 496 ? 'puff' : f >= 556 ? 'wink' : 'happy';
  const zoom = 1.24 + lerp(f, [0, 600], [0, 0.03]);
  // порядок малювання: дальні клітинки під кутовою, поки складено
  const order = f < 240 ? [5, 4, 3, 2, 1, 0] : [1, 2, 3, 4, 5, 0];
  return (
    <Frame bg="#d9a877">
      <Stage theme={theme} f={f} zoom={zoom} pivot={[470, 1150]} skyOverride={<Table />}>
        <Envelope />
        {order.map((i) => (
          <Tile key={i} i={i} x={tiles[i].x} y={tiles[i].y} s={tiles[i].s} rot={tiles[i].rot} perf={i === 0 || f < 360 ? perf : 0} />
        ))}
        <ellipse cx={pose.x + 24} cy={pose.base + 10 + (pipSpot(f)[1] - pose.base) * 0.4} rx={100} ry={22} fill="#000" opacity={0.14} />
        <Pip theme={theme} pose={pose} />
        {f >= 440 && f < 500 && (
          <g stroke="#ffffff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.75 * lerp(f, [440, 446], [0, 1]) * lerp(f, [488, 500], [1, 0])}>
            {[0, 1, 2].map((i) => {
              const x = cx - 200 - ((f - 440) * 9) % 220 - i * 40;
              const y = cy + 160 + i * 110;
              return <path key={i} d={`M${x + 100},${y} Q${x + 50},${y + 26} ${x},${y} T${x - 80},${y + 8}`} />;
            })}
          </g>
        )}
        <Cloud theme={theme} x={cx} y={cy} face={cface} puff={f >= 440 && f < 496 ? 1 : 0} scale={0.95} />
        <Burst f={f} at={362} x={(GX + 3 * TW / 2)} y={GY + TW} color={theme.sparkle} n={8} dist={260} />
        <Burst f={f} at={500} x={MOS_C[0]} y={MOS_C[1]} color={theme.sparkle} n={8} dist={200} />
        <FloatHearts f={f} at={512} x={540} y={1150} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP026.duration} />
      <Sound sfx={sfx} total={EP026.duration} />
    </Frame>
  );
};
