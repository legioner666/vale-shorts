// ЧЕРНЕТКА pip-038 · The Crooked Cracker · 20 с (600 кадрів)
// Піп ламає довгий крекер — Хмарці майже цілий, Піпові лише кутик. Обмін тарілками нічого не змінює.
// Піп кладе шматки поруч, вирівнює краї й відламує зайве від більшого, щоб додати до меншого.
// Дві рівні порції — обоє хрумкають одночасно.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_CRACKER = {id: 'Draft1218Cracker', key: 'pip-038', duration: 600};
export const COVER_CRACKER = {frame: 196, title: 'NOT FAIR!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Share the cracker!'},
  {from: 60, to: 240, text: 'Swap? Still not fair!'},
  {from: 240, to: 420, text: 'Line up the edges!'},
  {from: 420, to: 600, text: 'Crunch together!'},
];

const sfx: Sfx[] = [
  [6, 'rustle.wav', 0.4],
  [24, 'pop.wav', 0.9],
  [24, 'tick.wav', 0.7],
  [44, 'pat.wav', 0.5],
  [52, 'pat.wav', 0.6],
  [70, 'sad.wav', 0.4],
  [96, 'whoosh.wav', 0.5],
  [146, 'pat.wav', 0.6],
  [176, 'tick.wav', 0.4],
  [196, 'tick.wav', 0.4],
  [214, 'sad.wav', 0.4],
  [250, 'whoosh.wav', 0.4],
  [282, 'pat.wav', 0.5],
  [302, 'pat.wav', 0.5],
  [316, 'twinkle.wav', 0.4],
  [340, 'pop.wav', 0.9],
  [340, 'tick.wav', 0.7],
  [380, 'pat.wav', 0.6],
  [392, 'chime.wav', 0.6],
  [430, 'whoosh.wav', 0.4],
  [452, 'pat.wav', 0.5],
  [480, 'pop.wav', 0.8],
  [480, 'tick.wav', 0.8],
  [526, 'pop.wav', 0.8],
  [526, 'tick.wav', 0.8],
  [556, 'twinkle.wav', 0.6],
];

// ---------- стіл (вигляд трохи згори) ----------
const BACK_Y = 1300;
const FRONT_Y = 1408;
const PLATE_Y = 1360;
const PLATE_L = 480; // тарілка Піпа
const PLATE_R = 790; // тарілка Хмарки
const PIP_X = 300;
const LINE_X = 440; // лівий край вирівнювання
const ROW_BACK = 1330;
const ROW_FRONT = 1382;

const Table: React.FC = () => (
  <g filter="url(#paper)">
    <path d={`M320,${BACK_Y} L960,${BACK_Y} L1010,${FRONT_Y} L270,${FRONT_Y} Z`} fill="#c99a6b" />
    <rect x={270} y={FRONT_Y} width={740} height={28} fill="#9b6b4a" />
    <rect x={300} y={FRONT_Y + 28} width={26} height={GROUND - FRONT_Y - 18} fill="#8c5f3d" />
    <rect x={954} y={FRONT_Y + 28} width={26} height={GROUND - FRONT_Y - 18} fill="#8c5f3d" />
  </g>
);
const Plate: React.FC<{x: number; y: number; rim: string}> = ({x, y, rim}) => (
  <g filter="url(#paper)">
    <ellipse cx={x} cy={y} rx={118} ry={36} fill={rim} />
    <ellipse cx={x} cy={y} rx={92} ry={26} fill="#fbf7ef" />
  </g>
);
// шматок крекера: x — лівий край, w — ширина
const Cracker: React.FC<{x: number; y: number; w: number; rot?: number}> = ({x, y, w, rot = 0}) =>
  w <= 0 ? null : (
    <g transform={`rotate(${rot} ${x + w / 2} ${y})`}>
      <g filter="url(#paper)">
        <rect x={x} y={y - 24} width={w} height={48} rx={5} fill="#e9b96e" />
      </g>
      {Array.from({length: Math.max(0, Math.floor((w - 14) / 26))}, (_, k) => (
        <circle key={k} cx={x + 20 + k * 26} cy={y + (k % 2 ? 8 : -8)} r={4} fill="#c98f45" />
      ))}
    </g>
  );

// ---------- тарілки: обмін ----------
const swap = (f: number) => lerp(f, [96, 146], [0, 1], Easing.inOut(Easing.cubic));
const plateA = (f: number) => {
  const k = swap(f); // тарілка, що спершу стоїть перед Піпом
  return {x: PLATE_L + (PLATE_R - PLATE_L) * k, y: PLATE_Y - hop(f, 96, 146, 90)};
};
const plateB = (f: number) => {
  const k = swap(f);
  return {x: PLATE_R + (PLATE_L - PLATE_R) * k, y: PLATE_Y + hop(f, 96, 146, 20)};
};

