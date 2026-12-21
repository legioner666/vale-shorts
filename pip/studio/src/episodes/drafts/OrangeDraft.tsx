// ЧЕРНЕТКА · draft-2026-12-20-rolling-orange · Pip's Rolling Orange · 20 с (600 кадрів)
// 0–2 с: Піп кладе апельсин на похилу тацю — той одразу котиться до краю.
// 2–8 с: Піп підпирає його пласким клаптиком картону, але апельсин перекочується через нього.
// 8–14 с: Хмарка підсуває під фрукт одну заглибину картонної підставки для яєць — апельсин сідає в неї.
// 14–20 с: Піп підіймає тацю й гойдає — фрукт лишається в заглибині, рухається лише листочок.
// Звук: 0–2 с roll.wav (низький гуркіт кочення), ~12,4 с nest.wav (м'який картонний «тук») — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_ORANGE = {id: 'Draft1220Orange', key: 'draft-2026-12-20-rolling-orange', duration: 600};
export const COVER_ORANGE = {frame: 36, title: 'ROLLING ORANGE!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Come back, orange!'},
  {from: 420, to: 520, text: 'It stays!'},
];

// таця: права частина лежить на підлозі, ліва піднята книжкою → похила
const PIV: [number, number] = [1000, 1500]; // точка опори справа
const LEN = 560;
const BASE_TILT = 6.5; // градуси; ліва частина вища
const OR = 46; // радіус апельсина
const CUP_U = -300; // де стоїть заглибина
const NEST = 372; // апельсин сідає в заглибину
const LIFT = 440;

const sfx: Sfx[] = [
  [6, 'pat.wav', 0.4],
  [8, 'roll.wav', 1.0], // акцент гачка: гуркіт кочення
  [40, 'tok.wav', 0.6],
  [56, 'sad.wav', 0.3],
  [104, 'rustle.wav', 0.5],
  [134, 'roll.wav', 0.55],
  [152, 'boing.wav', 0.35],
  [186, 'tok.wav', 0.55],
  [200, 'sad.wav', 0.4],
  [246, 'whoosh.wav', 0.4],
  [296, 'rustle.wav', 0.45],
  [308, 'pat.wav', 0.5],
  [346, 'pop.wav', 0.4],
  [NEST, 'nest.wav', 1.0], // акцент розв'язки: апельсин сідає в заглибину
  [LIFT, 'grow.wav', 0.35],
  [480, 'rustle.wav', 0.3],
  [520, 'chime.wav', 0.55],
  [548, 'twinkle.wav', 0.4],
];

// кут і підйом таці
const tilt = (f: number) => {
  if (f < LIFT) return BASE_TILT;
  const k = lerp(f, [LIFT, LIFT + 30], [0, 1]);
  return BASE_TILT * (1 - k) + Math.sin((f - LIFT) / 11) * 11 * k;
};
const lift = (f: number) => (f < LIFT ? 0 : lerp(f, [LIFT, LIFT + 30], [0, 150], Easing.out(Easing.quad)));
const A0 = (BASE_TILT * Math.PI) / 180;
const C0: [number, number] = [PIV[0] - (LEN / 2) * Math.cos(A0), PIV[1] - (LEN / 2) * Math.sin(A0)]; // середина таці
// точка в координатах таці → світ (u від 0 справа до -LEN зліва; v < 0 — над тацею); обертання навколо середини
const onTray = (f: number, u: number, v = 0): [number, number] => {
  const a = (tilt(f) * Math.PI) / 180;
  const uu = u + LEN / 2;
  const cy = C0[1] - lift(f);
  return [C0[0] + uu * Math.cos(a) - v * Math.sin(a), cy + uu * Math.sin(a) + v * Math.cos(a)];
};

// положення апельсина вздовж таці (u) або в лапці Піпа
type OState = {u?: number; hand?: [number, number]};
const orange = (f: number, pipX: number, base: number): OState => {
  if (f < 6) return {hand: [lerp(f, [0, 6], [430, onTray(0, -540, -8 - OR)[0]]), lerp(f, [0, 6], [1330, onTray(0, -540, -8 - OR)[1]])]};
  if (f < 40) return {u: lerp(f, [6, 40], [-540, -40 - OR], Easing.in(Easing.quad))};
  if (f < 70) return {u: -40 - OR - hop(f, 40, 56, 22)};
  if (f < 84) return {u: -40 - OR};
  if (f < 118) return {hand: [pipX + 110, base - R - 70 - Math.sin(f / 4) * 4]};
  if (f < 132) {
    const t = onTray(f, -440, -8 - OR);
    return {hand: [lerp(f, [118, 132], [pipX + 110, t[0]]), lerp(f, [118, 132], [base - R - 70, t[1]])]};
  }
  if (f < 134) return {u: -440};
  if (f < 150) return {u: lerp(f, [134, 150], [-440, -360], Easing.in(Easing.quad))};
  if (f < 168) return {u: lerp(f, [150, 168], [-360, -250])};
  if (f < 186) return {u: lerp(f, [168, 186], [-250, -40 - OR], Easing.in(Easing.quad))};
  if (f < 320) return {u: -40 - OR};
  if (f < NEST - 6) return {hand: [pipX + 100, base - R - 80]};
  return {u: CUP_U};
};
const orangeLift = (f: number) => (f >= 150 && f < 168 ? hop(f, 150, 168, 40) : 0);

