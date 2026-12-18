// ЧЕРНЕТКА pip-030 · The Button Orchestra · 20 с (600 кадрів)
// Три поверхні з різним звуком: картон (tick), металева тарілочка (chime), натягнута гумка (pluck). Без барабана.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, hop, lerp, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';
import {Room, roomTheme} from './common';

export const DBUTTONS = {id: 'DraftButtons', key: 'pip-030', duration: 600};
export const DBUTTONS_COVER = {frame: 330, title: 'BUTTON MUSIC!', sub: 'Pip & Cloud'};

const theme = roomTheme;
const SX = [300, 520, 740]; // поверхні
const STOP = [GROUND - 86, GROUND - 120, GROUND - 74]; // висота, на яку падає ґудзик
const SOUND = ['tick.wav', 'chime.wav', 'pluck.wav'];
const COLORS = ['#d1495b', '#f6c85f', '#6aa7c9'];
const BOX: [number, number] = [520, 800];
const BOWL_X = 420;

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Plink! Plonk! Plunk!'},
  {from: 60, to: 240, text: 'Too quiet…'},
  {from: 240, to: 420, text: 'One at a time'},
  {from: 420, to: 600, text: 'Bravo!'},
];

// мелодія: [кадр удару, поверхня]
const NOTES: Array<[number, number]> = [
  [306, 0], [330, 1], [354, 2],
  [378, 0], [390, 2], [402, 1],
];
const hits: Array<[number, number]> = [
  [26, 0], [34, 1], [42, 2], [58, 0], [66, 2], [74, 1], [88, 1], [94, 0], [100, 2],
  ...NOTES,
  [532, 1],
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [6, 'whoosh.wav', 0.4],
  ...hits.map(([at, s]) => [at, SOUND[s], s === 1 ? 0.55 : 0.7] as [number, string, number]),
  [80, 'step.wav', 0.5], [104, 'step.wav', 0.5], [126, 'thud.wav', 0.6], [196, 'sad.wav', 0.4],
  [240, 'whoosh.wav', 0.6], [252, 'pat.wav', 0.4], [266, 'pat.wav', 0.4], [280, 'pat.wav', 0.4], [292, 'pop.wav', 0.5],
  [440, 'pat.wav', 0.5], [452, 'pat.wav', 0.5], [464, 'pat.wav', 0.5], [476, 'pat.wav', 0.5], [512, 'whoosh.wav', 0.3], [540, 'twinkle.wav', 0.5],
];

// позиція ґудзика i
const button = (f: number, i: number): {x: number; y: number; show: boolean; rot: number} => {
  // 0–110: вилітають із коробки, скачуть по своїх поверхнях
  if (f < 6) return {x: BOX[0], y: BOX[1], show: false, rot: 0};
  const land = [26, 34, 42][i];
  if (f < land) {
    const t = (f - 6) / (land - 6);
    return {x: lerp(t, [0, 1], [BOX[0], SX[i]], Easing.linear), y: lerp(t, [0, 1], [BOX[1], STOP[i]], Easing.in(Easing.quad)) - Math.sin(t * Math.PI) * 220, show: true, rot: t * 400};
  }
  if (f < 110) {
    const air = hop(f, land, land + 16, 90) + hop(f, land + 32, land + 46, 50) + hop(f, land + 54, land + 66, 26);
    return {x: SX[i] + Math.sin(f / 5 + i) * 6, y: STOP[i] - air, show: true, rot: f * 6};
  }
  // 110–126: стрибають під миску
  if (f < 126) {
    const t = (f - 110) / 16;
    return {x: lerp(t, [0, 1], [SX[i], BOWL_X - 40 + i * 40], Easing.linear), y: lerp(t, [0, 1], [STOP[i], GROUND - 34], Easing.linear) - Math.sin(t * Math.PI) * 160, show: true, rot: t * 300};
  }
  // ноти по жолобках
  for (const [at, s] of [...NOTES, [532, 1] as [number, number]]) {
    if (s !== i) continue;
    const start = at === 532 ? 500 : at - 22;
    if (f >= start && f < at + 14) {
      if (at === 532) {
        const t = (f - start) / (at - start);
        return f < at ? {x: lerp(t, [0, 1], [-60, SX[1]], Easing.linear), y: STOP[1] - Math.abs(Math.sin(t * Math.PI * 3)) * 40, show: true, rot: t * 900} : {x: SX[1], y: STOP[1] - hop(f, at, at + 14, 40), show: true, rot: 0};
      }
      const [x0, y0, x1, y1] = chute(s);
      if (f < at) {
        const t = (f - start) / (at - start);
        return {x: lerp(t, [0, 1], [x0, x1], Easing.in(Easing.quad)), y: lerp(t, [0, 1], [y0, y1], Easing.in(Easing.quad)) - 30, show: true, rot: t * 500};
      }
      return {x: SX[s], y: STOP[s] - hop(f, at, at + 14, 50), show: true, rot: 0};
    }
  }
  return {x: 0, y: 0, show: false, rot: 0};
};
// жолобок до поверхні s: [x0,y0,x1,y1]
const chute = (s: number): [number, number, number, number] => [SX[s] - 140, GROUND - 360, SX[s] - 30, STOP[s] - 40];

