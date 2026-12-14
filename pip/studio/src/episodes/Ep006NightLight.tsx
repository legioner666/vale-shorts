// pip-006 · The Night Light · 20 с (600 кадрів)
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, Frame, GROUND, Ground, Hills, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, Stage, Tree, wobble} from '../lib/kit';

export const EP006 = {id: 'Pip006', key: 'pip-006', duration: 600};
export const COVER006 = {frame: 470, title: 'Pip Is Afraid of the Dark', sub: 'Pip & Cloud'};

const theme = paper();
const PX = 600;
const LAMP: [number, number] = [430, 1230];
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Pip is afraid of the dark'},
  {from: 60, to: 240, text: 'So spooky…'},
  {from: 240, to: 420, text: 'Tiny friends!'},
  {from: 420, to: 540, text: 'Not scary!'},
  {from: 540, to: 600, text: 'Good night'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.5],
  [60, 'pop.wav', 0.5],
  [70, 'heartbeat.wav', 0.8],
  [110, 'rustle.wav', 0.6],
  [140, 'heartbeat.wav', 0.8],
  [190, 'rustle.wav', 0.6],
  [245, 'twinkle.wav', 0.4],
  [266, 'twinkle.wav', 0.4],
  [300, 'twinkle.wav', 0.6],
  [380, 'chime.wav', 0.6],
  [420, 'pop.wav', 0.5],
  [432, 'pluck.wav', 0.6],
  [540, 'lullaby.wav', 0.7],
];

const pipPose = (f: number): PipPose => {
  const scared = f >= 50 && f < 400;
  let mood: PipPose['mood'] = f < 30 ? 'surprised' : scared ? 'scared' : f < 545 ? 'joy' : 'sleepy';
  let look: [number, number] = scared ? [-12, -4] : [-10, -6];
  if (f >= 250 && f < 400) {
    mood = 'wow';
    look = [-10, -8];
  }
  const shake = scared && f < 250 ? Math.sin(f * 2.1) * 5 : 0;
  const arms = scared ? ARMS.front : f >= 430 && f < 470 ? ARMS.up : ARMS.down;
  const br = wobble(f, f > 545 ? 14 : 7, f > 545 ? 0.035 : 0.02);
  return {x: PX, base: GROUND, shake, sy: 1 + br, sx: 1 - br * 0.5, mood, look, ...arms};
};

