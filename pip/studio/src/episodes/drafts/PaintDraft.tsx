// ЧЕРНЕТКА pip-035 · Pip Paints Himself In · 20 с (600 кадрів)
// Піп фарбує підлогу й опиняється в кутку: до дверей лише мокра фарба.
// Хмарка показує на рулон паперу. Піп вирізає дві широкі підкладки й переходить, переставляючи їх.
// Папір лишає світлі сліди — Піп домальовує ще відбитки, і виходить навмисний візерунок.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_PAINT = {id: 'Draft1217Paint', key: 'pip-035', duration: 600};
export const COVER_PAINT = {frame: 110, title: 'PAINTED IN!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Last stripe!'},
  {from: 60, to: 240, text: 'Oops… wet paint!'},
  {from: 240, to: 420, text: 'Paper stepping stones!'},
  {from: 420, to: 600, text: 'A footprint path!'},
];

// ---------- кімната ----------
const WALL_Y = 1450; // лінія підлоги біля стіни
const PAINT_L = 340;
const PAINT_R = 790;
const DOOR = {x: 730, w: 180, top: 980};
const PAINT = '#5fb3a8';
const MARK = '#b9e2db';
const PAD_Y = GROUND + 8;
const START_X = 190;
const DOOR_X = 850;
const PADS = [420, 525, 630, 735]; // куди лягають підкладки по черзі (A, B, A, B)
const STEP_AT = [330, 366, 402, 438]; // Піп стає на PADS[i]
const STEP_LEN = 22;
const FINAL_HOP = 474; // з останньої підкладки на поріг
const EXTRA = [
  {x: 472, y: GROUND + 44, at: 512},
  {x: 577, y: GROUND - 22, at: 526},
  {x: 682, y: GROUND + 44, at: 540},
  {x: 787, y: GROUND - 22, at: 554},
  {x: 367, y: GROUND - 22, at: 574}, // останній — куди показує Хмарка
];

const sfx: Sfx[] = [
  [2, 'rustle.wav', 0.5],
  [22, 'drip.wav', 0.5],
  [40, 'tick.wav', 0.4],
  [62, 'whoosh.wav', 0.4],
  [84, 'drip.wav', 0.6],
  [92, 'boing.wav', 0.5],
  [124, 'drip.wav', 0.6],
  [132, 'boing.wav', 0.5],
  [160, 'sad.wav', 0.45],
  [180, 'whoosh.wav', 0.5],
  [214, 'puff.wav', 0.5],
  [222, 'twinkle.wav', 0.6],
  [256, 'rustle.wav', 0.6],
  [272, 'tick.wav', 0.7],
  [278, 'tick.wav', 0.7],
  [292, 'tick.wav', 0.7],
  [298, 'tick.wav', 0.7],
  [314, 'pat.wav', 0.6],
  ...STEP_AT.flatMap((a) => [[a + STEP_LEN - 2, 'pat.wav', 0.7] as Sfx, [a + STEP_LEN + 8, 'rustle.wav', 0.4] as Sfx]),
  [FINAL_HOP + 20, 'boing.wav', 0.6],
  [FINAL_HOP + 24, 'chime.wav', 0.5],
  ...EXTRA.map((e) => [e.at, 'pop.wav', 0.6] as Sfx),
  [568, 'puff.wav', 0.4],
  [576, 'twinkle.wav', 0.7],
];

const Room: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={WALL_Y} fill="#f6e7c8" />
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={i * 96 + 30} y={0} width={30} height={WALL_Y} fill="#efd9b0" opacity={0.6} />
    ))}
    {/* вікно */}
    <g filter="url(#paper)">
      <rect x={120} y={700} width={300} height={360} rx={10} fill="#ffffff" />
      <rect x={140} y={720} width={260} height={320} fill="#bfe3f5" />
    </g>
    <path d="M270,720 L270,1040 M140,880 L400,880" stroke="#ffffff" strokeWidth={14} />
    {/* двері */}
    <g filter="url(#paper)">
      <rect x={DOOR.x - 14} y={DOOR.top - 14} width={DOOR.w + 28} height={WALL_Y - DOOR.top + 14} fill="#c89b6d" />
      <rect x={DOOR.x} y={DOOR.top} width={DOOR.w} height={WALL_Y - DOOR.top} fill="#9bd0ea" />
    </g>
    <ellipse cx={DOOR.x + 60} cy={WALL_Y - 40} rx={70} ry={30} fill="#8fcf6b" />
    {/* плінтус і підлога */}
    <rect x={0} y={WALL_Y - 16} width={1080} height={20} fill="#d9b48a" />
    <g filter="url(#paper)">
      <rect x={0} y={WALL_Y} width={1080} height={470} fill="#e2c196" />
    </g>
    {[1540, 1640, 1760].map((y) => (
      <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#cfa979" strokeWidth={4} />
    ))}
  </g>
);

