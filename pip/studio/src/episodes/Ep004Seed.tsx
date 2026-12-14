// pip-004 · The Shy Seed · 20 с (600 кадрів)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP004 = {id: 'Pip004', key: 'pip-004', duration: 600};
export const COVER004 = {frame: 470, title: 'This Seed Only Grows When You Look Away', sub: 'Pip & Cloud'};

const theme = paper();
const MX = 660;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Pip planted a seed'},
  {from: 60, to: 300, text: 'Grow! Please?'},
  {from: 300, to: 420, text: 'Ooh, a butterfly!'},
  {from: 420, to: 600, text: 'Patience works!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [18, 'drip.wav', 0.5],
  [30, 'drip.wav', 0.5],
  [42, 'drip.wav', 0.5],
  [60, 'pop.wav', 0.6],
  [80, 'tick.wav', 0.6],
  [140, 'tick.wav', 0.6],
  [200, 'step.wav', 0.6],
  [212, 'step.wav', 0.6],
  [224, 'step.wav', 0.6],
  [236, 'step.wav', 0.6],
  [248, 'step.wav', 0.6],
  [268, 'sad.wav', 0.45],
  [300, 'pop.wav', 0.6],
  [304, 'twinkle.wav', 0.4],
  [378, 'grow.wav', 0.8],
  [408, 'twinkle.wav', 0.6],
  [420, 'pop.wav', 0.6],
  [428, 'chime.wav', 0.6],
  [548, 'rustle.wav', 0.5],
  [562, 'boing.wav', 0.5],
];