// «Чудовисько» — тінь гілок; при світлі ліхтарика виявляється зайчиком
const Spooky: React.FC<{f: number; night: number}> = ({f, night}) => {
  const bunny = lerp(f, [420, 445], [0, 1]);
  const sway = Math.sin(f / 9) * 6;
  return (
    <g opacity={night * 0.85}>
      <g opacity={1 - bunny} transform={`translate(${200 + sway} 1100)`}>
        <path d="M0,400 L-30,120 L-90,60 L-40,40 L-60,-60 L0,10 L30,-90 L60,0 L140,-40 L100,60 L170,90 L110,140 L130,400 Z" fill="#0d1330" />
        <ellipse cx={20} cy={110} rx={16} ry={7} fill="#f6c85f" transform="rotate(15 20 110)" />
        <ellipse cx={80} cy={112} rx={16} ry={7} fill="#f6c85f" transform="rotate(-15 80 112)" />
      </g>
      <g opacity={bunny} transform="translate(250 1250)">
        <ellipse cx={0} cy={140} rx={90} ry={110} fill="#0d1330" />
        <ellipse cx={-40} cy={-10} rx={26} ry={90} fill="#0d1330" transform="rotate(-12 -40 -10)" />
        <ellipse cx={40} cy={-10} rx={26} ry={90} fill="#0d1330" transform="rotate(12 40 -10)" />
        <circle cx={-28} cy={110} r={9} fill="#ffffff" />
        <circle cx={28} cy={110} r={9} fill="#ffffff" />
        <path d="M-12,140 Q0,152 12,140" stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const fireflyPos = (i: number, f: number): [number, number] | null => {
  const start = 245 + (i < 1 ? 0 : i < 2 ? 21 : 40 + i * 3);
  if (f < start) return null;
  const wx = 120 + random(`fx${i}`) * 840 + Math.sin(f / 8 + i) * 30;
  const wy = 800 + random(`fy${i}`) * 500 + Math.cos(f / 7 + i) * 26;
  const k = lerp(f, [330 + i, 385], [0, 1], Easing.inOut(Easing.cubic));
  const lx = LAMP[0] + Math.cos(i * 2.4 + f / 10) * 26;
  const ly = LAMP[1] + Math.sin(i * 2.4 + f / 10) * 34;
  return [wx + (lx - wx) * k, wy + (ly - wy) * k];
};

export const Ep006NightLight: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const night = lerp(f, [0, 55], [0, 1]);
  const lamp = springAt(f, 378, {damping: 12}, 30);
  const hole = 330 * lamp;
  const cloudK = springAt(f, 540, {damping: 14}, 30);
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg="#1f2a50">
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <defs>
          <radialGradient id="holeG">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.55" stopColor="#555" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id="nightMask" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2400}>
            <rect x={-200} y={-200} width={1500} height={2400} fill="#fff" />
            {hole > 1 && <circle cx={LAMP[0]} cy={LAMP[1]} r={hole} fill="url(#holeG)" />}
          </mask>
          <radialGradient id="ffG">
            <stop offset="0" stopColor="#fff6b0" stopOpacity={1} />
            <stop offset="0.4" stopColor="#f6d85f" stopOpacity={0.8} />
            <stop offset="1" stopColor="#f6d85f" stopOpacity={0} />
          </radialGradient>
        </defs>
        <Hills theme={theme} />
        <Tree theme={theme} branch={false} />
        <Ground theme={theme} />
        <Spooky f={f} night={night} />
        <Pip theme={theme} pose={pose} />
        {lamp > 0.01 && (
          <g transform={`translate(${LAMP[0]} ${LAMP[1]}) scale(${lamp})`} filter="url(#paper)">
            <path d="M0,-130 L0,-90" stroke="#3a2e2a" strokeWidth={5} />
            <rect x={-60} y={-90} width={120} height={150} rx={50} fill="#f6a65a" />
            <path d="M-60,-40 L60,-40 M-60,10 L60,10" stroke="#e0883c" strokeWidth={5} />
            <rect x={-30} y={60} width={60} height={14} rx={4} fill="#9b6b4a" />
          </g>
        )}
        <rect x={-200} y={-200} width={1500} height={2400} fill="#141c3a" opacity={night * 0.62} mask="url(#nightMask)" />
        {/* місяць і зорі поверх темряви */}
        <g opacity={night}>
          <path d="M880,690 a90,90 0 1,0 60,160 a70,70 0 1,1 -60,-160 Z" fill="#fbf2c4" />
          {Array.from({length: 16}, (_, i) => (
            <circle key={i} cx={80 + random(`st${i}`) * 900} cy={640 + random(`sy${i}`) * 420} r={3 + random(`sr${i}`) * 3} fill="#fbf2c4" opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} />
          ))}
        </g>
        {Array.from({length: 14}, (_, i) => {
          const p = fireflyPos(i, f);
          if (!p) return null;
          const tw = 0.6 + 0.4 * Math.sin(f / 3 + i * 1.7);
          return (
            <g key={i} opacity={tw}>
              <circle cx={p[0]} cy={p[1]} r={26} fill="url(#ffG)" />
              <circle cx={p[0]} cy={p[1]} r={6} fill="#fffbe0" />
            </g>
          );
        })}
        {lamp > 0.01 && <circle cx={LAMP[0]} cy={LAMP[1] - 10} r={70 * lamp} fill="url(#ffG)" opacity={0.7} />}
        {f >= 540 && <Cloud theme={theme} x={-300 + cloudK * (PX - 40 + 300)} y={GROUND - 20 + Math.sin(f / 14) * 6} face="sleepy" scale={0.8} />}
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP006.duration} />
      <Sound sfx={sfx} total={EP006.duration} musicVol={0.2} />
    </Frame>
  );
};
