// ЧЕРНЕТКА pip-039 · The Paper Elevator · 20 с (600 кадрів)
// Порожній кошик на стрічці падає повз віконце Хмарки. Піп кладе квітку, Хмарка тягне — стрічка вислизає.
// Піп чіпляє до вільного кінця мішечок із паперовими кружечками: мішечок опускається, кошик піднімається.
// Хмарка забирає квітку й спускає кошик із листівкою для Піпа. Стрілки показують рух обох вантажів.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Heart, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_ELEVATOR = {id: 'Draft1218Elevator', key: 'pip-039', duration: 600};
export const COVER_ELEVATOR = {frame: 366, title: 'PAPER LIFT!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Oops! Down it goes!'},
  {from: 60, to: 240, text: 'Too short to pull…'},
  {from: 240, to: 420, text: 'Add a weight bag!'},
  {from: 420, to: 600, text: 'One up, one down!'},
];

const sfx: Sfx[] = [
  [8, 'whoosh.wav', 0.5],
  [36, 'thud.wav', 0.7],
  [44, 'sad.wav', 0.35],
  ...Array.from({length: 4}, (_, i) => [62 + i * 8, 'step.wav', 0.4] as Sfx),
  [90, 'pop.wav', 0.6],
  [126, 'whoosh.wav', 0.4],
  [140, 'rustle.wav', 0.6],
  [166, 'boing.wav', 0.7],
  [182, 'thud.wav', 0.7],
  [196, 'sad.wav', 0.45],
  ...Array.from({length: 3}, (_, i) => [242 + i * 8, 'step.wav', 0.4] as Sfx),
  [266, 'rustle.wav', 0.5],
  ...Array.from({length: 3}, (_, i) => [272 + i * 8, 'step.wav', 0.4] as Sfx),
  [300, 'boing.wav', 0.7],
  [320, 'pop.wav', 0.8],
  [340, 'thud.wav', 0.4],
  [346, 'grow.wav', 0.5],
  [398, 'chime.wav', 0.6],
  [442, 'twinkle.wav', 0.6],
  [474, 'pop.wav', 0.5],
  [494, 'puff.wav', 0.5],
  [500, 'grow.wav', 0.5],
  [544, 'pat.wav', 0.5],
  [562, 'chime.wav', 0.6],
  [572, 'boing.wav', 0.5],
];

// ---------- геометрія ----------
const PULLEY: [number, number] = [540, 900];
const PR = 40;
const AX = PULLEY[0] - PR; // гілка з кошиком
const BX = PULLEY[0] + PR; // вільна гілка
const LEN = 658; // сума довжин обох гілок під роликом
const A_TOP = 1010; // кошик біля вікна
const A_DOWN = 1428; // кошик на землі
const B_TOP = PULLEY[1] + LEN - (A_DOWN - PULLEY[1]); // 1030
const WIN = {x: 650, y: 1000, w: 170, h: 140};
const CLOUD_HOME: [number, number] = [735, 1078];

// положення кошика (точка кріплення)
const basketY = (f: number) => {
  if (f < 12) return A_TOP;
  if (f < 36) return lerp(f, [12, 36], [A_TOP, A_DOWN], Easing.in(Easing.quad));
  if (f < 136) return A_DOWN;
  if (f < 166) return lerp(f, [136, 166], [A_DOWN, A_DOWN - 120]);
  if (f < 182) return lerp(f, [166, 182], [A_DOWN - 120, A_DOWN], Easing.in(Easing.quad));
  if (f < 330) return A_DOWN;
  if (f < 398) return lerp(f, [330, 398], [A_DOWN, A_TOP], Easing.inOut(Easing.quad));
  if (f < 494) return A_TOP;
  if (f < 544) return lerp(f, [494, 544], [A_TOP, A_DOWN], Easing.inOut(Easing.quad));
  return A_DOWN;
};
const freeY = (f: number) => PULLEY[1] + LEN - (basketY(f) - PULLEY[1]);

