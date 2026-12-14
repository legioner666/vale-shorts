// pip-007 · The Too-Big Cake · 20 с (600 кадрів)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, squash, Stage, wobble} from '../lib/kit';

export const EP007 = {id: 'Pip007', key: 'pip-007', duration: 600};
export const COVER007 = {frame: 380, title: 'Tiny Ants Carry Pip’s Big Cake!', sub: 'Pip & Cloud'};

const theme = paper();
const N_ANTS = 6;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'A cake for Cloud!'},
  {from: 60, to: 240, text: 'Too heavy…'},
  {from: 240, to: 420, text: 'Teamwork!'},
  {from: 420, to: 600, text: 'Sharing is sweet'},
];
const marchTicks = Array.from({length: 12}, (_, i) => [244 + i * 5, 'pat.wav', 0.35] as [number, string, number]);
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [20, 'twinkle.wav', 0.4],
  [60, 'pop.wav', 0.6],
  [80, 'step.wav', 0.6],
  [96, 'step.wav', 0.6],
  [112, 'step.wav', 0.6],
  [150, 'boing.wav', 0.4],
  [192, 'thud.wav', 0.7],
  [200, 'sad.wav', 0.5],
  [240, 'pop.wav', 0.6],
  ...marchTicks,
  [304, 'grow.wav', 0.5],
  [330, 'pat.wav', 0.4],
  [350, 'pat.wav', 0.4],
  [370, 'pat.wav', 0.4],
  [390, 'pat.wav', 0.4],
  [420, 'pop.wav', 0.6],
  [428, 'puff.wav', 0.9],
  [452, 'chime.wav', 0.6],
  [480, 'pop.wav', 0.5],
  [486, 'pop.wav', 0.5],
  [492, 'pop.wav', 0.5],
  [520, 'twinkle.wav', 0.5],
];

const cakeX = (f: number) => 480 + lerp(f, [325, 410], [0, 250]);
const cakeLift = (f: number) => lerp(f, [300, 318], [0, 62]) - lerp(f, [410, 420], [0, 62]);
const cakeWobble = (f: number) => (f >= 70 && f < 180 ? Math.sin(f / 2) * 2 : 0);