const pipPose = (f: number): PipPose => {
  let x = 420 + lerp(f, [70, 92], [0, 50]) - lerp(f, [345, 385], [0, 190]) ;
  const tap = f >= 200 && f < 260 ? Math.abs(Math.sin(((f - 200) / 12) * Math.PI)) * 22 : 0;
  const air = tap + hop(f, 556, 574, 90);
  const sq = squash(f, 555, 0.18) + squash(f, 575, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, 8];
  let arms: {armL: [number, number]; armR: [number, number]} = {armL: ARMS.down.armL, armR: [R + 70, -R * 1.1]};
  let lean = 0;
  if (f >= 60 && f < 300) {
    arms = ARMS.front;
    lean = f < 150 ? lerp(f, [70, 92], [0, 16]) : lerp(f, [150, 175], [16, 28]) - lerp(f, [195, 205], [0, 28]);
    mood = f < 200 ? 'determined' : f < 262 ? 'determined' : 'sad';
    look = [12, 12];
  } else if (f >= 300 && f < 420) {
    mood = 'wow';
    look = f < 330 ? [12, -12] : [-12, -10];
    arms = ARMS.down;
  } else if (f >= 420) {
    mood = f < 450 ? 'wow' : f < 545 ? 'joy' : f < 556 ? 'surprised' : 'joy';
    look = [12, -12];
    arms = f >= 450 ? ARMS.up : ARMS.down;
  }
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [120, 320, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const WateringCan: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) rotate(25)`} filter="url(#paper)">
    <rect x={-40} y={-35} width={80} height={70} rx={14} fill="#6aa7c9" />
    <path d="M38,-10 L95,-40 L100,-30 L40,8 Z" fill="#4f8fc0" />
    <path d="M-38,-20 Q-75,0 -38,22" stroke="#4f8fc0" strokeWidth={10} fill="none" />
  </g>
);

const Flower: React.FC<{f: number}> = ({f}) => {
  const g = springAt(f, 378, {damping: 11}, 40);
  const h = 470 * g;
  const shy = lerp(f, [545, 562], [0, 1]) - lerp(f, [574, 590], [0, 0.65]);
  if (h < 3) return null;
  const top = GROUND - h;
  const headS = Math.min(1, g * 1.2);
  return (
    <g>
      <g filter="url(#paper)">
        <path d={`M${MX},${GROUND} Q${MX - 30},${GROUND - h * 0.5} ${MX},${top}`} stroke="#7cbf5a" strokeWidth={26} fill="none" strokeLinecap="round" />
        {h > 200 && (
          <>
            <ellipse cx={MX - 60} cy={GROUND - h * 0.35} rx={62} ry={24} fill="#6aa84f" transform={`rotate(-25 ${MX - 60} ${GROUND - h * 0.35})`} />
            <ellipse cx={MX + 55} cy={GROUND - h * 0.55} rx={62} ry={24} fill="#6aa84f" transform={`rotate(25 ${MX + 55} ${GROUND - h * 0.55})`} />
          </>
        )}
      </g>
      <g transform={`translate(${MX} ${top}) scale(${headS}) rotate(${Math.sin(f / 12) * 4})`}>
        <g filter="url(#paper)">
          {Array.from({length: 8}, (_, i) => (
            <ellipse key={i} cx={0} cy={-78} rx={42} ry={62} fill={i % 2 ? '#e56b8a' : '#f08fa8'} transform={`rotate(${i * 45})`} />
          ))}
          <circle r={56} fill="#f6c85f" />
        </g>
        <g stroke="#3a2e2a" strokeWidth={6} strokeLinecap="round" fill="none">
          <path d="M-26,-8 Q-18,-18 -10,-8" />
          <path d="M10,-8 Q18,-18 26,-8" />
          <path d="M-14,16 Q0,28 14,16" />
        </g>
        <ellipse cx={-32} cy={10} rx={10} ry={6} fill="#e56b8a" opacity={0.6} />
        <ellipse cx={32} cy={10} rx={10} ry={6} fill="#e56b8a" opacity={0.6} />
        {shy > 0.01 && (
          <g filter="url(#paper)">
            <ellipse cx={-30 * shy - 60 * (1 - shy)} cy={-4} rx={42} ry={62} fill="#f08fa8" transform={`rotate(${-20 + 20 * (1 - shy)})`} opacity={Math.min(1, shy * 3)} />
            <ellipse cx={30 * shy + 60 * (1 - shy)} cy={-4} rx={42} ry={62} fill="#e56b8a" transform={`rotate(${20 - 20 * (1 - shy)})`} opacity={Math.min(1, shy * 3)} />
          </g>
        )}
      </g>
    </g>
  );
};

const Butterfly: React.FC<{f: number}> = ({f}) => {
  if (f < 300 || f > 430) return null;
  const k = (f - 300) / 130;
  const x = 1150 - k * 1250;
  const y = 980 + Math.sin(k * 10) * 60;
  const flap = 0.25 + Math.abs(Math.sin(f * 0.6)) * 0.75;
  return (
    <g transform={`translate(${x} ${y}) scale(1.4)`} filter="url(#paper)">
      <g transform={`scale(${flap} 1)`}>
        <ellipse cx={-30} cy={-18} rx={30} ry={24} fill="#6aa7c9" />
        <ellipse cx={30} cy={-18} rx={30} ry={24} fill="#6aa7c9" />
        <ellipse cx={-22} cy={16} rx={20} ry={16} fill="#f6c85f" />
        <ellipse cx={22} cy={16} rx={20} ry={16} fill="#f6c85f" />
      </g>
      <ellipse cx={0} cy={0} rx={6} ry={28} fill="#3a2e2a" />
    </g>
  );
};

export const Ep004Seed: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const canOn = f < 60;
  const spout = {x: pose.x + R + 70 + 85, y: pose.base - R * 1.1 - 20};
  const cloudIn = springAt(f, 300, {damping: 14});
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[120, 250, 900, 980]} />
        <g filter="url(#paper)">
          <ellipse cx={MX} cy={GROUND + 4} rx={95} ry={28} fill="#9b6b4a" />
        </g>
        <Flower f={f} />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {canOn && <WateringCan x={pose.x + R + 95} y={pose.base - R * 1.1 - 10} />}
        {canOn &&
          [0, 1, 2, 3].map((i) => {
            const p = ((f + i * 9) % 36) / 36;
            return f > 12 && f < 56 ? <ellipse key={i} cx={spout.x + 20 + p * 30} cy={spout.y + p * (GROUND - spout.y - 10)} rx={7} ry={12} fill="#6aa7c9" opacity={1 - p * 0.3} /> : null;
          })}
        {f >= 300 && <Cloud theme={theme} x={-300 + cloudIn * 520} y={800 + Math.sin(f / 9) * 10} face={f < 420 ? 'wink' : 'happy'} scale={0.85} />}
        <Butterfly f={f} />
        <Burst f={f} at={404} x={MX} y={GROUND - 470} color={theme.sparkle} />
        <FloatHearts f={f} at={452} x={(pose.x + MX) / 2} y={GROUND - 380} color={theme.heart} spread={180} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP004.duration} />
      <Sound sfx={sfx} total={EP004.duration} />
    </Frame>
  );
};
