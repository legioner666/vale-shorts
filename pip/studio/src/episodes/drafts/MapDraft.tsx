// ЧЕРНЕТКА pip-032 · The Upside-Down Map · 20 с (600 кадрів)
// Піп іде за стрілкою на карті, яку тримає догори дриґом, і впирається в огорожу.
// Хмарка показує на два різні дерева; Піп повертає карту, щоб значки збіглися з місцевістю,
// і стежка приводить їх до лавки з бутербродом.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_MAP = {id: 'Draft1217Map', key: 'pip-032', duration: 600};
export const COVER_MAP = {frame: 300, title: 'WRONG WAY!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Which way?'},
  {from: 60, to: 240, text: 'Follow the arrow…'},
  {from: 240, to: 420, text: 'Match the trees!'},
  {from: 420, to: 600, text: 'Picnic time!'},
];
const steps = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 8)}, (_, i) => [a + i * 8, 'step.wav', 0.4] as Sfx);
const sfx: Sfx[] = [
  [4, 'rustle.wav', 0.5],
  [26, 'tick.wav', 0.5],
  [44, 'tick.wav', 0.5],
  ...steps(70, 140),
  [146, 'thud.wav', 0.9],
  [150, 'boing.wav', 0.6],
  [176, 'sad.wav', 0.4],
  [236, 'whoosh.wav', 0.5],
  [256, 'twinkle.wav', 0.6],
  [286, 'twinkle.wav', 0.6],
  [304, 'rustle.wav', 0.6],
  [318, 'whoosh.wav', 0.5],
  [334, 'chime.wav', 0.6],
  ...steps(350, 430),
  [440, 'pop.wav', 0.6],
  [462, 'rustle.wav', 0.5],
  [474, 'pat.wav', 0.6],
  [486, 'twinkle.wav', 0.7],
  [500, 'boing.wav', 0.5],
  [540, 'chime.wav', 0.5],
];

// ---------- місцевість ----------
const ROUND_X = 140; // кругле дерево — ліворуч
const PINE_X = 950; // гостре дерево — праворуч
const FENCE_X = 860;
const BENCH_X = 260;

const Pine: React.FC<{x: number}> = ({x}) => (
  <g filter="url(#paper)">
    <rect x={x - 22} y={1250} width={44} height={280} fill={theme.trunk} />
    <path d={`M${x},760 L${x + 170},1120 L${x - 170},1120 Z`} fill={theme.leafDark} />
    <path d={`M${x},900 L${x + 200},1300 L${x - 200},1300 Z`} fill={theme.leaf} />
  </g>
);
const RoundTree: React.FC<{x: number}> = ({x}) => (
  <g filter="url(#paper)">
    <path d={`M${x - 26},1530 Q${x - 18},1250 ${x - 18},1060 L${x + 18},1060 Q${x + 18},1250 ${x + 26},1530 Z`} fill={theme.trunk} />
    <circle cx={x} cy={930} r={190} fill={theme.leaf} />
    <circle cx={x - 60} cy={990} r={70} fill={theme.leafDark} opacity={0.35} />
    <circle cx={x + 70} cy={880} r={55} fill={theme.leafDark} opacity={0.35} />
  </g>
);
const Fence: React.FC = () => (
  <g filter="url(#paper)">
    <rect x={FENCE_X - 30} y={1360} width={190} height={22} fill="#c89b6d" />
    <rect x={FENCE_X - 30} y={1430} width={190} height={22} fill="#c89b6d" />
    {[0, 60, 120].map((d) => (
      <path key={d} d={`M${FENCE_X - 20 + d},1530 L${FENCE_X - 20 + d},1320 L${FENCE_X + d},1295 L${FENCE_X + 20 + d},1320 L${FENCE_X + 20 + d},1530 Z`} fill="#e0b583" />
    ))}
  </g>
);
const Sandwich: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#paper)">
    <path d="M-48,0 L48,0 L0,-56 Z" fill="#f3d9a4" />
    <path d="M-40,-6 L40,-6 L0,-50 Z" fill="#8fcf6b" />
    <path d="M-34,-12 L34,-12 L0,-44 Z" fill="#f08a8a" />
    <path d="M-28,-18 L28,-18 L0,-40 Z" fill="#f3d9a4" />
  </g>
);
const Bench: React.FC = () => (
  <g filter="url(#paper)">
    <rect x={BENCH_X - 130} y={1400} width={260} height={26} rx={6} fill="#b5835a" />
    <rect x={BENCH_X - 115} y={1426} width={22} height={100} fill="#8c5f3d" />
    <rect x={BENCH_X + 93} y={1426} width={22} height={100} fill="#8c5f3d" />
  </g>
);

