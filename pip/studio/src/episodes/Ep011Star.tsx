// pip-011 · The Christmas Star · 20 с (600 кадрів) — вихід 24.12
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP011 = {id: 'Pip011', key: 'pip-011', duration: 600};
export const COVER011 = {frame: 170, title: 'TOO HIGH!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#8fb7d6', '#e8f1f6'], hill: '#dfeaf0', ground: '#f6f9fb', groundDark: '#d9e6ed'});
const TX = 720;
const TOP = GROUND - 660;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'The star goes on top!'},
  {from: 60, to: 240, text: 'Too high…'},
  {from: 240, to: 420, text: 'A friend can help'},
  {from: 420, to: 600, text: 'Merry Christmas!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [20, 'twinkle.wav', 0.3], [60, 'pop.wav', 0.6],
  [70, 'boing.wav', 0.6], [90, 'thud.wav', 0.4], [100, 'boing.wav', 0.6], [122, 'thud.wav', 0.4],
  [150, 'rustle.wav', 0.5], [178, 'step.wav', 0.6], [196, 'rustle.wav', 0.4], [205, 'thud.wav', 0.8], [212, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6], [242, 'pop.wav', 0.5], [300, 'boing.wav', 0.5], [318, 'grow.wav', 0.6],
  [380, 'pop.wav', 0.8], [384, 'chime.wav', 0.5], [420, 'pop.wav', 0.6], [425, 'twinkle.wav', 0.7], [450, 'chime.wav', 0.6], [520, 'twinkle.wav', 0.4],
];

const cloudY = (f: number) => (f < 300 ? 1480 : 1480 - lerp(f, [318, 372], [0, 320]));
const cloudX = (f: number) => {
  const enter = springAt(f, 240, {damping: 14});
  return -320 + enter * 840;
};

const pipPose = (f: number): PipPose => {
  let x = 380;
  let base = GROUND;
  let air = hop(f, 70, 90, 170) + hop(f, 100, 122, 200);
  let lean = 0;
  if (f >= 150 && f < 178) x = 380 + lerp(f, [150, 178], [0, 150]);
  if (f >= 178 && f < 205) {
    x = 530;
    base = GROUND - 90 - Math.sin(f * 0.9) * 4;
    lean = Math.sin(f * 0.7) * 6;
  }
  if (f >= 205 && f < 300) x = 530;
  if (f >= 205 && f < 215) air = hop(f, 205, 215, 30);
  if (f >= 290 && f < 318) {
    x = 530;
    air = hop(f, 296, 314, 120);
  }
  if (f >= 300) {
    x = 530;
    base = cloudY(f) - 96;
  }
  const holding = f < 378;
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, -14];
  let arms: {armL: [number, number]; armR: [number, number]} = holding ? {armL: ARMS.down.armL, armR: [R + 40, -R * 1.5]} : ARMS.up;
  if (f >= 60 && f < 205) mood = 'determined';
  if (f >= 178 && f < 205) arms = {armL: [-R - 60, -R * 1.7], armR: [R + 80, -2 * R - 20]};
  if (f >= 205 && f < 240) mood = 'sad';
  if (f >= 240 && f < 318) {
    mood = 'wow';
    look = [-12, -8];
  }
  if (f >= 340 && f < 384) arms = ARMS.reachR;
  if (f >= 384) mood = 'joy';
  const sq = squash(f, 69, 0.18) + squash(f, 91, 0.2) + squash(f, 99, 0.18) + squash(f, 123, 0.2) + squash(f, 215, 0.3, 8);
  const br = wobble(f);
  return {x, base: base - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 260, 520].some((b) => f >= b && f < b + 4), ...arms};
};

const STAR = 'M0,-58 L16,-18 L58,-18 L24,8 L36,50 L0,25 L-36,50 L-24,8 L-58,-18 L-16,-18 Z';
const BULBS = Array.from({length: 13}, (_, i) => {
  const k = i / 12;
  const y = GROUND - 120 - k * 470;
  const half = 250 - k * 170;
  const side = i % 2 ? 1 : -1;
  return {x: TX + side * half * 0.75 * (0.5 + 0.5 * random(`b${i}`)), y, c: ['#e63946', '#f6c85f', '#6aa7c9', '#7cbf5a'][i % 4]};
});