const pipPose = (f: number): PipPose => {
  let x = 870;
  let mood: PipPose['mood'] = 'surprised';
  let lean = 0;
  let look: [number, number] = [-10, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  if (f >= 60 && f < 126) {
    x = lerp(f, [70, 110], [870, 560]);
    mood = 'determined';
    look = [-14, 4];
    arms = ARMS.hold;
    lean = -8;
  } else if (f >= 126 && f < 240) {
    x = 560;
    mood = f < 160 ? 'proud' : 'sad';
    look = [-10, 10];
  } else if (f >= 240 && f < 300) {
    x = lerp(f, [250, 290], [560, 870]);
    mood = 'wow';
    look = [12, -10];
  } else if (f >= 300 && f < 420) {
    x = 870;
    mood = 'joy';
    look = [-14, -4];
    const beat = NOTES.find(([at]) => f >= at - 24 && f < at - 18);
    arms = beat ? {armL: [-R - 60, -R * 1.7], armR: ARMS.down.armR} : {armL: [-R - 50, -R * 1.2], armR: ARMS.down.armR};
  } else if (f >= 420) {
    x = 870;
    mood = f < 480 ? 'proud' : 'joy';
    lean = f >= 430 && f < 470 ? 22 : 0;
    arms = f >= 430 && f < 470 ? ARMS.front : f > 540 ? ARMS.up : ARMS.down;
    look = [-10, 4];
  }
  const run = f >= 70 && f < 110 ? Math.abs(Math.sin(f / 3)) * 20 : 0;
  const air = run + hop(f, 26, 40, 40) + hop(f, 540, 560, 70);
  const sq = squash(f, 126, 0.2) + squash(f, 539, 0.16) + squash(f, 561, 0.18) + (f >= 180 && f < 240 ? 0.08 : 0);
  const br = wobble(f);
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [50, 220, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const Btn: React.FC<{x: number; y: number; c: string; rot: number}> = ({x, y, c, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={40} fill={c} filter="url(#paper)" />
    <circle r={28} fill="none" stroke="#00000022" strokeWidth={4} />
    {[[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([dx, dy], k) => (
      <circle key={k} cx={dx} cy={dy} r={4.5} fill="#3a2e2a" opacity={0.7} />
    ))}
  </g>
);

const Surfaces: React.FC<{f: number}> = ({f}) => {
  const ring = (s: number) => hits.some(([at, ss]) => ss === s && f >= at && f < at + 8);
  const vib = (s: number) => (ring(s) ? Math.sin(f * 2.3) * 4 : 0);
  return (
    <g filter="url(#paper)">
      {/* картонна коробочка */}
      <g transform={`translate(${SX[0]} ${GROUND}) translate(0 ${vib(0) / 2})`}>
        <rect x={-90} y={-60} width={180} height={60} rx={6} fill="#c79a6b" />
        <rect x={-90} y={-60} width={180} height={12} fill="#b08257" />
      </g>
      {/* металева тарілочка на ніжці */}
      <g transform={`translate(${SX[1]} ${GROUND})`}>
        <rect x={-8} y={-96} width={16} height={96} fill="#9b6b4a" />
        <rect x={-50} y={-6} width={100} height={10} rx={5} fill="#9b6b4a" />
        <ellipse cx={0} cy={-98 + vib(1)} rx={86} ry={14} fill="#c9d3da" />
        <ellipse cx={-20} cy={-101 + vib(1)} rx={30} ry={4} fill="#ffffff" opacity={0.7} />
      </g>
      {/* натягнута гумка на рамці */}
      <g transform={`translate(${SX[2]} ${GROUND})`}>
        <rect x={-80} y={-50} width={14} height={50} fill="#6aa7c9" />
        <rect x={66} y={-50} width={14} height={50} fill="#6aa7c9" />
        <path d={`M-73,-46 Q0,${-46 + vib(2) * 3} 73,-46`} stroke="#d1495b" strokeWidth={7} fill="none" />
      </g>
    </g>
  );
};

export const DraftButtons: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const lid = lerp(f, [2, 8], [0, -60]);
  // миска: Піп несе (60–126), накриває (126–292), піднімає
  const bowlOn = f >= 126 && f < 292;
  const bowlLift = lerp(f, [286, 296], [0, 1]);
  const showBowl = (f >= 60 && f < 126) || (f >= 126 && f < 300);
  const bowlXY: [number, number] = f < 126 ? [pose.x, pose.base - 2 * R - 40] : [BOWL_X, GROUND - bowlLift * 200];
  // жолобки: хмарка підсовує 240–290
  const ch = [0, 1, 2].map((s) => springAt(f, 250 + s * 14, {damping: 13}));
  const cEnter = springAt(f, 236, {damping: 14});
  const clap = f >= 436 && f < 480 ? Math.abs(Math.sin((f - 436) / 3.8)) : 0;
  const cx = 1240 - cEnter * 380;
  const cy = 960 + Math.sin(f / 9) * 8;
  const zoom = 1.26 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[600, 1500]}>
        <Room theme={theme} windowX={720} />
        {/* полиця з коробочкою */}
        <g filter="url(#paper)">
          <rect x={BOX[0] - 130} y={BOX[1] + 20} width={260} height={18} rx={6} fill="#9b6b4a" />
          <rect x={BOX[0] - 60} y={BOX[1] - 40} width={120} height={60} rx={8} fill="#f08fa8" />
          <g transform={`rotate(${lid} ${BOX[0] - 60} ${BOX[1] - 40})`}>
            <rect x={BOX[0] - 66} y={BOX[1] - 56} width={132} height={20} rx={8} fill="#d1495b" />
          </g>
        </g>
        {/* жолобки */}
        {ch.map((k, s) => {
          const [x0, y0, x1, y1] = chute(s);
          const dy = (1 - k) * -500;
          return k > 0.01 ? (
            <g key={s} transform={`translate(0 ${dy})`} filter="url(#paper)">
              <path d={`M${x0},${y0} L${x1},${y1}`} stroke="#e8d3ad" strokeWidth={30} strokeLinecap="round" />
              <path d={`M${x0},${y0 + 14} L${x1},${y1 + 14}`} stroke="#c79a6b" strokeWidth={8} strokeLinecap="round" />
            </g>
          ) : null;
        })}
        <Pip theme={theme} pose={pose} />
        <Surfaces f={f} />
        {[0, 1, 2].map((i) => {
          const b = button(f, i);
          if (!b.show || (bowlOn && f >= 126 && f < 292)) return null;
          return <Btn key={i} x={b.x} y={b.y} c={COLORS[i]} rot={b.rot} />;
        })}
        {showBowl && (
          <g transform={`translate(${bowlXY[0]} ${bowlXY[1]})`} filter="url(#paper)">
            <path d="M-110,0 Q-104,-110 0,-112 Q104,-110 110,0 Z" fill="#6aa7c9" />
            <rect x={-116} y={-8} width={232} height={14} rx={7} fill="#4f8fb3" />
          </g>
        )}
        {hits.filter(([at]) => f >= at && f < at + 14).map(([at, s]) => (
          <Star key={`${at}-${s}`} x={SX[s] + 70} y={STOP[s] - 70 - (f - at) * 3} s={0.9} color={COLORS[s]} o={lerp(f, [at, at + 14], [1, 0])} />
        ))}
        {f >= 232 && <Cloud theme={theme} x={cx} y={cy} scale={0.72 * (1 - clap * 0.06)} face={clap > 0 ? 'happy' : f >= 520 ? 'wink' : 'smile'} />}
        <FloatHearts f={f} at={540} x={pose.x} y={pose.base - 320} color={theme.heart} spread={130} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DBUTTONS.duration} />
      <Sound sfx={sfx} total={DBUTTONS.duration} musicVol={0.22} />
    </Frame>
  );
};