const Paint: React.FC<{f: number}> = ({f}) => {
  const left = lerp(f, [4, 26], [PAINT_L + 60, PAINT_L], Easing.out(Easing.cubic));
  return (
    <g>
      <rect x={left} y={WALL_Y} width={PAINT_R - left} height={470} fill={PAINT} />
      {/* блиски мокрої фарби */}
      {[
        [420, 1600],
        [540, 1700],
        [660, 1600],
        [740, 1780],
        [480, 1840],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={46} ry={8} fill="#ffffff" opacity={0.35 + 0.25 * Math.sin(f / 7 + i)} />
      ))}
    </g>
  );
};

const PadShape: React.FC<{x: number; y: number; color: string; s?: number}> = ({x, y, color, s = 1}) => (
  <g filter="url(#paper)">
    <ellipse cx={x} cy={y} rx={50 * s} ry={16 * s} fill={color} />
  </g>
);
const Roll: React.FC<{used: number}> = ({used}) => (
  <g filter="url(#paper)">
    <rect x={220} y={1600 + used * 10} width={110} height={56 - used * 10} rx={20} fill="#ffffff" />
    <ellipse cx={220} cy={1628 + used * 5} rx={13} ry={28 - used * 5} fill="#e8e3da" />
  </g>
);
const Brush: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-7} y={-150} width={14} height={150} rx={6} fill="#9b6b4a" />
    <rect x={-34} y={0} width={68} height={22} rx={4} fill="#b9b9c8" />
    <path d="M-34,22 L34,22 L30,62 L-30,62 Z" fill={PAINT} />
  </g>
);

// ---------- Піп ----------
const pipX = (f: number) => {
  let x = START_X;
  STEP_AT.forEach((a, i) => {
    const from = i === 0 ? START_X : PADS[i - 1];
    x += lerp(f, [a, a + STEP_LEN], [0, PADS[i] - from], Easing.inOut(Easing.quad));
  });
  x += lerp(f, [FINAL_HOP, FINAL_HOP + 20], [0, DOOR_X - PADS[3]], Easing.inOut(Easing.quad));
  // спроба дотягтися ногою
  x += Math.sin(Math.PI * lerp(f, [70, 100], [0, 1])) * 50 + Math.sin(Math.PI * lerp(f, [110, 140], [0, 1])) * 60;
  return x;
};
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const onPad = f >= STEP_AT[0] + STEP_LEN && f < FINAL_HOP + 20;
  const air = STEP_AT.reduce((s, a) => s + hop(f, a, a + STEP_LEN, 70), 0) + hop(f, FINAL_HOP, FINAL_HOP + 20, 110) + hop(f, 584, 598, 40) + (onPad ? 6 : 0);
  const sq = STEP_AT.reduce((s, a) => s + squash(f, a + STEP_LEN, 0.15), 0) + squash(f, FINAL_HOP + 20, 0.2);
  const br = wobble(f);
  const lean = Math.sin(Math.PI * lerp(f, [70, 100], [0, 1])) * 16 + Math.sin(Math.PI * lerp(f, [110, 140], [0, 1])) * 20;
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, 4];
  let armL = ARMS.down.armL;
  let armR: [number, number] = [150, -60];
  if (f < 30) {
    mood = 'determined';
    look = [14, 10];
  } else if (f < 60) {
    mood = f < 44 ? 'surprised' : 'scared';
    look = f < 44 ? [14, -6] : [-14, -6];
  } else if (f < 150) {
    mood = 'scared';
    look = [14, 10];
    armL = ARMS.up.armL;
  } else if (f < 214) {
    mood = 'sad';
    look = [6, 8];
  } else if (f < 240) {
    mood = 'surprised';
    look = [-14, 6];
  } else if (f < 320) {
    mood = 'determined';
    look = [-14, 10];
    armL = [-120, -80];
  } else if (f < FINAL_HOP + 20) {
    mood = 'determined';
    look = [14, 10];
    armL = [-90, -120];
  } else if (f < 560) {
    mood = 'happy';
    look = [-14, 10];
    armR = [140, -60];
    armL = [-170, -40];
  } else {
    mood = 'proud';
    look = [-14, -4];
    armL = ARMS.up.armL;
  }
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, shake: (f >= 96 && f < 104) || (f >= 136 && f < 144) ? Math.sin(f * 2) * 5 : 0, blink: [50, 200, 460, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 170, {damping: 14}, 30);
  let x = DOOR.x + DOOR.w / 2 + (1 - enter) * 30;
  let y = 1210 - enter * 60 + Math.sin(f / 9) * 8;
  // летить над фарбою до рулону, потім назад до дверей
  x += -lerp(f, [196, 214], [0, 520]) + lerp(f, [316, 340], [0, 470]);
  y += lerp(f, [196, 214], [0, 30]) - lerp(f, [316, 340], [0, 30]);
  let face: CloudFace = 'smile';
  if (f < 170) face = 'smile';
  else if (f < 214) face = 'worried';
  else if (f < 240) face = 'puff';
  else if (f >= 566 && f < 590) face = 'wink';
  else face = 'happy';
  return {x, y, face, o: lerp(f, [166, 180], [0, 1])};
};