const pipX = (f: number) => {
  if (f < 70) return 330;
  if (f < 84) return lerp(f, [70, 84], [330, 800]);
  if (f < 100) return 800;
  if (f < 118) return lerp(f, [100, 118], [800, 400]);
  if (f < 300) return 400;
  if (f < 320) return lerp(f, [300, 320], [400, 800]);
  if (f < 340) return 800;
  if (f < NEST - 6) return lerp(f, [340, NEST - 6], [800, 600]);
  if (f < LIFT - 20) return 600;
  return lerp(f, [LIFT - 20, LIFT], [600, 722]);
};
const walking = (f: number) => (f >= 70 && f < 84) || (f >= 100 && f < 118) || (f >= 300 && f < 320) || (f >= 340 && f < NEST - 6) || (f >= LIFT - 20 && f < LIFT);

const cloudState = (f: number) => {
  const enter = springAt(f, 236, {damping: 14}, 36);
  let x = 1320 - enter * 520;
  let y = 1080 + Math.sin(f / 9) * 6;
  if (f >= 270 && f < 310) {
    x = lerp(f, [270, 300], [800, 640]);
    y = lerp(f, [270, 300], [1080, 1360]);
  } else if (f >= 310) {
    x = lerp(f, [310, 340], [640, 860]);
    y = lerp(f, [310, 340], [1360, 1060]) + Math.sin(f / 9) * 6;
  }
  let face: CloudFace = 'smile';
  if (f < 280) face = 'worried';
  else if (f >= 280 && f < 310) face = 'puff';
  else if (f >= NEST) face = 'happy';
  return {x, y, face};
};

const Orange: React.FC<{x: number; y: number; rot: number; leaf: number}> = ({x, y, rot, leaf}) => (
  <g transform={`translate(${x} ${y})`} filter="url(#paper)">
    <g transform={`rotate(${rot})`}>
      <circle r={OR} fill="#e0561f" stroke="#9c3510" strokeWidth={5} />
      <circle cx={-14} cy={-16} r={10} fill="#f59a62" opacity={0.9} />
      <circle cx={18} cy={12} r={3} fill="#a8400f" />
      <circle cx={-6} cy={22} r={3} fill="#a8400f" />
      <circle cx={10} cy={-30} r={3} fill="#a8400f" />
    </g>
    <g transform={`rotate(${leaf} 0 ${-OR + 4})`}>
      <path d={`M0,${-OR + 4} Q22,${-OR - 26} 44,${-OR - 14} Q22,${-OR - 2} 0,${-OR + 4} Z`} fill="#3f8f3a" stroke="#2c6a28" strokeWidth={3} />
    </g>
  </g>
);

const CartonCup: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#paper)">
    <path d="M-62,-34 Q-46,-44 -30,-34 Q0,-46 30,-34 Q46,-44 62,-34 L48,0 L-48,0 Z" fill="#c9b79a" />
    <path d="M-40,-30 Q0,-4 40,-30" fill="none" stroke="#a8977b" strokeWidth={6} />
  </g>
);