const Tree: React.FC<{f: number}> = ({f}) => {
  const lit = (i: number) => f >= 425 + i * 2;
  const tier = (w: number, y0: number, y1: number, c: string) => <path d={`M${TX - w},${y0} L${TX},${y1} L${TX + w},${y0} Z`} fill={c} />;
  return (
    <g>
      <g filter="url(#paper)">
        <rect x={TX - 30} y={GROUND - 70} width={60} height={80} fill="#9b6b4a" />
        {tier(270, GROUND - 50, GROUND - 360, '#3f8f4e')}
        {tier(215, GROUND - 260, GROUND - 530, '#4b9e59')}
        {tier(155, GROUND - 440, TOP, '#56ad64')}
        {[[-120, -150, '#d1495b'], [90, -200, '#6aa7c9'], [-60, -330, '#f6c85f'], [110, -380, '#d1495b'], [-40, -470, '#6aa7c9'], [50, -560, '#f6c85f']].map(([dx, dy, c], i) => (
          <circle key={i} cx={TX + (dx as number)} cy={GROUND + (dy as number)} r={20} fill={c as string} />
        ))}
      </g>
      <path d={`M${TX - 230},${GROUND - 120} Q${TX},${GROUND - 70} ${TX + 220},${GROUND - 160} M${TX - 170},${GROUND - 300} Q${TX},${GROUND - 250} ${TX + 170},${GROUND - 330} M${TX - 110},${GROUND - 470} Q${TX},${GROUND - 430} ${TX + 110},${GROUND - 500}`} stroke="#3a2e2a" strokeWidth={3} fill="none" opacity={0.6} />
      {BULBS.map((b, i) => (
        <g key={i}>
          {lit(i) && <circle cx={b.x} cy={b.y} r={26} fill={b.c} opacity={0.35 + 0.25 * Math.sin(f / 4 + i)} />}
          <circle cx={b.x} cy={b.y} r={10} fill={lit(i) ? b.c : '#9aa3a8'} />
        </g>
      ))}
    </g>
  );
};

export const Ep011Star: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const placed = f >= 380;
  const hand = {x: pose.x + (pose.armR ?? ARMS.down.armR)[0], y: pose.base + (pose.armR ?? ARMS.down.armR)[1]};
  const starPos = placed ? {x: TX, y: TOP - 30} : f >= 205 && f < 300 ? {x: 610, y: GROUND - 30} : {x: hand.x + 20, y: hand.y - 40};
  const starFly = f >= 372 && f < 380 ? lerp(f, [372, 380], [0, 1]) : placed ? 1 : 0;
  const sp = {x: starPos.x, y: starPos.y};
  if (f >= 372 && f < 380) {
    sp.x = hand.x + 20 + (TX - hand.x - 20) * starFly;
    sp.y = hand.y - 40 + (TOP - 30 - hand.y + 40) * starFly;
  }
  const glow = lerp(f, [384, 400], [0, 1]);
  const stoolFall = f >= 196 ? lerp(f, [196, 210], [0, 80]) : 0;
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <Tree f={f} />
        {f >= 150 && f < 300 && (
          <g transform={`translate(${530 + (f >= 196 ? lerp(f, [196, 210], [0, 70]) : 0)} ${GROUND}) rotate(${stoolFall})`} filter="url(#paper)">
            <rect x={-60} y={-90} width={120} height={22} rx={5} fill="#c9a27a" />
            <rect x={-50} y={-70} width={16} height={70} fill="#9b6b4a" />
            <rect x={34} y={-70} width={16} height={70} fill="#9b6b4a" />
          </g>
        )}
        {glow > 0 && <circle cx={TX} cy={TOP - 30} r={140 * glow} fill="#fff3b0" opacity={0.45} />}
        <g transform={`translate(${sp.x} ${sp.y}) rotate(${placed ? 0 : -12})`} filter="url(#paper)">
          <path d={STAR} fill="#f6c85f" />
        </g>
        {f >= 240 && <Cloud theme={theme} x={cloudX(f)} y={cloudY(f) + Math.sin(f / 9) * 6} face={f >= 318 && f < 380 ? 'puff' : 'happy'} puff={f >= 318 && f < 372 ? 0.5 : 0} />}
        <Pip theme={theme} pose={pose} />
        {f >= 430 &&
          Array.from({length: 24}, (_, i) => (
            <circle key={i} cx={60 + random(`s${i}`) * 960} cy={620 + (((f - 430) * (3 + random(`v${i}`) * 2) + random(`y${i}`) * 900) % 900)} r={6 + random(`r${i}`) * 5} fill="#ffffff" stroke="#c9d8e0" strokeWidth={2} />
          ))}
        <Burst f={f} at={384} x={TX} y={TOP - 30} color="#f6c85f" n={10} dist={260} />
        <FloatHearts f={f} at={440} x={pose.x + 40} y={pose.base - 300} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP011.duration} />
      <Sound sfx={sfx} total={EP011.duration} />
    </Frame>
  );
};
