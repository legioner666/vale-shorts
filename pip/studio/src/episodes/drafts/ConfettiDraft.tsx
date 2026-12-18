// ЧЕРНЕТКА pip-036 · Pip's Confetti Sleeve · 20 с (600 кадрів)
// Піп сипле великі кружальця в миску, а вони відскакують і прилипають до ворсистого рукава.
// Трусіння не допомагає. Хмарка кидає одну краплю: мокрий рукав відпускає кружальця одне за одним,
// Піп підсуває миску ближче. Одне кружальце лишається на сухому лікті — його показує Хмарка.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_CONFETTI = {id: 'Draft1218Confetti', key: 'pip-036', duration: 600};
export const COVER_CONFETTI = {frame: 150, title: 'STICKY SLEEVE!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Into the bowl!'},
  {from: 60, to: 240, text: 'Shake, shake!'},
  {from: 240, to: 420, text: 'Just one drop…'},
  {from: 420, to: 600, text: 'One more left!'},
];

// ---------- геометрія ----------
const PIP_X = 380;
const TABLE_Y = 1420;
const RIM_Y = 1350;
const BOWL_RX = 110;
const bowlX = (f: number) => lerp(f, [318, 338], [730, 600]);
const SHOULDER: [number, number] = [R * 0.78, -R * 0.95];
const OVER: [number, number] = [300, -268]; // рука над мискою

// кружальця на рукаві: t — частка від плеча до кисті, o — зсув убік
const PIECES = [
  {t: 0.22, o: 16, c: '#e56b8a'}, // лікоть — лишиться сухим
  {t: 0.45, o: -20, c: '#f6c85f'},
  {t: 0.55, o: 22, c: '#6aa7c9'},
  {t: 0.65, o: -18, c: '#7cbf5a'},
  {t: 0.75, o: 20, c: '#e07a3a'},
  {t: 0.85, o: -20, c: '#e56b8a'},
  {t: 0.95, o: 16, c: '#f6c85f'},
];
const pourAt = (i: number) => 10 + i * 5;
const WET_FROM = 300;
const wetT = (f: number) => (f < WET_FROM ? 1.2 : lerp(f, [WET_FROM, 410], [0.97, 0.36], Easing.linear));
const releaseAt = (t: number) => (t < 0.36 ? Infinity : WET_FROM + ((0.97 - t) / (0.97 - 0.36)) * 110);
const G = 0.8;

const sfx: Sfx[] = [
  ...PIECES.map((_, i) => [pourAt(i) + 8, 'pop.wav', 0.35] as Sfx),
  ...PIECES.map((_, i) => [pourAt(i) + 22, 'tick.wav', 0.45] as Sfx),
  [72, 'rustle.wav', 0.6],
  [100, 'rustle.wav', 0.6],
  [128, 'rustle.wav', 0.6],
  [168, 'whoosh.wav', 0.4],
  [206, 'sad.wav', 0.45],
  [244, 'whoosh.wav', 0.5],
  [276, 'puff.wav', 0.5],
  [300, 'drip.wav', 0.8],
  [320, 'whoosh.wav', 0.4],
  ...PIECES.slice(1).map((p) => [Math.round(releaseAt(p.t)) + 10, 'pat.wav', 0.45] as Sfx),
  [430, 'whoosh.wav', 0.4],
  [446, 'twinkle.wav', 0.6],
  [474, 'chime.wav', 0.5],
  [500, 'boing.wav', 0.6],
  [520, 'twinkle.wav', 0.5],
];

