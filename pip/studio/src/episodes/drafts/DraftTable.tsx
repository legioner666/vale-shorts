// ЧЕРНЕТКА pip-028 · The Wobbly Table · 20 с (600 кадрів)
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, hop, lerp, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';
import {Room, roomTheme} from './common';

export const DTABLE = {id: 'DraftTable', key: 'pip-028', duration: 600};
export const DTABLE_COVER = {frame: 70, title: 'WOBBLY TABLE!', sub: 'Pip & Cloud'};

const theme = roomTheme;
const LX = 330; // ліва ніжка (опора)
const RX = 650; // права ніжка — коротша
const SPAN = RX - LX;
const GAP = 26;
const TOP = GROUND - 236;
const deg = (h: number) => (Math.atan(h / SPAN) * 180) / Math.PI;

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Tea for two!'},
  {from: 60, to: 240, text: 'Still wobbly…'},
  {from: 240, to: 420, text: 'Which leg is short?'},
  {from: 420, to: 600, text: 'Steady now!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [8, 'tick.wav', 0.5], [14, 'tick.wav', 0.5], [32, 'thud.wav', 0.4], [40, 'whoosh.wav', 0.4], [74, 'boing.wav', 0.4],
  [100, 'rustle.wav', 0.5], [140, 'tick.wav', 0.4], [152, 'tick.wav', 0.4], [164, 'tick.wav', 0.4], [176, 'tick.wav', 0.4], [205, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6], [262, 'pat.wav', 0.5], [272, 'twinkle.wav', 0.5], [305, 'rustle.wav', 0.5], [318, 'rustle.wav', 0.5], [331, 'rustle.wav', 0.5], [372, 'pat.wav', 0.6],
  [392, 'pop.wav', 0.6], [400, 'boing.wav', 0.4], [450, 'pat.wav', 0.5], [452, 'chime.wav', 0.5], [482, 'twinkle.wav', 0.5],
];

const tableAngle = (f: number) => {
  const a0 = deg(GAP);
  const a1 = deg(GAP - 8);
  if (f < 28) return 0;
  if (f < 44) return lerp(f, [28, 40], [0, a0], Easing.out(Easing.back(2)));
  if (f < 128) return a0;
  if (f < 136) return lerp(f, [128, 136], [a0, a1]);
  if (f < 200) return a1 * (0.5 + 0.5 * Math.cos((f - 136) / 2));
  if (f < 255) return a1;
  if (f < 392) return lerp(f, [255, 270], [a1, 0]);
  return 0;
};

// чашки: [x на стільниці], проковзують до правого краю
const cupX = (f: number, i: number) => {
  const start = i === 0 ? 450 : 540;
  const end = i === 0 ? 560 : 625;
  return lerp(f, [36, 74], [start, end], Easing.in(Easing.quad));
};

const pipPose = (f: number): PipPose => {
  let x = 830;
  let mood: PipPose['mood'] = 'happy';
  let lean = 0;
  let look: [number, number] = [-12, -4];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.front;
  if (f < 30) {
    arms = {armL: [-R - 70, -R * 1.2], armR: [-R - 20, -R * 1.0]};
    lean = -10;
  } else if (f < 66) {
    mood = 'surprised';
    look = [-14, 6];
    arms = ARMS.down;
  } else if (f < 92) {
    x = 830 - lerp(f, [66, 76], [0, 40]);
    mood = f < 80 ? 'scared' : 'surprised';
    lean = -16;
    arms = {armL: [-R - 80, -R * 1.25], armR: [-R - 40, -R * 1.05]};
  } else if (f < 136) {
    x = 790;
    mood = 'determined';
    lean = -12;
    look = [-14, 10];
    arms = {armL: [-R - 90, -46], armR: [-R - 50, -70]};
  } else if (f < 240) {
    x = 790;
    mood = f < 180 ? 'determined' : 'sad';
    look = f < 180 ? [-12, 0] : [-8, 8];
    arms = f < 180 ? {armL: [-R - 80, -R * 1.15 + Math.abs(Math.sin(f / 2)) * 16], armR: ARMS.down.armR} : ARMS.down;
  } else if (f < 300) {
    x = 790;
    mood = 'wow';
    look = [-14, -12];
    arms = ARMS.down;
  } else if (f < 350) {
    x = 810;
    mood = 'determined';
    look = [-6, 8];
    arms = {armL: [-70, -R * 0.9], armR: [70, -R * 0.9]};
  } else if (f < 392) {
    x = 790;
    mood = 'determined';
    lean = -12;
    look = [-14, 10];
    arms = {armL: [-R - 90, -46], armR: [-R - 50, -70]};
  } else if (f < 440) {
    x = 810;
    mood = 'joy';
    arms = ARMS.up;
  } else if (f < 470) {
    x = 810;
    mood = 'happy';
    look = [-14, 0];
    arms = {armL: [-R - 80, -R * 1.15 + (f >= 448 && f < 454 ? 10 : 0)], armR: ARMS.down.armR};
  } else {
    x = 810;
    mood = 'joy';
    arms = f > 520 ? ARMS.up : ARMS.down;
  }
  const air = hop(f, 396, 416, 80) + hop(f, 520, 538, 50);
  const sq = squash(f, 395, 0.18) + squash(f, 417, 0.2) + squash(f, 539, 0.15) + (f >= 200 && f < 240 ? 0.08 : 0);
  const br = wobble(f);
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [50, 290, 560].some((b) => f >= b && f < b + 4), ...arms};
};