// ---------- Піп ----------
const pipX = (f: number) => {
  if (f < 60) return lerp(f, [0, 40], [-140, 300]);
  if (f < 100) return lerp(f, [60, 84], [300, 380]);
  if (f < 240) return lerp(f, [100, 116], [380, 300]);
  if (f < 300) return lerp(f, [240, 262], [300, 230]) + lerp(f, [270, 296], [0, 240]);
  if (f < 520) return 470 - lerp(f, [344, 360], [0, 120]);
  return lerp(f, [520, 540], [350, 380]);
};
const walking = (f: number) => (f < 40) || (f >= 60 && f < 84) || (f >= 100 && f < 116) || (f >= 240 && f < 262) || (f >= 270 && f < 296) || (f >= 344 && f < 360) || (f >= 520 && f < 540);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const big = hop(f, 300, 340, 250);
  const air = (walking(f) ? Math.abs(Math.sin(f / 4)) * 14 : 0) + big + hop(f, 566, 584, 70);
  const base = GROUND - air;
  const sq = squash(f, 300, 0.2) + squash(f, 340, 0.25) + squash(f, 584, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -16];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  if (f < 40) mood = f < 20 ? 'happy' : 'surprised';
  else if (f < 100) {
    mood = 'happy';
    look = [14, 6];
    if (f >= 76) armR = [AX - x, A_DOWN - 10 - base]; // кладе квітку
  } else if (f < 184) {
    mood = f < 166 ? 'wow' : 'surprised';
  } else if (f < 240) {
    mood = 'sad';
    look = [10, 4];
  } else if (f < 300) {
    mood = 'determined';
    look = f < 262 ? [-14, 8] : [14, -16];
    if (f >= 256) armR = [R + 30, -70]; // несе мішечок
  } else if (f < 344) {
    mood = 'determined';
    armR = [BX - x, freeY(Math.max(f, 320)) + 4 - base];
    if (f >= 324) armR = ARMS.up.armR;
  } else if (f < 420) {
    mood = f < 398 ? 'wow' : 'joy';
  } else if (f < 540) {
    mood = 'happy';
    look = [12, -18];
  } else {
    mood = 'joy';
    if (f >= 544) armR = ARMS.up.armR; // тримає листівку
  }
  return {x, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [52, 226, 430, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const out = lerp(f, [120, 136], [0, 1]) * lerp(f, [200, 230], [1, 0]);
  const lean = lerp(f, [424, 440], [0, 1]) * lerp(f, [480, 494], [1, 0]);
  const tug = f >= 136 && f < 166 ? lerp(f, [136, 166], [0, 120]) : 0;
  const x = CLOUD_HOME[0] - out * 95 - lean * 110;
  const y = CLOUD_HOME[1] + Math.sin(f / 9) * 6 - out * 40 + tug * out;
  let face: CloudFace = 'smile';
  if (f < 60) face = f < 12 ? 'smile' : 'worried';
  else if (f >= 130 && f < 166) face = 'puff';
  else if (f >= 166 && f < 240) face = 'worried';
  else if (f >= 398 && f < 494) face = 'happy';
  else if (f >= 494 && f < 544) face = 'puff';
  else if (f >= 544) face = 'happy';
  return {x, y, face};
};

const Basket: React.FC<{y: number}> = ({y}) => (
  <g>
    <path d={`M${AX - 46},${y + 14} Q${AX},${y - 30} ${AX + 46},${y + 14}`} stroke="#9b6b4a" strokeWidth={8} fill="none" />
    <g filter="url(#paper)">
      <path d={`M${AX - 58},${y + 10} L${AX + 58},${y + 10} L${AX + 44},${y + 90} L${AX - 44},${y + 90} Z`} fill="#d9a35f" />
    </g>
    {[24, 44, 64].map((d) => (
      <path key={d} d={`M${AX - 52},${y + d} L${AX + 52},${y + d}`} stroke="#b5835a" strokeWidth={5} />
    ))}
  </g>
);
const Bag: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <g filter="url(#paper)">
      <path d={`M${x - 32},${y + 22} Q${x - 40},${y + 70} ${x},${y + 72} Q${x + 40},${y + 70} ${x + 32},${y + 22} Z`} fill="#8e7cc3" />
    </g>
    <path d={`M${x - 20},${y + 10} L${x - 32},${y + 22} M${x + 20},${y + 10} L${x + 32},${y + 22}`} stroke="#6e57a0" strokeWidth={6} />
    <circle cx={x - 12} cy={y + 18} r={9} fill="#f6c85f" />
    <circle cx={x + 10} cy={y + 16} r={9} fill="#e56b8a" />
    <rect x={x - 6} y={y} width={12} height={14} rx={3} fill="#6e57a0" />
  </g>
);
const Flower: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <path d={`M${x},${y} L${x},${y + 70}`} stroke={theme.stem} strokeWidth={8} />
    <g filter="url(#paper)">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 16} cy={y + Math.sin((a * Math.PI) / 180) * 16} r={13} fill={theme.heart} />
      ))}
      <circle cx={x} cy={y} r={11} fill={theme.sparkle} />
    </g>
  </g>
);
const Card: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter="url(#paper)">
      <rect x={-40} y={-30} width={80} height={60} rx={5} fill="#fbf7ef" />
    </g>
    <Heart x={0} y={2} s={1.1} color={theme.heart} />
  </g>
);
const Arrow: React.FC<{x: number; y: number; dir: 1 | -1; o: number}> = ({x, y, dir, o}) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(1 ${dir})`} opacity={o} filter="url(#paper)">
      <path d="M-14,-46 L14,-46 L14,4 L34,4 L0,46 L-34,4 L-14,4 Z" fill={dir === 1 ? '#e07a3a' : '#7cbf5a'} />
    </g>
  );

export const ElevatorDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const ay = basketY(f);
  const by = freeY(f);
  const zoom = 1.12;
  const hR = {x: pose.x + (pose.armR ?? ARMS.down.armR)[0], y: pose.base + (pose.armR ?? ARMS.down.armR)[1]};
  const bagOn = f >= 320;
  // мішечок: на землі → у руці → на стрічці
  const bag = bagOn ? {x: BX, y: by} : f >= 262 ? {x: hR.x + 10, y: hR.y - 6} : {x: 200, y: GROUND - 72};
  // квітка: у руці → у кошику → у Хмарки
  const flower =
    f < 90 ? {x: hR.x, y: hR.y - 70} : f < 440 ? {x: AX + 14, y: ay - 30} : {x: c.x - 70 + lerp(f, [440, 452], [-40, 0]), y: c.y - 10};
  // листівка: у Хмарки → у кошику → у Піпа
  const card = f < 456 ? null : f < 474 ? {x: c.x - 90 - lerp(f, [456, 474], [0, 60]), y: c.y + lerp(f, [456, 474], [0, ay + 40 - c.y])} : f < 544 ? {x: AX - 10, y: ay + 6} : {x: hR.x, y: hR.y - 40};
  const arrows1 = lerp(f, [332, 342], [0, 1]) * lerp(f, [392, 402], [1, 0]);
  const arrows2 = lerp(f, [496, 506], [0, 1]) * lerp(f, [536, 546], [1, 0]);
  const ribbon = `M${AX},${ay} L${AX},${PULLEY[1]} A${PR},${PR} 0 0 1 ${BX},${PULLEY[1]} L${BX},${by}`;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[560, 1400]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[120, 400]} />
        {/* паперовий будиночок */}
        <g filter="url(#paper)">
          <path d={`M580,820 L800,640 L1020,820 Z`} fill="#d1495b" />
          <rect x={600} y={820} width={400} height={GROUND - 820 + 10} fill="#f2d7a6" />
          <rect x={780} y={1300} width={120} height={GROUND - 1300 + 10} rx={8} fill="#9b6b4a" />
          <rect x={WIN.x - 12} y={WIN.y - 12} width={WIN.w + 24} height={WIN.h + 24} fill="#b5835a" />
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#5e8fb0" />
          <rect x={500} y={846} width={110} height={18} fill="#9b6b4a" />
        </g>
        {/* Хмарка в будиночку (у вікні) або назовні */}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.5} puff={c.face === 'puff' ? 0.4 : 0} />
        {/* ролик і стрічка */}
        <path d={`M${PULLEY[0]},864 L${PULLEY[0]},${PULLEY[1]}`} stroke="#6b4f3a" strokeWidth={10} />
        <path d={ribbon} stroke="#e56b8a" strokeWidth={9} fill="none" strokeLinejoin="round" />
        <g filter="url(#paper)">
          <circle cx={PULLEY[0]} cy={PULLEY[1]} r={PR - 6} fill="#c98f45" />
        </g>
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r={8} fill="#6b4f3a" />
        {!bagOn && <circle cx={BX} cy={by} r={8} fill="#e56b8a" />}
        <Flower x={flower.x} y={flower.y} />
        <Basket y={ay} />
        <Bag x={bag.x} y={bag.y} />
        <Arrow x={AX - 110} y={(ay + 60)} dir={-1} o={arrows1} />
        <Arrow x={BX + 80} y={by + 40} dir={1} o={arrows1} />
        <Arrow x={AX - 110} y={(ay + 60)} dir={1} o={arrows2} />
        <Arrow x={BX + 80} y={by + 40} dir={-1} o={arrows2} />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12 * (1 - Math.min(1, (GROUND - pose.base) / 260))} />
        <Pip theme={theme} pose={pose} />
        {card && <Card x={card.x} y={card.y} s={f >= 544 ? 1.4 : 1} />}
        <Burst f={f} at={320} x={BX} y={by} color={theme.sparkle} n={6} dist={150} />
        <Burst f={f} at={398} x={AX} y={A_TOP + 40} color={theme.sparkle} n={8} dist={180} />
        <FloatHearts f={f} at={444} x={c.x - 40} y={c.y - 120} color={theme.heart} spread={90} />
        <FloatHearts f={f} at={562} x={pose.x} y={pose.base - 300} color={theme.heart} spread={130} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_ELEVATOR.duration} />
      <Sound sfx={sfx} total={DRAFT_ELEVATOR.duration} />
    </Frame>
  );
};