// ---------- Піп ----------
const armRAt = (f: number): [number, number] => {
  if (f >= 64 && f < 160) {
    const k = Math.min(1, (f - 64) / 10) * Math.min(1, (160 - f) / 10);
    return [OVER[0] + Math.sin(f / 2.2) * 34 * k, OVER[1] + Math.cos(f / 2.2) * 16 * k];
  }
  if (f >= 160 && f < 236) {
    const up = lerp(f, [160, 178], [0, 1]) * lerp(f, [204, 222], [1, 0]);
    return [OVER[0] - 140 * up, OVER[1] - 70 * up];
  }
  return OVER;
};
const pipPose = (f: number): PipPose => {
  const air = hop(f, 500, 520, 70) + hop(f, 540, 560, 50);
  const sq = squash(f, 520, 0.2) + squash(f, 560, 0.15);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -6];
  if (f < 30) look = [12, 4];
  else if (f < 64) {
    mood = 'surprised';
    look = [10, -4];
  } else if (f < 160) mood = 'determined';
  else if (f < 204) {
    mood = 'surprised';
    look = [8, -10];
  } else if (f < 250) {
    mood = 'sad';
    look = [6, 8];
  } else if (f < 300) {
    mood = 'surprised';
    look = [12, -18];
  } else if (f < 420) {
    mood = 'wow';
    look = [12, 6];
  } else if (f < 466) {
    mood = 'happy';
    look = [14, -6];
  } else if (f < 496) {
    mood = 'surprised';
    look = [6, -2];
  } else mood = 'joy';
  // ліва рука підсуває миску
  const pull = lerp(f, [306, 316], [0, 1]) * lerp(f, [340, 352], [1, 0]);
  const edge = bowlX(f) - BOWL_RX + 14 - PIP_X;
  const armL: [number, number] = [ARMS.down.armL[0] + (edge - ARMS.down.armL[0]) * pull, ARMS.down.armL[1] + (-108 - ARMS.down.armL[1]) * pull];
  return {
    x: PIP_X,
    base: GROUND - air,
    sy: 1 - sq + br,
    sx: 1 + sq * 0.8 - br * 0.5,
    mood,
    look,
    armL,
    armR: armRAt(f),
    blink: [44, 228, 440, 588].some((b) => f >= b && f < b + 4),
  };
};

// точка на рукаві
const sleeve = (base: number, arm: [number, number], t: number, o = 0): [number, number] => {
  const sx = PIP_X + SHOULDER[0];
  const sy = base + SHOULDER[1];
  const hx = PIP_X + arm[0];
  const hy = base + arm[1];
  const dx = hx - sx;
  const dy = hy - sy;
  const len = Math.hypot(dx, dy);
  return [sx + dx * t + (-dy / len) * o, sy + dy * t + (dx / len) * o];
};

// положення кружальця: у жмені → у миску → відскок на рукав → (мокре) униз у миску
const piecePos = (i: number, f: number, base: number, arm: [number, number]): {x: number; y: number; inBowl: boolean} => {
  const p = PIECES[i];
  const hand = sleeve(base, arm, 1);
  const stuck = sleeve(base, arm, p.t, p.o);
  const a = pourAt(i);
  if (f < a) return {x: hand[0] - 30 + i * 9, y: hand[1] - 6 - (i % 2) * 14, inBowl: false};
  if (f < a + 8) {
    const k = (f - a) / 8;
    return {x: hand[0] - 20 + i * 8, y: hand[1] + (RIM_Y - 8 - hand[1]) * k * k, inBowl: false};
  }
  if (f < a + 22) {
    const k = lerp(f, [a + 8, a + 22], [0, 1], Easing.out(Easing.quad));
    const sx = hand[0] - 20 + i * 8;
    const sy = RIM_Y - 8;
    return {x: sx + (stuck[0] - sx) * k, y: sy + (stuck[1] - sy) * k - hop(f, a + 8, a + 22, 70), inBowl: false};
  }
  const r = releaseAt(p.t);
  if (f < r) return {x: stuck[0], y: stuck[1], inBowl: false};
  // вільне падіння (рука в цей час нерухома)
  const s0 = sleeve(GROUND, OVER, p.t, p.o);
  const landY = RIM_Y - 4 - (i % 3) * 8;
  const T = Math.sqrt((landY - s0[1]) / G);
  const dx = Math.max(-80, Math.min(80, s0[0] - bowlX(r + T)));
  const dt = f - r;
  if (dt < T) return {x: s0[0] + (bowlX(r + T) + dx - s0[0]) * (dt / T), y: s0[1] + G * dt * dt, inBowl: false};
  return {x: bowlX(f) + dx, y: landY, inBowl: true};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 240, {damping: 14}, 30);
  const toElbow = lerp(f, [424, 456], [0, 1]);
  const x = 1350 - enter * 660 - toElbow * 150;
  const y = 1010 + Math.sin(f / 9) * 10 + toElbow * 110;
  let face: CloudFace = 'smile';
  if (f < 268) face = 'worried';
  else if (f < 296) face = 'puff';
  else if (f >= 470 && f < 496) face = 'wink';
  else if (f >= 496) face = 'happy';
  return {x, y, face};
};

const Confetto: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
  <g filter="url(#paper)">
    <circle cx={x} cy={y} r={20} fill={c} />
    <circle cx={x - 6} cy={y - 6} r={6} fill="#ffffff" opacity={0.35} />
  </g>
);