const Cup: React.FC<{x: number; color: string; scale: number; steam?: number; f: number}> = ({x, color, scale, steam = 0, f}) => (
  <g transform={`translate(${x} ${TOP}) scale(${scale})`}>
    <g filter="url(#paper)">
      <path d="M-30,-62 L30,-62 L24,0 L-24,0 Z" fill={color} />
      <path d="M28,-48 Q56,-44 50,-22 Q46,-10 24,-14" stroke={color} strokeWidth={9} fill="none" />
      <rect x={-34} y={-68} width={68} height={10} rx={5} fill="#fbf7ef" />
    </g>
    {steam > 0 && (
      <path d={`M-8,-78 q-12,-20 0,-40 q12,-20 0,-40`} stroke="#ffffff" strokeWidth={7} fill="none" opacity={steam * (0.6 + 0.3 * Math.sin(f / 5))} strokeLinecap="round" />
    )}
  </g>
);

export const DraftTable: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const ang = tableAngle(f);
  const pose = pipPose(f);
  const c1 = springAt(f, 6, {damping: 10});
  const c2 = springAt(f, 12, {damping: 10});
  const spoonUp = hop(f, 452, 462, 26) + hop(f, 462, 468, 8);
  // хмарка: прилітає 240, тисне на лівий кут 255–392, відлітає
  const cEnter = springAt(f, 240, {damping: 14});
  const cLeave = lerp(f, [392, 430], [0, 1]);
  const cloudX = -260 + cEnter * 600 - cLeave * 60;
  const cloudY = TOP - 130 + (f >= 255 && f < 392 ? 40 : 0) - cLeave * 230 + (f >= 255 && f < 392 ? 0 : Math.sin(f / 9) * 6);
  // картка: пласка (100–136 підсовується; 300 виймається), складена (350–392 підсовується)
  const flatX = f < 100 ? -999 : f < 136 ? lerp(f, [100, 132], [RX + 160, RX]) : f < 300 ? RX : -999;
  const foldX = f < 352 ? -999 : lerp(f, [352, 388], [RX + 160, RX]);
  const foldInHands = f >= 300 && f < 352;
  const foldK = lerp(f, [302, 340], [0, 1]);
  const gapPulse = f >= 272 && f < 352 ? 0.6 + 0.4 * Math.sin((f - 272) / 3) : 0;
  const zoom = 1.3 + lerp(f, [0, 600], [0, 0.04]);
  const zig = (w: number, h: number, folds: number) => {
    const pts = Array.from({length: folds + 1}, (_, i) => `${-w / 2 + (w / folds) * i},${i % 2 ? -h : 0}`);
    return <polyline points={pts.join(' ')} fill="none" stroke="#f2c48d" strokeWidth={8} strokeLinejoin="round" />;
  };
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[590, 1500]}>
        <Room theme={theme} windowX={720} />
        <ellipse cx={(LX + RX) / 2} cy={GROUND + 8} rx={230} ry={16} fill="#000" opacity={0.1} />
        {/* картки під правою ніжкою */}
        {flatX > 0 && <rect x={flatX - 50} y={GROUND - 8} width={100} height={8} rx={2} fill="#f2c48d" filter="url(#paper)" />}
        {foldX > 0 && <g transform={`translate(${foldX} ${GROUND - 4})`}>{zig(70, 18, 6)}</g>}
        {/* стіл (обертається навколо лівої ніжки) */}
        <g transform={`rotate(${ang} ${LX} ${GROUND})`}>
          <g filter="url(#paper)">
            <rect x={LX - 18} y={TOP + 14} width={30} height={GROUND - TOP - 14} rx={6} fill="#9b6b4a" />
            <rect x={RX - 12} y={TOP + 14} width={30} height={GROUND - TOP - 14 - GAP} rx={6} fill="#9b6b4a" />
            <rect x={LX - 60} y={TOP} width={SPAN + 120} height={24} rx={8} fill="#d1495b" />
            <rect x={LX - 60} y={TOP + 18} width={SPAN + 120} height={10} rx={4} fill="#a8384a" />
          </g>
          <g transform={`translate(400 ${TOP - 6 - spoonUp}) rotate(${spoonUp > 0 ? -12 : -4})`} filter="url(#paper)">
            <rect x={-50} y={-4} width={70} height={8} rx={4} fill="#c9d3da" />
            <ellipse cx={30} cy={0} rx={20} ry={11} fill="#c9d3da" />
          </g>
          <Cup x={cupX(f, 0)} color="#6aa7c9" scale={c1 * 1.3} steam={lerp(f, [420, 450], [0, 1])} f={f} />
          <Cup x={cupX(f, 1)} color="#f08fa8" scale={c2 * 1.3} steam={lerp(f, [430, 460], [0, 1])} f={f + 7} />
        </g>
        {gapPulse > 0 && (
          <ellipse cx={RX + 3} cy={GROUND - 14} rx={46} ry={22} fill="none" stroke="#f6c85f" strokeWidth={7} strokeDasharray="14 10" opacity={gapPulse} />
        )}
        <Pip theme={theme} pose={pose} />
        {foldInHands && <g transform={`translate(${pose.x} ${pose.base - R * 0.95})`}>{foldK < 0.05 ? <rect x={-50} y={-4} width={100} height={8} rx={2} fill="#f2c48d" /> : zig(100 - foldK * 30, foldK * 18, 6)}</g>}
        {f >= 236 && f < 440 && <Cloud theme={theme} x={cloudX} y={cloudY} scale={0.7} face={f >= 255 && f < 392 ? 'puff' : f >= 392 ? 'wink' : 'smile'} puff={f >= 255 && f < 392 ? 0.4 : 0} />}
        <FloatHearts f={f} at={482} x={pose.x - 140} y={pose.base - 300} color={theme.heart} spread={120} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DTABLE.duration} />
      <Sound sfx={sfx} total={DTABLE.duration} />
    </Frame>
  );
};
