// pip-022 · The Hiccup Drum · 20 с (600 кадрів) — ЧЕРНЕТКА на перегляд власнику
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Tree, wobble} from '../lib/kit';

export const EP022 = {id: 'Pip022', key: 'pip-022', duration: 600};
export const COVER022 = {frame: 144, title: 'HIC! HIC! HIC!', sub: 'Pip & Cloud'};

const theme = paper();

// лавка
const BT = 1372; // верх дошки
const PL = 290;
const PR = 760;
const LEG = [430, 690];
const SEAT = 440; // місце Піпа
const CLOUD_X = 650;
const DRUM = {x: 335, w: 92, h: 96};
const CUSH = 38; // висота подушки

// гикавка Хмарки
const HIC = [6, 40, 120, 165, 195, 300, 324, 348, 372, 396, 420, 444, 468, 525];
const DRUM_ON = 262;
const caps: Cap[] = [
  {from: 0, to: 100, text: 'Cloud has the hiccups!'},
  {from: 100, to: 220, text: "A pillow won't help…"},
  {from: 220, to: 300, text: 'Idea! A drum!'},
  {from: 300, to: 480, text: 'Hic… BOOM! Hic… BOOM!'},
  {from: 480, to: 600, text: 'Best band ever!'},
];
const sfx: Sfx[] = [
  ...HIC.map((h) => [h, 'pop.wav', h === 525 ? 0.45 : 0.8] as Sfx),
  ...HIC.filter((h) => h < 300 && h !== 525).map((h) => [h + 10, 'pat.wav', 0.55] as Sfx),
  ...HIC.filter((h) => h >= 300 && h < 500).map((h) => [h + 10, 'thud.wav', 1.0] as Sfx),
  ...HIC.filter((h) => h >= 300 && h < 500).map((h) => [h + 22, 'pat.wav', 0.5] as Sfx),
  [12, 'boing.wav', 0.5],
  [46, 'boing.wav', 0.5],
  [80, 'pop.wav', 0.6],
  [96, 'rustle.wav', 0.5],
  [126, 'boing.wav', 0.7],
  [150, 'thud.wav', 0.4],
  [204, 'sad.wav', 0.45],
  [222, 'chime.wav', 0.4],
  [232, 'pop.wav', 0.6],
  [240, 'whoosh.wav', 0.4],
  [DRUM_ON, 'thud.wav', 0.5],
  [282, 'pluck.wav', 0.5],
  [474, 'whoosh.wav', 0.4],
  [496, 'pop.wav', 0.5],
  [531, 'boing.wav', 0.4],
  [546, 'twinkle.wav', 0.6],
  [550, 'chime.wav', 0.5],
];

const lastHic = (f: number) => {
  let h = -999;
  for (const x of HIC) if (x <= f) h = x;
  return h;
};
const benchJump = (f: number) => HIC.reduce((s, h) => s + hop(f, h, h + 10, h === 525 ? 12 : 26), 0);
const benchTilt = (f: number) => {
  if (f < DRUM_ON) return 0;
  const h = lastHic(f);
  if (h < 300 || h >= 500) return 0;
  const d = f - (h + 10);
  return d < 0 || d > 8 ? 0 : -2.6 * (1 - d / 8);
};
const drumHit = (f: number) => {
  const h = lastHic(f);
  if (h < 300 || h >= 500) return 0;
  const d = f - (h + 10);
  return d < 0 || d > 8 ? 0 : 1 - d / 8;
};

const Bench: React.FC<{f: number}> = ({f}) => {
  const jy = -benchJump(f);
  const tilt = benchTilt(f);
  return (
    <g transform={`translate(0 ${jy}) rotate(${tilt} ${LEG[1]} ${BT})`} filter="url(#paper)">
      {LEG.map((x) => (
        <rect key={x} x={x - 16} y={BT + 20} width={32} height={GROUND - BT - 14} fill="#9b6b4a" />
      ))}
      <rect x={PL} y={BT} width={PR - PL} height={36} rx={6} fill="#c08a5a" />
      <rect x={PL} y={BT + 26} width={PR - PL} height={10} rx={4} fill="#a87448" />
    </g>
  );
};