// ---------- шматки ----------
// великий: 220 → 130 після відламування; малий: 40; відламок: 90
type P = {x: number; y: number; w: number; rot: number};
const BIG_W = 220;
const SMALL_W = 40;
const CUT = 90;
const mix = (a: P, b: P, k: number): P => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, rot: a.rot + (b.rot - a.rot) * k});
const pieces = (f: number) => {
  const pa = plateA(f);
  const pb = plateB(f);
  const held = {x: 340, y: 1270};
  const bites = (f >= 480 ? 1 : 0) + (f >= 526 ? 1 : 0);
  // великий шматок (ліва частина цілого крекера)
  let big: P = {x: held.x, y: held.y, w: BIG_W, rot: 0};
  let small: P = {x: held.x + BIG_W + 2, y: held.y, w: SMALL_W, rot: 0};
  let cut: P | null = null;
  if (f >= 24) {
    big = mix({x: held.x, y: held.y, w: BIG_W, rot: 0}, {x: pb.x - BIG_W / 2, y: pb.y - 8, w: BIG_W, rot: -4}, lerp(f, [26, 50], [0, 1], Easing.in(Easing.quad)));
    small = mix({x: held.x + BIG_W + 6, y: held.y, w: SMALL_W, rot: 20}, {x: pa.x - SMALL_W / 2, y: pa.y - 8, w: SMALL_W, rot: 8}, lerp(f, [26, 42], [0, 1], Easing.in(Easing.quad)));
    big.y -= hop(f, 26, 50, 60);
  }
  if (f >= 96) {
    big = {x: pb.x - BIG_W / 2, y: pb.y - 8, w: BIG_W, rot: -4};
    small = {x: pa.x - SMALL_W / 2, y: pa.y - 8, w: SMALL_W, rot: 8};
  }
  if (f >= 250) {
    big = mix(big, {x: LINE_X, y: ROW_BACK, w: BIG_W, rot: 0}, lerp(f, [250, 282], [0, 1]));
    small = mix(small, {x: LINE_X, y: ROW_FRONT, w: SMALL_W, rot: 0}, lerp(f, [272, 302], [0, 1]));
  }
  if (f >= 340) {
    // відламок 90 від правого краю великого переходить у передній ряд
    big = {x: LINE_X, y: ROW_BACK, w: BIG_W - CUT, rot: 0};
    const k = lerp(f, [344, 380], [0, 1]);
    cut = mix({x: LINE_X + BIG_W - CUT + 6, y: ROW_BACK, w: CUT, rot: 6}, {x: LINE_X + SMALL_W + 2, y: ROW_FRONT, w: CUT, rot: 0}, k);
    cut.y -= hop(f, 344, 380, 70);
  }
  if (f >= 420) {
    // порції повертаються на тарілки: задній ряд — Хмарці (тарілка A тепер праворуч), передній — Піпу
    const k = lerp(f, [424, 452], [0, 1]);
    const toCloud = {x: pa.x - 65, y: pa.y - 8, w: 130, rot: 0};
    const toPip = {x: pb.x - 65, y: pb.y - 8, w: 40, rot: 0};
    big = mix({x: LINE_X, y: ROW_BACK, w: 130, rot: 0}, toCloud, k);
    small = mix({x: LINE_X, y: ROW_FRONT, w: SMALL_W, rot: 0}, toPip, k);
    cut = mix({x: LINE_X + SMALL_W + 2, y: ROW_FRONT, w: CUT, rot: 0}, {x: pb.x - 65 + 42, y: pb.y - 8, w: CUT, rot: 0}, k);
    // укуси: обидва однаково
    if (bites >= 1) {
      big = {...big, w: 130 - 50 * bites, x: big.x + 50 * bites};
      const eaten = 50 * bites;
      const sW = Math.max(0, SMALL_W - eaten);
      small = {...small, w: sW};
      cut = {...cut, w: CUT - Math.max(0, eaten - SMALL_W), x: cut.x + Math.max(0, eaten - SMALL_W)};
    }
  }
  return {big, small, cut};
};

