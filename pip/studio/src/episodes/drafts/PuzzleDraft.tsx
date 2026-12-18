// ЧЕРНЕТКА pip-033 · The Missing Puzzle Piece · 20 с (600 кадрів)
// У картинці з повітряним замком бракує трикутного даху. Перший трикутник вискакує.
// Хмарка піднімає картинку до сонця: у прорізі видно маленький виступ. Такий виступ є лише
// на другому шматочку. Невикористаний трикутник стає підставкою для готової картинки.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, Sun, wobble} from '../../lib/kit';

export const DRAFT_PUZZLE = {id: 'Draft1217Puzzle', key: 'pip-033', duration: 600};
export const COVER_PUZZLE = {frame: 300, title: 'WHICH PIECE?', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'One piece missing!'},
  {from: 60, to: 240, text: 'It keeps popping out!'},
  {from: 240, to: 420, text: 'Look at the shape'},
  {from: 420, to: 600, text: 'Perfect fit!'},
];
const sfx: Sfx[] = [
  [6, 'twinkle.wav', 0.4],
  [70, 'pop.wav', 0.6],
  [96, 'whoosh.wav', 0.4],
  [118, 'pat.wav', 0.7],
  [128, 'tick.wav', 0.5],
  [136, 'tick.wav', 0.5],
  [146, 'boing.wav', 0.9],
  [166, 'thud.wav', 0.6],
  [184, 'sad.wav', 0.4],
  [210, 'whoosh.wav', 0.4],
  [252, 'whoosh.wav', 0.5],
  [282, 'chime.wav', 0.5],
  [300, 'twinkle.wav', 0.6],
  [340, 'whoosh.wav', 0.4],
  [362, 'twinkle.wav', 0.6],
  [380, 'pop.wav', 0.6],
  [396, 'whoosh.wav', 0.4],
  [420, 'pat.wav', 0.9],
  [422, 'chime.wav', 0.7],
  [470, 'pop.wav', 0.5],
  [494, 'pat.wav', 0.7],
  [504, 'twinkle.wav', 0.6],
  [520, 'boing.wav', 0.4],
];

// ---------- геометрія ----------
const TABLE_Y = 1350;
const BOARD = {x: 420, w: 460, h: 380}; // центр по x, низ стоїть на столі
const HOLE = {x: 420, top: 1040, base: 1110, half: 52}; // трикутний проріз даху середньої вежі
const KNOB = {dx: 24, r: 18}; // виступ униз на основі трикутника
const SUN: [number, number] = [860, 600];
const PIECE_A0: [number, number] = [740, TABLE_Y];
const PIECE_B0: [number, number] = [880, TABLE_Y];

// шматочок у локальних координатах: (0,0) — середина основи
const piecePath = (knob: boolean) => {
  const h = HOLE.base - HOLE.top;
  if (!knob) return `M${-HOLE.half},0 L${HOLE.half},0 L0,${-h} Z`;
  return `M${-HOLE.half},0 L${KNOB.dx - KNOB.r},0 A${KNOB.r},${KNOB.r} 0 0 0 ${KNOB.dx + KNOB.r},0 L${HOLE.half},0 L0,${-h} Z`;
};

const Piece: React.FC<{x: number; y: number; rot: number; knob: boolean; glow?: number}> = ({x, y, rot, knob, glow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow > 0 && <path d={piecePath(knob)} fill="none" stroke={theme.sparkle} strokeWidth={18} opacity={glow} strokeLinejoin="round" />}
    <g filter="url(#paper)">
      <path d={piecePath(knob)} fill="#d1495b" />
    </g>
    <path d={piecePath(knob)} fill="none" stroke="#a83445" strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const Castle: React.FC = () => (
  <g filter="url(#paper)">
    <rect x={300} y={1180} width={240} height={150} fill="#f2f2f7" />
    <rect x={262} y={1100} width={70} height={230} fill="#e4e6f2" />
    <rect x={508} y={1100} width={70} height={230} fill="#e4e6f2" />
    <path d="M262,1100 L297,1040 L332,1100 Z" fill="#6c8ebf" />
    <path d="M508,1100 L543,1040 L578,1100 Z" fill="#6c8ebf" />
    <rect x={378} y={1110} width={84} height={220} fill="#eceef8" />
    <path d="M394,1330 L394,1280 Q420,1250 446,1280 L446,1330 Z" fill="#9b6b4a" />
  </g>
);
// хмарки-основа «повітряного» замку
const CastleClouds: React.FC = () => (
  <g fill="#ffffff">
    {[
      [260, 1320, 50],
      [330, 1330, 60],
      [420, 1325, 64],
      [510, 1330, 58],
      [580, 1320, 48],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} />
    ))}
  </g>
);