const Drum: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => {
  const hit = drumHit(f);
  const sq = 1 - hit * 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + hit * 0.06)} ${s * sq})`} filter="url(#paper)">
      <rect x={-DRUM.w / 2} y={-DRUM.h} width={DRUM.w} height={DRUM.h} rx={8} fill="#d1495b" />
      <path d={`M${-DRUM.w / 2},${-DRUM.h + 12} L${-DRUM.w / 4},-12 L0,${-DRUM.h + 12} L${DRUM.w / 4},-12 L${DRUM.w / 2},${-DRUM.h + 12}`} stroke="#fbf7ef" strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={-DRUM.h} rx={DRUM.w / 2 + 4} ry={14} fill="#fbf7ef" />
      <ellipse cx={0} cy={-DRUM.h} rx={DRUM.w / 2 - 10} ry={8} fill="#efe4cf" />
      {hit > 0 && <ellipse cx={0} cy={-DRUM.h} rx={DRUM.w / 2 + 26 * hit} ry={14 + 10 * hit} fill="none" stroke="#f6c85f" strokeWidth={5} opacity={hit} />}
    </g>
  );
};

const Cushion: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`} filter="url(#paper)">
    <rect x={-92} y={-CUSH} width={184} height={CUSH} rx={18} fill="#e56b8a" />
    <circle cx={0} cy={-CUSH / 2} r={5} fill="#c9506e" />
  </g>
);

// ---------- Піп ----------
const pipAirHic = (f: number) =>
  hop(f, 6, 26, 150) + hop(f, 40, 62, 170) + hop(f, 120, 148, 230) + hop(f, 165, 185, 150) + hop(f, 195, 217, 180) + hop(f, 525, 545, 70);
const pipState = (f: number): PipPose & {seated: boolean; cushion: boolean} => {
  const seated = f < 236 || f >= 494;
  const cushion = (f >= 100 && f < 236) || f >= 494;
  let x = SEAT;
  let base = BT - benchJump(f) - (cushion ? CUSH : 0) - pipAirHic(f);
  if (!seated) {
    // спуск, барабан, танець, назад на лавку
    x = f < 256 ? SEAT - lerp(f, [236, 256], [0, 110]) : f < 270 ? 330 : f < 474 ? 330 + lerp(f, [270, 290], [0, 200]) : 530 - lerp(f, [474, 494], [0, 90]);
    const front = GROUND + 62;
    const dancing = f >= 300 && f < 474;
    const k = dancing ? Math.abs(Math.sin(((f - 300) / 24) * Math.PI)) : 0;
    base = front - hop(f, 236, 256, 120) - (dancing ? k * 46 : 0);
    if (f >= 474) base = front + (BT - CUSH - front) * lerp(f, [474, 494], [0, 1]) - hop(f, 474, 494, 140);
  }
  if (f >= 80 && f < 100) {
    // підстрибує, щоб підкласти подушку
    base -= hop(f, 82, 100, 90);
  }
  const sq = squash(f, 26, 0.2) + squash(f, 62, 0.2) + squash(f, 148, 0.25) + squash(f, 185, 0.18) + squash(f, 217, 0.22) + squash(f, 256, 0.18) + squash(f, 494, 0.18) + squash(f, 545, 0.15);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, -4];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  if (f < 6) mood = 'happy';
  else if (f < 80) {
    mood = 'surprised';
    arms = pipAirHic(f) > 30 ? ARMS.up : ARMS.down;
  } else if (f < 120) {
    mood = 'determined';
    arms = f < 100 ? ARMS.hold : ARMS.down;
    look = [6, 10];
  } else if (f < 220) {
    mood = pipAirHic(f) > 30 ? 'scared' : 'sad';
    arms = pipAirHic(f) > 30 ? ARMS.up : ARMS.down;
  } else if (f < 236) {
    mood = 'wow';
    look = [0, -14];
  } else if (f < 270) {
    mood = 'determined';
    arms = ARMS.hold;
    look = [-12, 10];
  } else if (f < 300) {
    mood = 'proud';
    look = [-14, -4];
  } else if (f < 474) {
    mood = 'joy';
    look = [8, -6];
    const k = Math.sin(((f - 300) / 24) * Math.PI);
    arms = k > 0 ? {armL: ARMS.up.armL, armR: ARMS.down.armR} : {armL: ARMS.down.armL, armR: ARMS.up.armR};
    lean = Math.sin(((f - 300) / 48) * Math.PI) * 9;
  } else {
    mood = f >= 525 && f < 570 ? 'joy' : 'happy';
    look = [12, -6];
    if (f >= 525 && f < 545) arms = ARMS.up;
  }
  return {
    x,
    base,
    sy: (seated ? 0.96 : 1) - sq + br,
    sx: 1 + sq * 0.8 - br * 0.5,
    mood,
    look,
    lean,
    blink: [70, 290, 585].some((b) => f >= b && f < b + 4),
    ...arms,
    seated,
    cushion,
  };
};

