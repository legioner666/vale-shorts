// pip-012 · Snow Day Sled · 20 с (600 кадрів)
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP012 = {id: 'Pip012', key: 'pip-012', duration: 600};
export const COVER012 = {frame: 200, title: "IT WON'T GO!", sub: 'Pip & Cloud'};

const theme = paper({sky: ['#a9cfe0', '#eef5f8'], hill: '#dfeaf0', ground: '#f6f9fb', groundDark: '#d9e6ed'});
// снігова гірка праворуч: росте 270–360
const PEAK = {x: 880, y: GROUND - 360};
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Snow day!'},
  {from: 60, to: 240, text: "It won't go…"},
  {from: 240, to: 420, text: 'A friend can help'},
  {from: 420, to: 600, text: 'Wheee!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [10, 'twinkle.wav', 0.3], [60, 'pop.wav', 0.6],
  [70, 'step.wav', 0.6], [80, 'step.wav', 0.6], [90, 'rustle.wav', 0.4], [130, 'step.wav', 0.6], [140, 'step.wav', 0.6], [175, 'pat.wav', 0.5], [190, 'pat.wav', 0.5], [210, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6], [242, 'pop.wav', 0.5], [270, 'twinkle.wav', 0.6], [300, 'pat.wav', 0.5], [330, 'pat.wav', 0.5], [360, 'step.wav', 0.5], [372, 'step.wav', 0.5], [384, 'step.wav', 0.5], [396, 'step.wav', 0.5],
  [420, 'pop.wav', 0.6], [424, 'whoosh.wav', 0.9], [432, 'grow.wav', 0.5], [470, 'rustle.wav', 0.7], [478, 'chime.wav', 0.6], [520, 'boing.wav', 0.4],
];

const hillK = (f: number) => lerp(f, [270, 360], [0, 1], Easing.out(Easing.cubic));
const slopeY = (x: number, k: number) => {
  // проста трикутна гірка: від x=430 до піку, далі до 1100
  const h = 360 * k;
  if (x <= 500 || x >= 1100) return GROUND;
  if (x <= PEAK.x) return GROUND - h * ((x - 500) / (PEAK.x - 500));
  return GROUND - h * ((1100 - x) / (1100 - PEAK.x));
};

// позиція санок і Піпа
const ride = (f: number) => {
  if (f < 60) return {x: 380, sit: false, rot: 0};
  if (f < 100) return {x: 380 + lerp(f, [60, 100], [0, 30]), sit: false, rot: 0}; // штовхає — ледь рухаються
  if (f < 160) return {x: 410, sit: false, rot: 0}; // тягне за мотузку
  if (f < 240) return {x: 410, sit: true, rot: Math.sin(f / 3) * 4}; // сидить і розгойдується
  if (f < 360) return {x: 410, sit: false, rot: 0};
  if (f < 410) {
    const x = 410 + lerp(f, [360, 410], [0, PEAK.x - 410]);
    return {x, sit: false, rot: 0};
  }
  if (f < 420) return {x: PEAK.x - 10, sit: true, rot: -38};
  const x = lerp(f, [420, 480], [PEAK.x - 10, 250], Easing.in(Easing.quad));
  return {x, sit: true, rot: x > 500 ? -38 : lerp(f, [470, 480], [-10, 0])};
};

const Sled: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#paper)">
    <path d="M-120,0 L110,0 Q150,0 150,-30" stroke="#9b6b4a" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-110} y={-48} width={210} height={30} rx={8} fill="#d1495b" />
    <rect x={-90} y={-22} width={12} height={22} fill="#9b6b4a" />
    <rect x={70} y={-22} width={12} height={22} fill="#9b6b4a" />
  </g>
);