// ---------- підкладки ----------
// A лягає на PADS[0], PADS[2]; B — на PADS[1], PADS[3]. Кожна знята підкладка лишає світлий слід.
type Spot = 'hand' | number; // число — x на підлозі
type Key = [number, Spot]; // з цього кадру підкладка прямує сюди (12 кадрів польоту)
const PAD_KEYS: Record<'A' | 'B', {born: number; keys: Key[]; dy: number}> = {
  A: {born: 272, dy: 0, keys: [[272, 'hand'], [304, PADS[0]], [STEP_AT[1] + STEP_LEN, PADS[2]], [FINAL_HOP - 16, 'hand'], [FINAL_HOP + 30, DOOR_X + 50]]},
  B: {born: 292, dy: -40, keys: [[292, 'hand'], [STEP_AT[0] + STEP_LEN, PADS[1]], [STEP_AT[2] + STEP_LEN, PADS[3]], [FINAL_HOP + 30, DOOR_X + 50]]},
};
const FLY = 12;
const padState = (f: number, which: 'A' | 'B', hand: {x: number; y: number}) => {
  const {born, keys, dy} = PAD_KEYS[which];
  if (f < born) return null;
  const at = (sp: Spot) => (sp === 'hand' ? {x: hand.x, y: hand.y + dy} : {x: sp, y: PAD_Y - (which === 'B' && sp === DOOR_X + 50 ? 12 : 0)});
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  const [t, to] = keys[i];
  const target = at(to);
  if (i === 0 || f >= t + FLY) return {...target, lying: to !== 'hand'};
  const from = at(keys[i - 1][1]);
  const k = lerp(f, [t, t + FLY], [0, 1], Easing.inOut(Easing.quad));
  return {x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k - Math.sin(k * Math.PI) * 100, lying: false};
};
// слід лишається там, звідки підкладку зняли
const marks = (f: number) =>
  (['A', 'B'] as const).flatMap((w) =>
    PAD_KEYS[w].keys
      .map((k, i, arr) => (typeof k[1] === 'number' && i + 1 < arr.length && f >= arr[i + 1][0] && k[1] < PAINT_R ? (k[1] as number) : null))
      .filter((x): x is number => x !== null),
  );

export const PaintDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const zoom = 1.06 + lerp(f, [0, 600], [0, 0.04]);
  const hR = {x: pose.x + (pose.armR ?? ARMS.down.armR)[0], y: pose.base + (pose.armR ?? ARMS.down.armR)[1]};
  const hL = {x: pose.x + (pose.armL ?? ARMS.down.armL)[0], y: pose.base + (pose.armL ?? ARMS.down.armL)[1]};
  // пензель: на початку фарбує останню смугу, далі в правій руці; у фіналі — домальовує відбитки
  const strokeK = f < 26 ? Math.sin((f / 26) * Math.PI * 2) : 0;
  const brushRot = f < 30 ? -150 + strokeK * 10 : f >= FINAL_HOP + 30 && f < 560 ? -110 + Math.sin(f / 3) * 8 : -150;
  const brushAt = f >= FINAL_HOP + 30 && f < 560 ? {x: hL.x, y: hL.y} : {x: hR.x, y: hR.y};
  const pA = padState(f, 'A', hL);
  const pB = padState(f, 'B', hL);
  const pointK = f >= 562 && f < 590 ? 1 : 0;
  return (
    <Frame bg="#f6e7c8">
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]} skyOverride={<Room />}>
        <Paint f={f} />
        {marks(f).map((x) => (
          <PadShape key={x} x={x} y={PAD_Y} color={MARK} />
        ))}
        {EXTRA.map((e, i) => (f >= e.at ? <PadShape key={i} x={e.x} y={e.y} color={MARK} s={0.6 * springAt(f, e.at, {damping: 10}, 12)} /> : null))}
                {pA?.lying && <PadShape x={pA.x} y={pA.y} color="#ffffff" />}
        {pB?.lying && <PadShape x={pB.x} y={pB.y} color="#ffffff" />}
        <ellipse cx={pose.x} cy={GROUND + 10} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Brush x={brushAt.x} y={brushAt.y} rot={brushRot} />
        <Roll used={lerp(f, [266, 300], [0, 1])} />
        {pA && !pA.lying && <PadShape x={pA.x} y={pA.y} color="#ffffff" />}
        {pB && !pB.lying && <PadShape x={pB.x} y={pB.y} color="#ffffff" />}
        {f >= 214 && f < 246 && <Star x={275} y={1560} s={1.4 * Math.sin(((f - 214) / 32) * Math.PI)} color={theme.sparkle} />}
        {pointK > 0 && <Star x={EXTRA[4].x} y={EXTRA[4].y - 60} s={1.1} color={theme.sparkle} />}
        <g opacity={c.o}>
          <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.8} puff={f >= 214 && f < 240 ? 0.5 : 0} />
        </g>
        <Burst f={f} at={FINAL_HOP + 22} x={DOOR_X} y={GROUND - 260} color={theme.sparkle} n={8} dist={200} />
        <FloatHearts f={f} at={582} x={(pose.x + c.x) / 2} y={GROUND - 480} color={theme.heart} spread={140} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_PAINT.duration} />
      <Sound sfx={sfx} total={DRAFT_PAINT.duration} />
    </Frame>
  );
};