// ---------- Піп ----------
const pipPose = (f: number): PipPose => {
  const air = hop(f, 392, 410, 50) + hop(f, 548, 566, 70);
  const sq = squash(f, 410, 0.2) + squash(f, 566, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -6];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  const base = GROUND - air;
  if (f < 26) {
    // тримає крекер обома руками
    armL = [420 - PIP_X, 1270 - base];
    armR = [530 - PIP_X, 1270 - base];
    mood = f < 20 ? 'determined' : 'surprised';
  } else if (f < 96) {
    mood = f < 60 ? 'surprised' : 'sad';
    look = [16, 10];
  } else if (f < 160) {
    mood = 'wow';
    look = [16, -4];
  } else if (f < 236) {
    mood = 'sad';
    look = [Math.sin(f / 8) > 0 ? 16 : 6, 8];
  } else if (f < 340) {
    mood = 'determined';
    look = [16, 8];
    const k = lerp(f, [244, 254], [0, 1]) * lerp(f, [304, 316], [1, 0]);
    armR = [ARMS.down.armR[0] + (LINE_X + 40 - PIP_X - ARMS.down.armR[0]) * k, ARMS.down.armR[1] + (ROW_FRONT - base - ARMS.down.armR[1]) * k];
    if (f >= 316) {
      const k2 = lerp(f, [316, 334], [0, 1]);
      armR = [ARMS.down.armR[0] + (LINE_X + 150 - PIP_X - ARMS.down.armR[0]) * k2, ARMS.down.armR[1] + (ROW_BACK - base - ARMS.down.armR[1]) * k2];
    }
  } else if (f < 392) {
    mood = 'determined';
    look = [16, 8];
    const k = lerp(f, [380, 392], [1, 0]);
    armR = [ARMS.down.armR[0] + (LINE_X + 150 - PIP_X - ARMS.down.armR[0]) * k, ARMS.down.armR[1] + (ROW_BACK - base - ARMS.down.armR[1]) * k];
  } else if (f < 420) mood = 'proud';
  else if (f < 470) mood = 'happy';
  else if (f < 540) {
    mood = (f >= 480 && f < 490) || (f >= 526 && f < 536) ? 'joy' : 'happy';
    armR = [R + 10, -R * 1.2];
  } else mood = 'joy';
  return {x: PIP_X, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [84, 230, 436, 592].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 0, {damping: 14}, 30);
  const shake = f >= 170 && f < 230 ? Math.sin((f - 170) / 3) * 22 : 0;
  const x = 1150 - enter * 300 + shake - hop(f, 96, 146, 80);
  const y = 1120 + Math.sin(f / 9) * 10;
  let face: CloudFace = 'smile';
  if (f >= 40 && f < 96) face = 'worried';
  else if (f >= 96 && f < 150) face = 'puff';
  else if (f >= 150 && f < 240) face = 'worried';
  else if (f >= 380 && f < 420) face = 'happy';
  else if ((f >= 480 && f < 490) || (f >= 526 && f < 536)) face = 'happy';
  else if (f >= 540) face = 'happy';
  return {x, y, face};
};

export const CrackerDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const pa = plateA(f);
  const pb = plateB(f);
  const {big, small, cut} = pieces(f);
  const zoom = 1.25 + lerp(f, [240, 330], [0, 0.08]) * lerp(f, [400, 440], [1, 0]);
  const guide = lerp(f, [306, 320], [0, 1]) * lerp(f, [340, 350], [1, 0]);
  const guideR = lerp(f, [384, 392], [0, 1]) * lerp(f, [412, 420], [1, 0]);
  const crumbs = (at: number, x: number, y: number) =>
    f >= at && f < at + 18
      ? [-1, -0.5, 0, 0.5, 1].map((k, i) => <rect key={`${at}-${i}`} x={x + k * 60 * ((f - at) / 18)} y={y + ((f - at) / 18) ** 2 * 90 - 20} width={12} height={10} fill="#c98f45" transform={`rotate(${k * 40} ${x} ${y})`} />)
      : null;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[590, 1400]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[120, 1000]} />
        <Table />
        <Plate x={pa.x} y={pa.y} rim="#7fb3d5" />
        <Plate x={pb.x} y={pb.y} rim="#e07a7a" />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Cracker {...big} />
        <Cracker {...small} />
        {cut && <Cracker {...cut} />}
        {/* лінії вирівнювання */}
        {guide > 0 && (
          <g opacity={guide}>
            <path d={`M${LINE_X - 2},${ROW_BACK - 44} L${LINE_X - 2},${ROW_FRONT + 40}`} stroke="#3a2e2a" strokeWidth={6} strokeDasharray="14 12" />
            <path d={`M${LINE_X + BIG_W - CUT},${ROW_BACK - 44} L${LINE_X + BIG_W - CUT},${ROW_FRONT + 40}`} stroke="#e56b8a" strokeWidth={6} strokeDasharray="14 12" />
          </g>
        )}
        {guideR > 0 && (
          <g opacity={guideR}>
            <path d={`M${LINE_X - 2},${ROW_BACK - 44} L${LINE_X - 2},${ROW_FRONT + 40}`} stroke="#7cbf5a" strokeWidth={8} strokeDasharray="14 12" />
            <path d={`M${LINE_X + 132},${ROW_BACK - 44} L${LINE_X + 132},${ROW_FRONT + 40}`} stroke="#7cbf5a" strokeWidth={8} strokeDasharray="14 12" />
          </g>
        )}
        {crumbs(24, 340 + BIG_W, 1270)}
        {crumbs(340, LINE_X + BIG_W - CUT, ROW_BACK)}
        {crumbs(480, pa.x, pa.y - 30)}
        {crumbs(480, pb.x, pb.y - 30)}
        {crumbs(526, pa.x, pa.y - 30)}
        {crumbs(526, pb.x, pb.y - 30)}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.8} puff={f >= 96 && f < 150 ? 0.4 : 0} />
        <Burst f={f} at={390} x={LINE_X + 65} y={(ROW_BACK + ROW_FRONT) / 2} color={theme.sparkle} n={8} dist={200} />
        <FloatHearts f={f} at={548} x={560} y={1060} color={theme.heart} spread={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_CRACKER.duration} />
      <Sound sfx={sfx} total={DRAFT_CRACKER.duration} />
    </Frame>
  );
};