const cushionPos = (f: number, pose: PipPose & {seated: boolean}) => {
  if (f < 80) return null;
  if (f < 100) return {x: pose.x, y: pose.base - 2 * 115 - 30};
  const bounce = hop(f, 120, 146, 150) + hop(f, 165, 183, 90) + hop(f, 195, 215, 110) + HIC.filter((h) => h >= 300 && h < 500).reduce((s, h) => s + hop(f, h, h + 12, 24), 0);
  return {x: SEAT, y: BT - benchJump(f) - bounce};
};

export const Ep022HiccupDrum: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipState(f);
  const cush = cushionPos(f, pose);
  const h = lastHic(f);
  const jolt = HIC.reduce((s, k) => s + hop(f, k, k + 8, k === 525 ? 60 : 36), 0);
  const cloudY = BT - benchJump(f) - 58 - jolt + (f >= 525 && f < 545 ? 0 : 0);
  const hicFace = f - h < 6;
  const cloudFace = hicFace ? 'puff' : f >= 300 ? 'happy' : f >= 220 && f < 300 ? 'smile' : 'worried';
  // барабан: у руках → під краєм лавки
  const drumHeld = f >= 232 && f < DRUM_ON;
  const drumPos = drumHeld ? {x: pose.x + 10, y: pose.base - 2 * 115 - 10, s: springAt(f, 232, {damping: 10}, 12)} : {x: DRUM.x, y: GROUND, s: 1};
  const zoom = 1.25 + lerp(f, [0, 600], [0, 0.03]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 2250]}>
        <Hills theme={theme} />
        <Tree theme={theme} x={900} branch={false} />
        <Ground theme={theme} tufts={[220, 860, 960]} flowers />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.ground} />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.groundDark} opacity={0.6} />
        <ellipse cx={(PL + PR) / 2} cy={GROUND + 6} rx={260} ry={18} fill="#000" opacity={0.1} />
        {f >= DRUM_ON && <Drum f={f} x={drumPos.x} y={drumPos.y} />}
        <Bench f={f} />
        {pose.seated && cush && <Cushion x={cush.x} y={cush.y} />}
        <Cloud theme={theme} x={CLOUD_X} y={cloudY} face={cloudFace} scale={0.72} puff={hicFace ? 0.8 : 0} />
        {pose.seated && <Pip theme={theme} pose={pose} />}
        {!pose.seated && cush && <Cushion x={cush.x} y={cush.y} />}
        {!pose.seated && <ellipse cx={pose.x} cy={GROUND + 68} rx={95} ry={16} fill="#000" opacity={0.12} />}
        {!pose.seated && <Pip theme={theme} pose={pose} />}
        {f >= 80 && f < 100 && cush && <Cushion x={cush.x} y={cush.y} />}
        {drumHeld && <Drum f={f} x={drumPos.x} y={drumPos.y} s={drumPos.s} />}
        <Burst f={f} at={DRUM_ON} x={DRUM.x} y={GROUND - DRUM.h} color={theme.sparkle} n={6} dist={120} />
        <Burst f={f} at={546} x={540} y={BT - 300} color={theme.sparkle} />
        <FloatHearts f={f} at={548} x={(SEAT + CLOUD_X) / 2} y={BT - 330} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP022.duration} />
      <Sound sfx={sfx} total={EP022.duration} music="music.wav" boost={[300, 480]} />
    </Frame>
  );
};
