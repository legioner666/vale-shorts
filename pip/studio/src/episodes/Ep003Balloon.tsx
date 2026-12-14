// pip-003 · The Lost Balloon · 20 с (600 кадрів)
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, squash, Stage, Tree, wobble} from '../lib/kit';

export const EP003 = {id: 'Pip003', key: 'pip-003', duration: 600};
export const COVER003 = {frame: 560, title: 'Pip Lost His Balloon!', sub: 'Pip & Cloud'};

const theme = paper();
const caps: Cap[] = [
  {from: 0, to: 60, text: "Pip's favourite balloon"},
  {from: 60, to: 240, text: 'Come back!'},
  {from: 240, to: 420, text: 'A little help…'},
  {from: 420, to: 600, text: 'Thank you!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [60, 'whoosh.wav', 0.8],
  [62, 'pop.wav', 0.5],
  [96, 'boing.wav', 0.7],
  [118, 'thud.wav', 0.5],
  [150, 'rustle.wav', 0.5],
  [170, 'boing.wav', 0.7],
  [192, 'thud.wav', 0.5],
  [200, 'sad.wav', 0.5],
  [240, 'pop.wav', 0.6],
  [250, 'chirp.wav', 0.7],
  [282, 'chirp.wav', 0.6],
  [292, 'pat.wav', 0.5],
  [302, 'pat.wav', 0.5],
  [314, 'pluck.wav', 0.6],
  [330, 'chirp.wav', 0.6],
  [384, 'pop.wav', 0.6],
  [390, 'chime.wav', 0.5],
  [420, 'pop.wav', 0.6],
  [440, 'pluck.wav', 0.6],
  [452, 'chirp.wav', 0.8],
  [548, 'twinkle.wav', 0.5],
  [560, 'chime.wav', 0.4],
];

const PX = 330;
const STUCK: [number, number] = [612, 700];

const pipPose = (f: number): PipPose => {
  const air = hop(f, 96, 118, 200) + hop(f, 170, 192, 230) + hop(f, 384, 398, 60) + hop(f, 452, 466, 50);
  const sq = squash(f, 95, 0.2) + squash(f, 119, 0.22) + squash(f, 169, 0.2) + squash(f, 193, 0.25);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [8, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.reachR;
  if (f >= 60 && f < 96) mood = 'surprised';
  else if (f >= 96 && f < 200) {
    mood = air > 10 ? 'determined' : 'surprised';
    arms = air > 10 ? ARMS.up : ARMS.down;
  } else if (f >= 200 && f < 250) {
    mood = 'sad';
    arms = ARMS.front;
    look = [10, -14];
  } else if (f >= 250 && f < 380) {
    mood = 'wow';
    arms = ARMS.down;
    look = [12, -12];
  } else if (f >= 380 && f < 430) {
    mood = 'joy';
    arms = ARMS.reachR;
  } else if (f >= 430 && f < 452) {
    mood = 'happy';
    arms = {armL: ARMS.down.armL, armR: [R + 70, -R * 0.9]}; // протягує ягідку
    look = [12, 6];
  } else {
    mood = 'joy';
    arms = ARMS.reachR;
  }
  return {x: PX, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 230, 500].some((b) => f >= b && f < b + 4), ...arms};
};
const hand = (p: PipPose) => ({x: p.x + (p.armR ?? ARMS.down.armR)[0], y: p.base + (p.armR ?? ARMS.down.armR)[1] * (p.sy ?? 1)});

// ---------- пташка ----------
const birdState = (f: number, p: PipPose) => {
  const perch: [number, number] = [STUCK[0] + 20, STUCK[1] + 130];
  const nearPip: [number, number] = [p.x + 210, p.base - 360];
  const ground: [number, number] = [590, GROUND - 40];
  if (f < 240) return null;
  if (f < 280) {
    const k = lerp(f, [240, 280], [0, 1], Easing.out(Easing.cubic));
    return {x: 1180 + (perch[0] - 1180) * k, y: 420 + (perch[1] - 420) * k - Math.sin(k * Math.PI) * 60, flap: true, face: -1, peck: false};
  }
  if (f < 316) return {x: perch[0], y: perch[1], flap: false, face: -1, peck: f >= 288 && f < 312};
  if (f < 380) {
    const k = lerp(f, [316, 380], [0, 1]);
    return {x: perch[0] + (nearPip[0] - perch[0]) * k, y: perch[1] + (nearPip[1] - perch[1]) * k - Math.sin(k * Math.PI) * 80, flap: true, face: -1, peck: false};
  }
  if (f < 400) {
    const k = lerp(f, [380, 400], [0, 1]);
    return {x: nearPip[0] + (ground[0] - nearPip[0]) * k, y: nearPip[1] + (ground[1] - nearPip[1]) * k, flap: true, face: -1, peck: false};
  }
  if (f < 540) return {x: ground[0], y: ground[1] - hop(f, 452, 470, 60), flap: f >= 452 && f < 470, face: -1, peck: false};
  // сідає на кульку
  const top = balloonPos(f, p);
  const k = lerp(f, [540, 560], [0, 1]);
  return {x: ground[0] + (top[0] - ground[0]) * k, y: ground[1] + (top[1] - 140 - ground[1]) * k - Math.sin(k * Math.PI) * 60, flap: f < 560, face: -1, peck: false};
};

const balloonPos = (f: number, p: PipPose): [number, number] => {
  const h = hand(p);
  const held: [number, number] = [h.x + 40 + Math.sin(f / 13) * 10, h.y - 300 + Math.sin(f / 11) * 8];
  if (f < 62) return held;
  if (f < 150) {
    const k = lerp(f, [62, 150], [0, 1], Easing.inOut(Easing.sin));
    return [held[0] + (STUCK[0] - held[0]) * k + Math.sin(f / 6) * 20 * (1 - k), held[1] + (STUCK[1] - held[1]) * k];
  }
  if (f < 316) return [STUCK[0] + Math.sin(f / 5) * 4, STUCK[1]];
  if (f < 400) {
    const b = birdState(f, p)!;
    return [b.x - 10, b.y - 250];
  }
  return held;
};

const Bird: React.FC<{x: number; y: number; flap: boolean; peck: boolean; f: number}> = ({x, y, flap, peck, f}) => {
  const wing = flap ? Math.sin(f * 1.2) * 0.9 : 0.15;
  return (
    <g transform={`translate(${x} ${y}) scale(-1.7 1.7) rotate(${peck ? Math.sin(f * 1.5) * 18 : 0})`} filter="url(#paper)">
      <path d="M-50,0 L-80,-14 L-80,14 Z" fill="#4f8fc0" />
      <ellipse cx={0} cy={0} rx={55} ry={40} fill="#6aa7c9" />
      <ellipse cx={8} cy={12} rx={32} ry={22} fill="#dcecf3" />
      <path d={`M-10,-10 Q-30,${-10 - 70 * wing} 25,-12 Z`} fill="#4f8fc0" />
      <path d="M52,-6 L80,2 L52,10 Z" fill="#f6c85f" />
      <circle cx={30} cy={-12} r={7} fill="#3a2e2a" />
      <circle cx={32} cy={-14} r={2.5} fill="#fff" />
    </g>
  );
};

const Balloon: React.FC<{x: number; y: number; from: [number, number]; f: number}> = ({x, y, from, f}) => (
  <g>
    <path d={`M${from[0]},${from[1]} Q${(from[0] + x) / 2 + Math.sin(f / 7) * 18},${(from[1] + y + 95) / 2} ${x},${y + 95}`} stroke="#3a2e2a" strokeWidth={3} fill="none" />
    <g filter="url(#paper)">
      <ellipse cx={x} cy={y} rx={72} ry={88} fill="#d1495b" />
      <path d={`M${x - 10},${y + 92} L${x + 10},${y + 92} L${x},${y + 80} Z`} fill="#b83a4b" />
    </g>
    <ellipse cx={x - 26} cy={y - 34} rx={14} ry={24} fill="#ffffff" opacity={0.45} transform={`rotate(25 ${x - 26} ${y - 34})`} />
  </g>
);

export const Ep003Balloon: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const bird = birdState(f, pose);
  const [bx, by] = balloonPos(f, pose);
  const h = hand(pose);
  let from: [number, number] = [h.x, h.y];
  if (f >= 62 && f < 150) from = [bx + Math.sin(f / 4) * 30, by + 260];
  if (f >= 150 && f < 316) from = [STUCK[0] + 40, STUCK[1] + 150];
  if (f >= 316 && f < 400 && bird) from = [bird.x - 70, bird.y];
  const berry = f >= 430 && f < 452 ? {x: h.x + 10 + lerp(f, [440, 452], [0, 590 - h.x - 10 - 70]), y: h.y + lerp(f, [440, 452], [0, GROUND - 40 - h.y])} : null;
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Cloud theme={theme} x={170 + Math.sin(f / 30) * 20} y={760} face="sleepy" scale={0.7} />
        <Hills theme={theme} />
        <Tree theme={theme} branch={false} />
        <Ground theme={theme} />
        {f >= 60 && f < 150 && (
          <g stroke="#ffffff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={lerp(f, [60, 70], [0, 0.8]) * lerp(f, [120, 150], [1, 0])}>
            {[0, 1, 2].map((i) => {
              const x = 150 + ((f - 60) * 12 + i * 220) % 800;
              const y = 1050 + i * 110;
              return <path key={i} d={`M${x - 110},${y} Q${x - 50},${y - 28} ${x},${y} T${x + 80},${y - 8}`} />;
            })}
          </g>
        )}
        <ellipse cx={PX} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Balloon x={bx} y={by} from={from} f={f} />
        {berry && (
          <g filter="url(#paper)">
            <circle cx={berry.x} cy={berry.y} r={18} fill="#8e3b8f" />
            <circle cx={berry.x - 6} cy={berry.y - 6} r={5} fill="#fff" opacity={0.5} />
          </g>
        )}
        {bird && <Bird x={bird.x} y={bird.y} flap={bird.flap} peck={bird.peck} f={f} />}
        <FloatHearts f={f} at={456} x={(PX + 590) / 2} y={GROUND - 300} color={theme.heart} spread={160} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP003.duration} />
      <Sound sfx={sfx} total={EP003.duration} />
    </Frame>
  );
};
