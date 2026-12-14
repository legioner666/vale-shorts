// pip-009 · The Shadow · 20 с (600 кадрів)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Sun, wobble} from '../lib/kit';

export const EP009 = {id: 'Pip009', key: 'pip-009', duration: 600};
export const COVER009 = {frame: 470, title: "Pip Can't Escape His Shadow!", sub: 'Pip & Cloud'};

const theme = paper();
const SHADOW = '#2f2a3a';

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Who is that?!'},
  {from: 60, to: 270, text: 'It copies me!'},
  {from: 270, to: 420, text: 'Hello…?'},
  {from: 420, to: 600, text: 'Best dance partner'},
];
const steps = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 8)}, (_, i) => [a + i * 8, 'step.wav', 0.5] as Sfx);
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [34, 'pop.wav', 0.5],
  [40, 'boing.wav', 0.6],
  [60, 'pop.wav', 0.6],
  ...steps(62, 108),
  [130, 'pat.wav', 0.6],
  [176, 'boing.wav', 0.7],
  [199, 'thud.wav', 0.5],
  ...steps(212, 258),
  [270, 'pop.wav', 0.6],
  [285, 'pluck.wav', 0.6],
  [312, 'pluck.wav', 0.6],
  [345, 'pluck.wav', 0.6],
  [400, 'chime.wav', 0.4],
  [420, 'pop.wav', 0.6],
  [425, 'whoosh.wav', 0.4],
  [543, 'whoosh.wav', 0.5],
  [560, 'sad.wav', 0.4],
  [578, 'twinkle.wav', 0.6],
  [582, 'chime.wav', 0.5],
];

// ---------- поза Піпа ----------
const pipPose = (f: number): PipPose & {air: number} => {
  // рух по горизонталі
  let x = 400;
  if (f >= 60) x = 400 + lerp(f, [60, 110], [0, 330]);
  if (f >= 210) x = 730 - lerp(f, [210, 260], [0, 330]);
  const dancing = f >= 420 && f < 540;
  if (dancing) x = 400 + Math.sin(((f - 420) / 30) * Math.PI) * 70;
  const air =
    hop(f, 40, 56, 60) +
    hop(f, 176, 198, 230) +
    (dancing ? Math.abs(Math.sin(((f - 420) / 15) * Math.PI)) * 45 : 0) +
    hop(f, 580, 596, 70);
  const crouch = f >= 128 && f < 165 ? lerp(f, [128, 136], [0, 0.32]) - lerp(f, [158, 165], [0, 0.32]) : 0;
  const sq = squash(f, 39, 0.15) + squash(f, 57, 0.18) + squash(f, 175, 0.22) + squash(f, 199, 0.25) + crouch;
  const br = wobble(f);
  const running = (f >= 60 && f < 112) || (f >= 210 && f < 262);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [-10, 8];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  if (f < 30) mood = 'happy';
  else if (f < 60) mood = 'scared';
  else if (f < 270) {
    mood = running ? 'scared' : 'surprised';
    look = f < 210 ? [-12, 6] : [-12, 6];
    lean = running ? (f < 150 ? 9 : -9) : 0;
    if (f >= 176 && f < 198) arms = ARMS.up;
  } else if (f < 420) {
    mood = f < 330 ? 'surprised' : 'happy';
    arms = f >= 280 && f < 330 ? ARMS.waveR(f) : f >= 340 && f < 372 ? ARMS.up : ARMS.down;
  } else if (dancing) {
    mood = 'joy';
    look = [0, -4];
    const k = Math.sin(((f - 420) / 15) * Math.PI);
    arms = k > 0 ? {armL: ARMS.up.armL, armR: ARMS.down.armR} : {armL: ARMS.down.armL, armR: ARMS.up.armR};
    lean = Math.sin(((f - 420) / 30) * Math.PI) * 8;
  } else if (f < 576) {
    mood = 'sad';
    arms = ARMS.waveR(f);
  } else {
    mood = 'joy';
    arms = ARMS.up;
  }
  const runBob = running ? Math.abs(Math.sin(f / 2.5)) * 14 : 0;
  return {
    x,
    base: GROUND - air - runBob,
    air: air + runBob,
    sy: 1 - sq + br,
    sx: 1 + sq * 0.8 - br * 0.5,
    mood,
    look,
    lean,
    blink: [20, 300, 470].some((b) => f >= b && f < b + 4),
    ...arms,
  };
};

// Тінь: та сама поза, «покладена» на землю ліворуч (сонце праворуч)
const Shadow: React.FC<{pose: PipPose & {air: number}; f: number; o: number}> = ({pose, f, o}) => {
  const k = 1 - Math.min(pose.air, 300) / 700;
  const sh: PipPose = {...pose, base: 0, x: 0, lean: pose.lean ?? 0, mood: 'happy', silhouette: SHADOW, scale: k};
  // голова тіні в екранних координатах
  const hx = pose.x - 1.1 * R * 1.15 * k;
  const hy = GROUND + 4 + 0.42 * R * 1.15 * k;
  const eyesOn = f >= 26;
  const blink = [90, 330, 500].some((b) => f >= b && f < b + 4);
  return (
    <g opacity={o}>
      <g transform={`matrix(1 0 1.1 -0.42 ${pose.x} ${GROUND + 4})`} opacity={0.5}>
        <Pip theme={theme} pose={sh} />
      </g>
      {eyesOn &&
        [-30, 30].map((dx) => (
          <g key={dx}>
            <ellipse cx={hx + dx} cy={hy} rx={19} ry={blink ? 2 : 12 * Math.min(1, (f - 26) / 6)} fill="#ffffff" />
            {!blink && <circle cx={hx + dx + 6} cy={hy - 2} r={5.5} fill={SHADOW} />}
          </g>
        ))}
    </g>
  );
};

export const Ep009Shadow: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  // Хмарка: приходить потанцювати, потім закриває сонце й відходить
  const enter = springAt(f, 420, {damping: 14});
  let cx = -320 + enter * 560;
  let cy = 760 + (f >= 420 && f < 540 ? -Math.abs(Math.sin(((f - 420) / 15) * Math.PI)) * 30 : Math.sin(f / 9) * 8);
  if (f >= 540) {
    cx = 240 + lerp(f, [540, 556], [0, 610]) - lerp(f, [574, 590], [0, 330]);
    cy = 760 - lerp(f, [540, 556], [0, 40]) + lerp(f, [574, 590], [0, 40]);
  }
  const shadowO = 1 - lerp(f, [548, 556], [0, 1]) + lerp(f, [574, 582], [0, 1]);
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Sun theme={theme} x={850} y={720} f={f} />
        <Hills theme={theme} />
        <Ground theme={theme} />
        <Shadow pose={pose} f={f} o={shadowO} />
        <Pip theme={theme} pose={pose} />
        {f >= 420 && <Cloud theme={theme} x={cx} y={cy} face={f >= 548 && f < 576 ? 'wink' : 'happy'} />}
        <FloatHearts f={f} at={584} x={pose.x - 60} y={GROUND - 330} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP009.duration} />
      <Sound sfx={sfx} total={EP009.duration} boost={[420, 540]} />
    </Frame>
  );
};