// Картинка: дошка з замком і прорізом. lift — піднята до сонця, tilt — нахил на підставці.
const Board: React.FC<{lift: number; tilt: number; filled: boolean; light: number}> = ({lift, tilt, filled, light}) => {
  const top = TABLE_Y - BOARD.h;
  const left = BOARD.x - BOARD.w / 2;
  return (
    <g transform={`translate(0 ${-lift}) rotate(${tilt} ${left} ${TABLE_Y})`}>
      <g filter="url(#paper)">
        <rect x={left - 14} y={top - 14} width={BOARD.w + 28} height={BOARD.h + 28} rx={10} fill="#b5835a" />
        <rect x={left} y={top} width={BOARD.w} height={BOARD.h} fill="#bfe3f5" />
      </g>
      <clipPath id="boardClip">
        <rect x={left} y={top} width={BOARD.w} height={BOARD.h} />
      </clipPath>
      <g clipPath="url(#boardClip)">
        <CastleClouds />
        <Castle />
      </g>
      {/* проріз */}
      {!filled && (
        <g transform={`translate(${HOLE.x} ${HOLE.base})`}>
          <path d={piecePath(true)} fill={light > 0 ? '#fff6c9' : '#5a4a42'} />
          {light > 0 && <path d={piecePath(true)} fill="none" stroke="#f6c85f" strokeWidth={14} opacity={light} strokeLinejoin="round" />}
        </g>
      )}
      {filled && <Piece x={HOLE.x} y={HOLE.base} rot={0} knob />}
    </g>
  );
};

const Table: React.FC = () => (
  <g filter="url(#paper)">
    <rect x={110} y={TABLE_Y} width={880} height={28} rx={6} fill="#b5835a" />
    <rect x={150} y={TABLE_Y + 28} width={28} height={GROUND - TABLE_Y - 18} fill="#8c5f3d" />
    <rect x={920} y={TABLE_Y + 28} width={28} height={GROUND - TABLE_Y - 18} fill="#8c5f3d" />
  </g>
);

// ---------- Піп ----------
const pipX = (f: number) =>
  640 + lerp(f, [60, 74], [0, 100]) - lerp(f, [84, 104], [0, 140]) + lerp(f, [366, 384], [0, 280]) - lerp(f, [392, 408], [0, 280]) + lerp(f, [452, 470], [0, 260]);