// ---------- карта (правильна орієнтація; догори дриґом = rotate 180) ----------
const MapSheet: React.FC<{x: number; y: number; rot: number; s: number; fold?: number}> = ({x, y, rot, s, fold = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * (1 - fold * 0.5)})`}>
    <g filter="url(#paper)">
      <rect x={-170} y={-115} width={340} height={230} rx={8} fill="#f6ead0" />
    </g>
    <rect x={-170} y={-115} width={340} height={230} rx={8} fill="none" stroke="#c9a978" strokeWidth={5} />
    {fold > 0 && <line x1={-170} y1={0} x2={170} y2={0} stroke="#c9a978" strokeWidth={4} opacity={fold} />}
    {/* кругле дерево ліворуч */}
    <rect x={-112} y={-30} width={14} height={44} fill={theme.trunk} />
    <circle cx={-105} cy={-50} r={34} fill={theme.leaf} />
    {/* гостре дерево праворуч */}
    <rect x={98} y={-10} width={14} height={24} fill={theme.trunk} />
    <path d="M105,-88 L142,-8 L68,-8 Z" fill={theme.leafDark} />
    {/* лавка й стежка зі стрілкою */}
    <rect x={-140} y={56} width={60} height={12} fill="#b5835a" />
    <path d="M20,62 L-60,62" stroke="#d1495b" strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
    <path d="M-58,44 L-84,62 L-58,80 Z" fill="#d1495b" />
    <circle cx={34} cy={62} r={10} fill="#3a2e2a" />
  </g>
);

// ---------- Піп ----------
const pipX = (f: number) => 540 + lerp(f, [70, 140], [0, 205]) - lerp(f, [146, 162], [0, 40], Easing.out(Easing.cubic)) - lerp(f, [350, 430], [0, 225]);
const walking = (f: number) => (f >= 70 && f < 140) || (f >= 350 && f < 430);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const air = (walking(f) ? Math.abs(Math.sin(f / 4)) * 14 : 0) + hop(f, 334, 348, 50) + hop(f, 486, 504, 110) + hop(f, 560, 576, 40);
  const sq = squash(f, 146, 0.22) + squash(f, 333, 0.12) + squash(f, 505, 0.22);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [0, -14];
  let armL = ARMS.hold.armL;
  let armR = ARMS.hold.armR;
  if (f < 20) look = [0, -16];
  else if (f < 36) {
    mood = 'surprised';
    look = [-14, -6];
  } else if (f < 60) {
    mood = 'surprised';
    look = [14, -6];
  } else if (f < 146) {
    mood = 'determined';
    look = [14, -10];
  } else if (f < 170) {
    mood = 'scared';
    look = [10, -6];
  } else if (f < 240) {
    mood = 'sad';
    look = [0, -14];
  } else if (f < 300) {
    mood = 'surprised';
    look = f < 270 ? [-14, -8] : [14, -8];
  } else if (f < 350) {
    mood = f < 330 ? 'determined' : 'wow';
    look = [0, -16];
  } else if (f < 440) {
    mood = 'happy';
    look = [-14, -8];
  } else if (f < 480) {
    mood = 'happy';
    look = [-14, 4];
    armL = [-150, -110];
    armR = ARMS.down.armR;
  } else {
    mood = f < 530 ? 'joy' : 'proud';
    look = [-10, -6];
    armL = f < 530 ? ARMS.up.armL : ARMS.down.armL;
    armR = f < 530 ? ARMS.up.armR : ARMS.down.armR;
  }
  return {x, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, shake: f >= 146 && f < 158 ? Math.sin(f * 2) * 6 : 0, blink: [50, 210, 420, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 176, {damping: 14}, 30);
  let x = 1350 - enter * 650;
  let y = 860 + Math.sin(f / 9) * 10;
  // підказка: літає до круглого дерева, потім до гострого
  x += -lerp(f, [240, 262], [0, 420]) + lerp(f, [270, 292], [0, 520]) - lerp(f, [300, 330], [0, 150]);
  y += lerp(f, [240, 262], [0, 60]) - lerp(f, [270, 292], [0, 20]);
  // слідом за Піпом до лавки
  x -= lerp(f, [356, 440], [0, 200]);
  let face: CloudFace = 'smile';
  if (f < 240) face = 'worried';
  else if (f < 300) face = 'puff';
  else if (f >= 540 && f < 570) face = 'wink';
  else face = 'happy';
  return {x, y, face};
};

// ---------- карта в руках ----------
const mapState = (f: number, p: PipPose) => {
  const held = {x: p.x, y: p.base - 360, s: 0.95};
  const bump = f >= 146 && f < 166 ? Math.sin((f - 146) / 2) * 8 * lerp(f, [146, 166], [1, 0]) : 0;
  const turn = lerp(f, [304, 332], [180, 360], Easing.inOut(Easing.cubic));
  if (f < 440) return {...held, rot: turn + bump, fold: 0};
  // кладе згорнуту карту на лавку: стрілка показує на бутерброд
  const k = lerp(f, [440, 474], [0, 1], Easing.inOut(Easing.cubic));
  const fold = lerp(f, [446, 462], [0, 1]);
  const dest = {x: BENCH_X + 40, y: 1364, s: 0.5};
  return {x: held.x + (dest.x - held.x) * k, y: held.y + (dest.y - held.y) * k - Math.sin(k * Math.PI) * 80, s: held.s + (dest.s - held.s) * k, rot: 360, fold};
};

export const MapDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const m = mapState(f, pose);
  const zoom = 1.04 + lerp(f, [0, 600], [0, 0.04]);
  const hint = (at: number, x: number, y: number) => (f >= at && f < at + 34 ? <Star x={x} y={y} s={1.4 * Math.sin(((f - at) / 34) * Math.PI)} color={theme.sparkle} /> : null);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Pine x={PINE_X} />
        <RoundTree x={ROUND_X} />
        <Ground theme={theme} flowers={false} tufts={[420, 620, 760]} />
        <Fence />
        <Bench />
        <Sandwich x={BENCH_X - 80} y={1400} s={1.3} />
        {hint(250, ROUND_X, 900)}
        {hint(280, PINE_X, 820)}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <MapSheet x={m.x} y={m.y} rot={m.rot} s={m.s} fold={m.fold} />
        <Burst f={f} at={334} x={m.x} y={m.y} color={theme.sparkle} n={8} dist={240} />
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={1.0} puff={f >= 240 && f < 300 ? 0.4 : 0} />
        <FloatHearts f={f} at={500} x={(pose.x + c.x) / 2} y={GROUND - 520} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_MAP.duration} />
      <Sound sfx={sfx} total={DRAFT_MAP.duration} />
    </Frame>
  );
};