const pipPose = (f: number): PipPose => {
  let x = 200;
  let lean = 0;
  let mood: PipPose['mood'] = 'proud';
  let look: [number, number] = [12, -6];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.up;
  const strain = f >= 70 && f < 190;
  if (strain) {
    x = 240 + Math.sin(f / 3) * 4;
    lean = f < 130 ? 16 : 6;
    mood = 'determined';
    look = [12, 0];
    arms = f < 130 ? {armL: [R + 10, -R * 0.8], armR: [R + 40, -R * 1.1]} : {armL: [R + 10, -R * 0.4], armR: [R + 40, -R * 0.3]};
  } else if (f >= 190 && f < 240) {
    mood = 'sad';
    arms = ARMS.down;
    look = [10, 6];
  } else if (f >= 240 && f < 420) {
    mood = 'wow';
    look = f < 300 ? [-12, 8] : [12, -4];
    arms = ARMS.down;
    x = 200 + lerp(f, [330, 410], [0, 210]);
  } else if (f >= 420) {
    x = 410;
    mood = 'joy';
    arms = f > 455 ? ARMS.up : ARMS.down;
  }
  const air = hop(f, 456, 476, 90) + hop(f, 520, 538, 50);
  const sq = squash(f, 192, 0.32, 8) + (f >= 130 && f < 190 ? 0.12 : 0) + squash(f, 455, 0.18) + squash(f, 477, 0.2);
  const br = wobble(f);
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 260, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const Cake: React.FC<{x: number; y: number; f: number; lit: boolean}> = ({x, y, f, lit}) => {
  const drip = (w: number, yy: number, c: string) => (
    <path d={`M${-w / 2},${yy} ${Array.from({length: 6}, (_, i) => `Q${-w / 2 + (w / 6) * (i + 0.5)},${yy + (i % 2 ? 26 : 14)} ${-w / 2 + (w / 6) * (i + 1)},${yy}`).join(' ')} L${w / 2},${yy - 18} L${-w / 2},${yy - 18} Z`} fill={c} />
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <g filter="url(#paper)">
        <rect x={-150} y={-120} width={300} height={120} rx={10} fill="#f2c48d" />
        {drip(300, -100, '#f08fa8')}
        <rect x={-110} y={-215} width={220} height={100} rx={10} fill="#f2c48d" />
        {drip(220, -195, '#fbf7ef')}
        <rect x={-70} y={-290} width={140} height={80} rx={10} fill="#f2c48d" />
        {drip(140, -272, '#f08fa8')}
        {[-90, -30, 30, 90].map((dx) => (
          <circle key={dx} cx={dx} cy={-60} r={11} fill="#d1495b" />
        ))}
        <rect x={-8} y={-360} width={16} height={72} rx={4} fill="#6aa7c9" />
      </g>
      {lit && <ellipse cx={0} cy={-378 + Math.sin(f / 1.5) * 2} rx={11 + Math.sin(f) * 2} ry={20} fill="#f6a03c" />}
      {lit && <ellipse cx={0} cy={-372} rx={5} ry={9} fill="#fff3b0" />}
    </g>
  );
};

const Ant: React.FC<{x: number; y: number; f: number; carry?: boolean; dir?: number; crumb?: boolean}> = ({x, y, f, dir = 1, crumb}) => {
  const step = Math.sin(f * 1.3 + x) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * 2.3} 2.3)`}>
      {[-10, 2, 14].map((lx, i) => (
        <path key={i} d={`M${lx},-8 L${lx + (i % 2 ? step : -step)},4`} stroke="#2a2230" strokeWidth={3} strokeLinecap="round" />
      ))}
      <circle cx={-16} cy={-14} r={9} fill="#2a2230" />
      <circle cx={2} cy={-15} r={7} fill="#2a2230" />
      <circle cx={18} cy={-18} r={9} fill="#2a2230" />
      <circle cx={21} cy={-20} r={2.5} fill="#ffffff" />
      <path d="M24,-25 Q30,-40 38,-38 M20,-26 Q22,-42 30,-44" stroke="#2a2230" strokeWidth={2.5} fill="none" />
      {crumb && <rect x={-8} y={-34} width={18} height={12} rx={3} fill="#f2c48d" />}
    </g>
  );
};

export const Ep007Cake: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const cx = cakeX(f) + cakeWobble(f);
  const cy = GROUND - cakeLift(f);
  const lit = f < 440;
  const puff = lerp(f, [418, 430], [0, 1]) * (1 - lerp(f, [434, 452], [0, 1]));
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  // мурахи: колона з лівого краю → під торт → несуть → отримують крихти й ідуть
  const ants = Array.from({length: N_ANTS}, (_, i) => {
    const slot = cx - 135 + (i / (N_ANTS - 1)) * 270;
    if (f < 244) return null;
    if (f < 300) {
      const x = -100 + (f - 244 - i * 6) * 12;
      return {x: Math.min(x, slot), y: GROUND + 6, dir: 1, crumb: false};
    }
    if (f < 480) return {x: slot, y: GROUND + 8, dir: 1, crumb: false};
    if (f < 510) return {x: slot, y: GROUND + 8 - (f >= 480 + (i % 3) * 6 && f < 492 + (i % 3) * 6 ? 20 : 0), dir: 1, crumb: f >= 480 + (i % 3) * 6};
    return {x: slot - (f - 510) * 9, y: GROUND + 8, dir: -1, crumb: true};
  });
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} />
        <Cloud theme={theme} x={830} y={900 + Math.sin(f / 9) * 8} face={f >= 418 && f < 452 ? 'puff' : f > 452 ? 'happy' : 'smile'} puff={puff} scale={0.85} />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Cake x={cx} y={cy} f={f} lit={lit} />
        {f >= 440 && f < 470 && <path d={`M${cx},${cy - 380} q-14,-30 0,-60 q14,-30 0,-60`} stroke="#bbbbbb" strokeWidth={6} fill="none" opacity={lerp(f, [440, 470], [0.9, 0])} />}
        <Pip theme={theme} pose={pose} />
        {ants.map((a, i) => (a ? <Ant key={i} x={a.x} y={a.y} f={f + i * 3} dir={a.dir} crumb={a.crumb} /> : null))}
        <FloatHearts f={f} at={460} x={(pose.x + cx) / 2 + 60} y={GROUND - 460} color={theme.heart} spread={190} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP007.duration} />
      <Sound sfx={sfx} total={EP007.duration} />
    </Frame>
  );
};