const walking = (f: number) => (f >= 60 && f < 74) || (f >= 84 && f < 104) || (f >= 366 && f < 384) || (f >= 392 && f < 408) || (f >= 452 && f < 470);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const air = (walking(f) ? Math.abs(Math.sin(f / 4)) * 14 : 0) + hop(f, 104, 136, 220) + hop(f, 408, 440, 220) + hop(f, 520, 538, 100) + hop(f, 570, 584, 40);
  const sq = squash(f, 104, 0.15) + squash(f, 137, 0.2) + squash(f, 441, 0.2) + squash(f, 539, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [-12, -14];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  if (f < 60) {
    mood = f < 30 ? 'surprised' : 'happy';
    look = f < 30 ? [-14, -16] : [14, 0];
  } else if (f < 140) {
    mood = 'determined';
    look = f < 84 ? [14, 6] : [-8, -16];
    if (f >= 70) {
      armL = ARMS.hold.armL;
      armR = ARMS.hold.armR;
    }
    if (f >= 104) {
      armL = [HOLE.x - 20 - x, HOLE.base - 30 - (GROUND - air)];
      armR = ARMS.down.armR;
    }
  } else if (f < 176) {
    mood = f < 160 ? 'surprised' : 'sad';
    look = [0, -16];
  } else if (f < 250) {
    mood = 'sad';
    look = [6, 6];
  } else if (f < 360) {
    mood = f < 290 ? 'surprised' : 'wow';
    look = [-6, -16];
  } else if (f < 440) {
    mood = 'determined';
    look = f < 384 ? [14, 6] : [-8, -16];
    if (f >= 380) {
      armL = ARMS.hold.armL;
      armR = ARMS.hold.armR;
    }
    if (f >= 408) {
      armL = [HOLE.x - 20 - x, HOLE.base - 30 - (GROUND - air)];
      armR = ARMS.down.armR;
    }
  } else if (f < 500) {
    mood = 'happy';
    look = [14, 6];
    look = [-14, 6];
    if (f >= 468) armL = [-150, -60];
  } else if (f < 545) {
    mood = 'joy';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else {
    mood = 'proud';
    look = [-12, -10];
  }
  return {x, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [46, 230, 446, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 196, {damping: 14}, 30);
  let x = 1350 - enter * 520;
  let y = 760 + Math.sin(f / 9) * 10;
  // підлітає до картинки й піднімає її до сонця
  const up = lerp(f, [250, 280], [0, 1], Easing.inOut(Easing.cubic)) * lerp(f, [336, 360], [1, 0], Easing.inOut(Easing.cubic));
  x += lerp(f, [236, 256], [0, -400]) + lerp(f, [340, 362], [0, 400]);
  y += lerp(f, [236, 256], [0, 50]) - up * 220;
  let face: CloudFace = 'smile';
  if (f < 236) face = 'worried';
  else if (f < 280) face = 'puff';
  else if (f >= 556 && f < 586) face = 'wink';
  else face = 'happy';
  return {x, y, face, up};
};

// ---------- шматочки ----------
const H = HOLE.base - HOLE.top;
const A_REST = 760;
const handOf = (p: PipPose, arm: 'L' | 'R' = 'L') => {
  const a = (arm === 'L' ? p.armL : p.armR) ?? ARMS.down.armL;
  return {x: p.x + a[0], y: p.base + a[1]};
};
const pieceA = (f: number, p: PipPose) => {
  if (f < 70) return {x: PIECE_A0[0], y: PIECE_A0[1], rot: 0};
  if (f < 118) {
    const h = handOf(p);
    return {x: h.x + (f >= 104 ? 20 : 0), y: h.y + (f >= 104 ? 30 : 20), rot: 0};
  }
  if (f < 146) {
    // у прорізі, але хитається (немає виступу)
    const w = Math.sin((f - 118) / 1.6) * 10 * lerp(f, [118, 146], [0.4, 1]);
    return {x: HOLE.x, y: HOLE.base, rot: w};
  }
  if (f < 168) {
    // вискакує й падає на стіл догори дриґом
    const k = (f - 146) / 22;
    return {x: HOLE.x + k * (A_REST - HOLE.x), y: HOLE.base - Math.sin(k * Math.PI) * 160 + k * (TABLE_Y - H - HOLE.base), rot: k * 180};
  }
  if (f < 470) return {x: A_REST, y: TABLE_Y - H, rot: 180};
  if (f < 494) {
    // Піп ставить невикористаний трикутник під правий край картинки
    const k = lerp(f, [470, 494], [0, 1], Easing.inOut(Easing.cubic));
    return {x: A_REST + k * (BOARD.x + BOARD.w / 2 - 10 - A_REST), y: TABLE_Y - H * (1 - k) - Math.sin(k * Math.PI) * 120, rot: 180 + k * 180};
  }
  return {x: BOARD.x + BOARD.w / 2 - 10, y: TABLE_Y, rot: 360};
};
const pieceB = (f: number, p: PipPose) => {
  if (f < 380) return {x: PIECE_B0[0], y: PIECE_B0[1] - H, rot: 180};
  if (f < 420) {
    const h = handOf(p);
    return {x: h.x + (f >= 408 ? 20 : 0), y: h.y + (f >= 408 ? 30 : 20), rot: lerp(f, [384, 404], [180, 360])};
  }
  return null; // уже в картинці
};

export const PuzzleDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const a = pieceA(f, pose);
  const b = pieceB(f, pose);
  const filled = f >= 420;
  const light = lerp(f, [276, 290], [0, 1]) * lerp(f, [334, 346], [1, 0]);
  const tilt = lerp(f, [492, 506], [0, -7], Easing.out(Easing.back(2)));
  const zk = lerp(f, [282, 296], [0, 1], Easing.inOut(Easing.cubic)) * lerp(f, [330, 344], [1, 0], Easing.inOut(Easing.cubic));
  const zoom = 1.05 + lerp(f, [0, 600], [0, 0.04]) + zk * 0.7;
  const pivot: [number, number] = [540 + (HOLE.x - 540) * zk, 1450 + (HOLE.base - 220 - 1450) * zk];
  const glowB = f >= 356 && f < 384 ? Math.sin(((f - 356) / 28) * Math.PI) : 0;
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={pivot}>
        <Sun theme={theme} x={SUN[0]} y={SUN[1]} f={f} scale={0.8} />
        {/* промені крізь проріз */}
        {light > 0 && (
          <path d={`M${SUN[0] - 50},${SUN[1] + 40} L${HOLE.x - 60},${HOLE.base - c.up * 220} L${HOLE.x + 60},${HOLE.base - c.up * 220} L${SUN[0] + 50},${SUN[1] + 40} Z`} fill="#fff3b0" opacity={0.45 * light} />
        )}
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[90, 620, 1000]} />
        <Table />
        <Board lift={c.up * 220} tilt={tilt} filled={filled} light={light} />
        <Piece x={a.x} y={a.y} rot={a.rot} knob={false} />
        {b && <Piece x={b.x} y={b.y} rot={b.rot} knob glow={glowB} />}
        <Burst f={f} at={420} x={HOLE.x} y={HOLE.top} color={theme.sparkle} n={9} dist={230} />
        {f >= 430 && f < 600 && [0, 1].map((i) => <Star key={i} x={HOLE.x + (i ? 130 : -130)} y={HOLE.top - 30 + Math.sin(f / 6 + i) * 10} s={0.7} color={theme.sparkle} o={lerp(f, [430, 440], [0, 1])} />)}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={1.0} puff={f >= 256 && f < 280 ? 0.5 : 0} />
        <FloatHearts f={f} at={520} x={BOARD.x + 60} y={TABLE_Y - 520} color={theme.heart} spread={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_PUZZLE.duration} />
      <Sound sfx={sfx} total={DRAFT_PUZZLE.duration} />
    </Frame>
  );
};