export const ConfettiDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const arm = pose.armR ?? OVER;
  const c = cloudState(f);
  const bx = bowlX(f);
  const zoom = 1.55 + lerp(f, [0, 600], [0, 0.05]);
  const pieces = PIECES.map((p, i) => ({...p, ...piecePos(i, f, pose.base, arm)}));
  // рукав
  const seg = (a: number, b: number) => {
    const p0 = sleeve(pose.base, arm, a);
    const p1 = sleeve(pose.base, arm, b);
    return `M${p0[0]},${p0[1]} L${p1[0]},${p1[1]}`;
  };
  const fuzz = Array.from({length: 13}, (_, k) => 0.16 + k * 0.066).flatMap((t, k) => [sleeve(pose.base, arm, t, 26 + (k % 2) * 3), sleeve(pose.base, arm, t + 0.03, -27 - (k % 2) * 3)]);
  const wt = wetT(f);
  // крапля
  const drop = sleeve(GROUND, OVER, 0.95, 0);
  const dropY = lerp(f, [284, 300], [c.y + 70, drop[1] - 24], Easing.in(Easing.quad));
  const splash = f >= 300 && f < 316 ? (f - 300) / 16 : 0;
  const elbow = pieces[0];
  const glint = f >= 440 && f < 500 ? 0.6 + Math.abs(Math.sin((f - 440) / 5)) * 0.8 : 0;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[620, 1420]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[140, 900]} />
        {/* стіл */}
        <g filter="url(#paper)">
          <rect x={470} y={TABLE_Y} width={540} height={26} rx={6} fill="#b5835a" />
          <rect x={500} y={TABLE_Y + 26} width={26} height={GROUND - TABLE_Y - 16} fill="#8c5f3d" />
          <rect x={950} y={TABLE_Y + 26} width={26} height={GROUND - TABLE_Y - 16} fill="#8c5f3d" />
        </g>
        {/* миска: задня стінка, вміст, передня стінка */}
        <ellipse cx={bx} cy={RIM_Y} rx={BOWL_RX} ry={22} fill="#4f7fa6" />
        {pieces.filter((p) => p.inBowl).map((p, i) => <Confetto key={`b${i}`} x={p.x} y={p.y} c={p.c} />)}
        <g filter="url(#paper)">
          <path d={`M${bx - BOWL_RX},${RIM_Y} Q${bx - BOWL_RX + 6},${TABLE_Y} ${bx},${TABLE_Y} Q${bx + BOWL_RX - 6},${TABLE_Y} ${bx + BOWL_RX},${RIM_Y} Z`} fill="#7fb3d5" />
        </g>
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {/* ворсистий рукав */}
        <g filter="url(#paper)">
          <path d={seg(0.14, 1)} stroke="#9b7fc4" strokeWidth={58} strokeLinecap="round" />
          {fuzz.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={11} fill="#b39ad6" />
          ))}
          <path d={seg(0.93, 1.0)} stroke="#7a5fa8" strokeWidth={64} strokeLinecap="butt" />
        </g>
        {wt < 1.1 && <path d={seg(Math.max(0.3, wt), 0.98)} stroke="#5d4789" strokeWidth={50} strokeLinecap="round" opacity={0.55} />}
        {pieces.filter((p) => !p.inBowl).map((p, i) => <Confetto key={`s${i}`} x={p.x} y={p.y} c={p.c} />)}
        {glint > 0 && <Star x={elbow.x + 18} y={elbow.y - 24} s={glint} color={theme.sparkle} />}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.8} puff={f >= 268 && f < 296 ? 0.4 : 0} />
        {f >= 284 && f < 300 && <path transform={`translate(${drop[0]} ${dropY})`} d="M0,-26 Q18,0 14,10 Q0,26 -14,10 Q-18,0 0,-26 Z" fill={theme.rain} />}
        {splash > 0 &&
          [-1, -0.4, 0.4, 1].map((k, i) => <circle key={i} cx={drop[0] + k * 50 * splash} cy={drop[1] - 30 - 30 * Math.sin(splash * Math.PI)} r={7} fill={theme.rain} opacity={1 - splash} />)}
        <Burst f={f} at={500} x={elbow.x} y={elbow.y} color={theme.sparkle} n={8} dist={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_CONFETTI.duration} />
      <Sound sfx={sfx} total={DRAFT_CONFETTI.duration} />
    </Frame>
  );
};