export const OrangeDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const px = pipX(f);
  const walk = walking(f);
  const bob = walk ? Math.abs(Math.sin(f / 2.2)) * 18 : 0;
  const base = GROUND + 70 - bob;
  const o = orange(f, px, base);
  const a = tilt(f);
  // світові координати апельсина
  let ox: number, oy: number, orot: number;
  if (o.hand) {
    [ox, oy] = o.hand;
    orot = 0;
  } else {
    const v = o.u === CUP_U && f >= NEST - 6 ? -8 - 34 - OR + 18 : -8 - OR;
    [ox, oy] = onTray(f, o.u!, v - orangeLift(f));
    orot = (o.u! / OR) * (180 / Math.PI);
  }
  const leaf = f >= LIFT ? Math.sin((f - LIFT) / 5) * 22 * lerp(f, [LIFT, LIFT + 20], [0, 1]) : f >= NEST && f < NEST + 20 ? Math.sin((f - NEST) / 2) * 16 : 0;
  const c = cloudState(f);
  // руки Піпа
  let armR: [number, number] = ARMS.down.armR;
  let armL: [number, number] = ARMS.down.armL;
  if (o.hand) armR = [ox - 30 - px, oy + 10 - base];
  else if (f < 14) armR = [onTray(f, -540, -40)[0] - px, onTray(f, -540, -40)[1] - base];
  else if (f < 60) {
    // тягнеться за апельсином
    const dx = ox - px, dy = oy - (base - R);
    const k = Math.min(1, 230 / Math.hypot(dx, dy));
    armR = [dx * k, -R + dy * k];
  }
  if (f >= 100 && f < 110) armL = [onTray(f, -360, -10)[0] - px, onTray(f, -360, -10)[1] - base];
  else if (f >= LIFT - 6) {
    const l = onTray(f, -LEN + 140, 14);
    const r = onTray(f, -140, 14);
    armL = [l[0] - px, l[1] - base];
    armR = [r[0] - px, r[1] - base];
  }
  const sq = squash(f, 134, 0.08) + squash(f, NEST, 0.06);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -8];
  if (f < 6) mood = 'happy';
  else if (f < 64) {
    mood = 'surprised';
    look = [18, 0];
  } else if (f < 100) mood = 'determined';
  else if (f < 140) mood = 'proud';
  else if (f < 190) {
    mood = 'surprised';
    look = [18, 2];
  } else if (f < 250) {
    mood = 'sad';
    look = [16, 4];
  } else if (f < NEST) {
    mood = 'wow';
    look = [16, -12];
  } else mood = 'joy';
  const pose: PipPose = {x: px, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armR, armL, blink: [52, 222, 560].some((b) => f >= b && f < b + 4)};
  // картонний клаптик-підпора
  const scrap = f >= 104 ? onTray(f, -360, -8) : null;
  const scrapRot = f >= 150 && f < 168 ? lerp(f, [150, 160], [0, -30]) : f >= 168 ? -30 : 0;
  // заглибина: Хмарка несе й ставить
  let cup: [number, number] | null = null;
  if (f >= 236 && f < 300) cup = [c.x, c.y + 92];
  else if (f >= 300) cup = onTray(f, CUP_U, -8);
  const lt = onTray(f, -LEN, 0);
  const zoom = 1.2;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1150]}>
        <g transform="translate(-80 -140)">
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[80, 1010]} />
        {/* книжка під лівим краєм */}
        {f < LIFT + 10 && (
          <g filter="url(#paper)" opacity={f < LIFT ? 1 : lerp(f, [LIFT, LIFT + 10], [1, 0])}>
            <rect x={PIV[0] - LEN * Math.cos((BASE_TILT * Math.PI) / 180) - 30} y={1500 - 66} width={120} height={66} rx={6} fill="#5b8cc9" />
            <rect x={PIV[0] - LEN * Math.cos((BASE_TILT * Math.PI) / 180) - 30} y={1500 - 66} width={120} height={14} fill="#fbf7ef" />
          </g>
        )}
        {/* таця */}
        <g transform={`translate(${lt[0]} ${lt[1]}) rotate(${a})`} filter="url(#paper)">
          <rect x={0} y={-8} width={LEN} height={16} rx={6} fill="#e8b84a" />
          <rect x={0} y={-34} width={12} height={34} rx={5} fill="#d9a33a" />
          <rect x={LEN - 12} y={-40} width={12} height={40} rx={5} fill="#d9a33a" />
        </g>
        {scrap && (
          <g transform={`translate(${scrap[0]} ${scrap[1]}) rotate(${a + scrapRot})`} filter="url(#paper)">
            <rect x={-6} y={-36} width={12} height={36} fill="#b98d5f" />
          </g>
        )}
        {cup && <CartonCup x={cup[0]} y={cup[1]} rot={f >= 300 ? a : 0} />}
        <Orange x={ox} y={oy} rot={orot} leaf={leaf} />
        {f >= 38 && f < 46 && <path d={`M${ox + 40},${oy - 20} l24,-14 M${ox + 46},${oy + 4} l28,0`} stroke={theme.eye} strokeWidth={6} strokeLinecap="round" />}
        <ellipse cx={px} cy={base + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {f >= 236 && <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.6} puff={f >= 280 && f < 300 ? 0.4 : 0} />}
        <Burst f={f} at={NEST + 2} x={ox} y={oy - 20} color={theme.sparkle} n={8} dist={150} />
        <FloatHearts f={f} at={500} x={720} y={1080} color={theme.heart} spread={170} />
        </g>
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_ORANGE.duration} />
      <Sound sfx={sfx} total={DRAFT_ORANGE.duration} />
    </Frame>
  );
};