export const Ep012Sled: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const k = hillK(f);
  const r = ride(f);
  const sy = r.x > 500 && r.x < 1100 ? slopeY(r.x, f >= 360 ? 1 : k) : GROUND;
  const sledRot = f >= 360 && f < 470 && r.x > 500 ? (r.x <= PEAK.x ? -38 : 0) : r.rot;
  // Піп
  let px = r.sit ? r.x : f < 100 ? r.x - 205 : f < 160 ? r.x + 260 : f >= 360 && f < 410 ? r.x + 140 : r.x - 205;
  if (f >= 240 && f < 360) px = 410 - 205;
  const onSlope = (x: number) => (x > 500 && x < 1100 ? slopeY(x, f >= 360 ? 1 : k) : GROUND);
  const base = r.sit ? sy - 30 : onSlope(px);
  const air = hop(f, 520, 538, 70) + (f >= 175 && f < 210 ? Math.abs(Math.sin(f / 3)) * 10 : 0);
  const sq = squash(f, 519, 0.18) + squash(f, 539, 0.2) + (f >= 70 && f < 160 ? 0.06 : 0);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  let look: [number, number] = [10, -4];
  if (f >= 60 && f < 100) {
    mood = 'determined';
    arms = {armL: [R + 10, -R * 0.6], armR: [R + 40, -R * 0.8]};
    lean = 14;
  } else if (f >= 100 && f < 160) {
    mood = 'determined';
    arms = {armL: [-R - 60, -R * 0.5], armR: [-R - 40, -R * 0.7]};
    lean = -14;
    look = [-12, 0];
  } else if (f >= 160 && f < 240) {
    mood = f < 205 ? 'determined' : 'sad';
  } else if (f >= 240 && f < 360) {
    mood = 'wow';
    look = [12, -12];
  } else if (f >= 360 && f < 410) {
    mood = 'determined';
    arms = {armL: ARMS.down.armL, armR: [-R - 60, -R * 0.6]};
    lean = -18;
    look = [-12, 0];
  } else if (f >= 410) {
    mood = 'joy';
    arms = f < 480 ? ARMS.up : ARMS.down;
    lean = f < 470 ? -10 : 0;
  }
  const pose: PipPose = {x: px, base: base - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 300, 560].some((b) => f >= b && f < b + 4), ...arms};
  const enter = springAt(f, 240, {damping: 14});
  const cx = -320 + enter * 1150;
  const cy = 760 + Math.sin(f / 9) * 8;
  const snowing = f >= 262 && f < 365;
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  const hk = f >= 360 ? 1 : k;
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        {hk > 0.01 && (
          <g filter="url(#paper)">
            <path d={`M470,${GROUND + 10} L${PEAK.x},${GROUND - 360 * hk} Q${PEAK.x + 30},${GROUND - 368 * hk} ${PEAK.x + 60},${GROUND - 350 * hk} L1140,${GROUND + 10} Z`} fill="#ffffff" />
            <path d={`M${PEAK.x + 30},${GROUND - 362 * hk} L${PEAK.x + 60},${GROUND - 350 * hk} L1140,${GROUND + 10} L${PEAK.x + 90},${GROUND + 10} Z`} fill="#d6e4ec" />
            <path d={`M520,${GROUND} L${PEAK.x - 20},${GROUND - 340 * hk}`} stroke="#c9d8e0" strokeWidth={6} strokeDasharray="30 26" opacity={0.7} />
          </g>
        )}
        {(f < 160 || (f >= 360 && f < 410)) && (
          <path d={`M${r.x + (f < 160 && f >= 100 ? 150 : -120)},${sy - 20} Q${(r.x + px) / 2},${sy + 10} ${px + (f >= 100 && f < 160 ? -R - 40 : f >= 360 ? -R - 60 : 0)},${pose.base - R * 0.6}`} stroke="#3a2e2a" strokeWidth={4} fill="none" opacity={f >= 100 && f < 160 || f >= 360 ? 1 : 0} />
        )}
        <Sled x={r.x} y={sy} rot={sledRot} />
        <Pip theme={theme} pose={pose} />
        {f >= 424 && f < 486 &&
          Array.from({length: 10}, (_, i) => {
            const p = ((f - 424 + i * 3) % 18) / 18;
            return <circle key={i} cx={r.x + 120 + p * 90} cy={sy - 10 - p * 70 + i * 3} r={10 - p * 6} fill="#ffffff" stroke="#c9d8e0" strokeWidth={2} opacity={1 - p} />;
          })}
        {snowing &&
          Array.from({length: 34}, (_, i) => (
            <circle key={i} cx={cx - 160 + random(`sx${i}`) * 320 + Math.sin(f / 8 + i) * 12} cy={cy + 80 + (((f - 262) * (6 + random(`sv${i}`) * 3) + random(`sy${i}`) * 700) % 700)} r={8 + random(`sr${i}`) * 5} fill="#ffffff" stroke="#c9d8e0" strokeWidth={2} />
          ))}
        {f >= 240 && <Cloud theme={theme} x={cx} y={cy} face={snowing ? 'happy' : f >= 420 ? 'wink' : 'smile'} />}
        <FloatHearts f={f} at={484} x={pose.x + 30} y={pose.base - 300} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP012.duration} />
      <Sound sfx={sfx} total={EP012.duration} />
    </Frame>
  );
};
