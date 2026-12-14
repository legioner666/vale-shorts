// pip-001 · The Kite · 20 с (600 кадрів)
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP001 = {id: 'Pip001', key: 'pip-001', duration: 600};
export const COVER001 = {frame: 520, title: 'Pip Needs Wind for His Kite!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Pip wants to fly a kite'},
  {from: 60, to: 240, text: 'No wind…'},
  {from: 240, to: 390, text: 'A friend can help'},
  {from: 390, to: 600, text: 'Up we go!'},
];
const steps = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 8)}, (_, i) => [a + i * 8, 'step.wav', 0.5] as Sfx);
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [60, 'pop.wav', 0.6],
  ...steps(66, 120),
  [70, 'rustle.wav', 0.5],
  [100, 'rustle.wav', 0.5],
  [150, 'whoosh.wav', 0.4],
  [199, 'thud.wav', 0.7],
  [206, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6],
  [242, 'pop.wav', 0.5],
  [298, 'puff.wav', 0.9],
  [305, 'whoosh.wav', 0.7],
  [332, 'rustle.wav', 0.5],
  [390, 'pop.wav', 0.6],
  [400, 'grow.wav', 0.6],
  [430, 'chime.wav', 0.6],
  [520, 'twinkle.wav', 0.5],
];

const pipPose = (f: number): PipPose => {
  let x = 300 + lerp(f, [66, 120], [0, 220]);
  const lift = lerp(f, [400, 470], [0, 300], Easing.inOut(Easing.sin));
  const float = f > 470 ? Math.sin((f - 470) / 14) * 16 : 0;
  x -= lerp(f, [400, 470], [0, 40]);
  const running = f >= 66 && f < 122;
  const runBob = running ? Math.abs(Math.sin(f / 2.5)) * 14 : 0;
  const air = hop(f, 152, 166, 50) + runBob;
  const sq = squash(f, 200, 0.3, 8) + squash(f, 151, 0.15) + (f >= 200 && f < 240 ? 0.08 : 0);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, -10];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.reachR;
  let lean = 0;
  if (f >= 60 && f < 150) {
    mood = 'determined';
    look = [12, 0];
    lean = running ? 10 : 0;
    arms = {armL: ARMS.down.armL, armR: [-R - 40, -60]};
  } else if (f >= 150 && f < 200) {
    mood = 'wow';
    look = [4, -14];
    arms = ARMS.up;
  } else if (f >= 200 && f < 240) {
    mood = 'sad';
    look = [0, -10];
    arms = ARMS.down;
  } else if (f >= 240 && f < 330) {
    mood = 'surprised';
    look = [-12, -10];
    arms = ARMS.down;
  } else if (f >= 330 && f < 400) {
    mood = 'wow';
    arms = ARMS.up;
  } else if (f >= 400) {
    mood = 'joy';
    look = [10, -10];
    arms = {armL: ARMS.up.armL, armR: [R + 40, -R * 2]};
  }
  return {x, base: GROUND - lift - float - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, lean, blink: [40, 260, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const handOf = (p: PipPose) => {
  const a = p.armR ?? ARMS.down.armR;
  const sx = p.sx ?? 1;
  const sy = p.sy ?? 1;
  return {x: p.x + a[0] * sx, y: p.base + a[1] * sy};
};

const kiteState = (f: number, p: PipPose) => {
  const head = {x: p.x - 10, y: p.base - 2 * R * (p.sy ?? 1) - 100, rot: -18};
  const hand = handOf(p);
  if (f < 66) return {x: hand.x + 40, y: hand.y - 120, rot: 12, flying: false};
  if (f < 150) {
    const bump = Math.abs(Math.sin(f / 3)) * 10;
    return {x: p.x - 230, y: GROUND - 30 - bump, rot: 75, flying: false};
  }
  if (f < 200) {
    const k = (f - 150) / 50;
    const startX = p.x - 230;
    const x = startX + (head.x - startX) * k;
    const y = GROUND - 30 - Math.sin(k * Math.PI) * 520 + (head.y - (GROUND - 30)) * k;
    return {x, y, rot: 75 - 93 * k + Math.sin(f / 2) * 10, flying: false};
  }
  if (f < 332) return {...head, flying: false};
  const fly = {x: p.x + 290 + Math.sin(f / 11) * 18, y: p.base - 560 + Math.sin(f / 8) * 14, rot: 8 + Math.sin(f / 9) * 6};
  const k = lerp(f, [332, 380], [0, 1], Easing.out(Easing.cubic));
  return {x: head.x + (fly.x - head.x) * k, y: head.y + (fly.y - head.y) * k, rot: head.rot + (fly.rot - head.rot) * k, flying: true};
};

const Kite: React.FC<{x: number; y: number; rot: number; f: number; flying: boolean}> = ({x, y, rot, f, flying}) => {
  const tail = Array.from({length: 7}, (_, i) => {
    const t = i / 6;
    const amp = flying ? 22 : 6;
    return [Math.sin(f / 4 + i * 0.9) * amp * t, 110 + t * 190] as [number, number];
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0,110 ${tail.map(([tx, ty]) => `L${tx},${ty}`).join(' ')}`} stroke="#3a2e2a" strokeWidth={4} fill="none" />
      {[2, 4, 6].map((i) => (
        <g key={i} transform={`translate(${tail[i][0]} ${tail[i][1]}) rotate(${Math.sin(f / 4 + i) * 20})`} filter="url(#paper)">
          <path d="M-16,-10 L0,0 L-16,10 Z M16,-10 L0,0 L16,10 Z" fill={i === 4 ? '#f6c85f' : '#d1495b'} />
        </g>
      ))}
      <g filter="url(#paper)">
        <path d="M0,-90 L65,0 L0,110 Z" fill="#d1495b" />
        <path d="M0,-90 L-65,0 L0,110 Z" fill="#f6c85f" />
        <path d="M0,-90 L0,110 M-65,0 L65,0" stroke="#9b6b4a" strokeWidth={5} />
      </g>
      <g stroke="#3a2e2a" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M-30,-18 Q-22,-28 -14,-18" />
        <path d="M14,-18 Q22,-28 30,-18" />
        <path d="M-14,10 Q0,22 14,10" />
      </g>
    </g>
  );
};

const Wind: React.FC<{f: number}> = ({f}) => {
  const strong = f >= 300 && f < 370;
  const gentle = f >= 370;
  if (!strong && !gentle) return null;
  return (
    <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeWidth={strong ? 10 : 6} opacity={strong ? 0.9 : 0.55}>
      {Array.from({length: strong ? 5 : 3}, (_, i) => {
        const period = strong ? 34 : 60;
        const p = (((f - 300) / period + i / (strong ? 5 : 3)) % 1 + 1) % 1;
        const x = 380 + p * 650;
        const y = 760 + i * (strong ? 90 : 160) + Math.sin(p * 6 + i) * 20;
        return <path key={i} d={`M${x - 120},${y} Q${x - 60},${y - 30} ${x},${y} T${x + 90},${y - 10}`} opacity={Math.sin(p * Math.PI)} />;
      })}
    </g>
  );
};

export const Ep001Kite: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const kite = kiteState(f, pose);
  const hand = handOf(pose);
  const enter = springAt(f, 240, {damping: 14});
  const cx = -320 + enter * 560 + (f > 470 ? Math.sin(f / 16) * 20 : 0);
  const cy = 800 + Math.sin(f / 9) * 10;
  const puff = lerp(f, [268, 296], [0, 1]) * (1 - lerp(f, [300, 345], [0, 1]));
  const face = f >= 268 && f < 345 ? 'puff' : f >= 400 ? 'happy' : 'smile';
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  const kiteBottom = {x: kite.x - Math.sin((kite.rot * Math.PI) / 180) * 110, y: kite.y + Math.cos((kite.rot * Math.PI) / 180) * 110};
  const showString = f < 150 || f >= 332;
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} />
        {pose.base > GROUND - 40 && <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />}
        <Wind f={f} />
        {showString && (
          <path
            d={`M${hand.x},${hand.y} Q${(hand.x + kiteBottom.x) / 2},${Math.max(hand.y, kiteBottom.y) + 40} ${kiteBottom.x},${kiteBottom.y}`}
            stroke="#3a2e2a"
            strokeWidth={3}
            fill="none"
          />
        )}
        {f < 200 && <Kite {...kite} f={f} />}
        <Pip theme={theme} pose={pose} />
        {f >= 200 && <Kite {...kite} f={f} />}
        <Cloud theme={theme} x={cx} y={cy} face={face} puff={puff} />
        <FloatHearts f={f} at={430} x={pose.x + 80} y={pose.base - 330} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP001.duration} />
      <Sound sfx={sfx} total={EP001.duration} />
    </Frame>
  );
};
