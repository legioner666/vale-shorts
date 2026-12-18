// ЧЕРНЕТКА pip-031 · The Paper Bridge · 20 с (600 кадрів)
// Конфлікт: плаский папір прогинається; загнуті вгору краї роблять його жорсткішим.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DBRIDGE = {id: 'DraftBridge', key: 'pip-031', duration: 600};
export const DBRIDGE_COVER = {frame: 160, title: 'TOO FLOPPY!', sub: 'Pip & Cloud'};

const theme = paper();
const TY = GROUND - 330; // рівень колії
const GL = 400; // лівий край розриву
const GR = 680; // правий край розриву
const TRAIN_LEN = 230;

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Choo-choo!'},
  {from: 60, to: 240, text: 'Too floppy!'},
  {from: 240, to: 420, text: 'Fold the edges up'},
  {from: 420, to: 600, text: 'It holds!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [6, 'tick.wav', 0.3], [14, 'tick.wav', 0.3], [22, 'tick.wav', 0.3], [30, 'tick.wav', 0.3], [38, 'tick.wav', 0.3], [52, 'boing.wav', 0.4],
  [84, 'whoosh.wav', 0.5], [100, 'pat.wav', 0.5], [124, 'tick.wav', 0.3], [134, 'tick.wav', 0.3], [146, 'rustle.wav', 0.6], [160, 'whoosh.wav', 0.5], [200, 'sad.wav', 0.4],
  [240, 'whoosh.wav', 0.6], [262, 'pop.wav', 0.5], [290, 'rustle.wav', 0.6], [312, 'rustle.wav', 0.6], [334, 'rustle.wav', 0.6], [352, 'twinkle.wav', 0.6],
  [420, 'pop.wav', 0.5], [426, 'tick.wav', 0.3], [436, 'tick.wav', 0.3], [446, 'tick.wav', 0.3], [456, 'tick.wav', 0.3], [466, 'tick.wav', 0.3], [476, 'tick.wav', 0.3], [486, 'tick.wav', 0.3],
  [500, 'chime.wav', 0.6], [528, 'pop.wav', 0.5], [544, 'twinkle.wav', 0.5],
];

// передній край поїзда
const trainFront = (f: number) => {
  if (f < 50) return lerp(f, [0, 50], [-40, GL - 20], Easing.out(Easing.quad));
  if (f < 120) return GL - 20;
  if (f < 146) return lerp(f, [120, 146], [GL - 20, GL + 30]);
  if (f < 160) return GL + 30;
  if (f < 190) return lerp(f, [160, 190], [GL + 30, GL - 60], Easing.out(Easing.quad));
  if (f < 420) return GL - 60;
  return lerp(f, [420, 500], [GL - 60, 960], Easing.inOut(Easing.quad));
};

const pipPose = (f: number): PipPose => {
  const x = 540;
  let mood: PipPose['mood'] = 'happy';
  let lean = 0;
  let look: [number, number] = [-12, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  if (f >= 60 && f < 104) {
    mood = 'determined';
    arms = ARMS.up;
    look = [0, -14];
  } else if (f >= 104 && f < 146) {
    mood = 'proud';
  } else if (f >= 146 && f < 196) {
    mood = 'scared';
    arms = {armL: [-R - 70, -R * 1.9], armR: ARMS.down.armR};
    lean = -10;
    look = [-14, -14];
  } else if (f >= 196 && f < 240) {
    mood = 'sad';
    look = [0, 8];
  } else if (f >= 240 && f < 280) {
    mood = 'wow';
    look = [12, -14];
  } else if (f >= 280 && f < 360) {
    mood = 'determined';
    arms = ARMS.up;
    look = [0, -14];
  } else if (f >= 360 && f < 420) {
    mood = 'proud';
    look = [0, -14];
  } else {
    mood = f < 500 ? 'wow' : 'joy';
    look = f < 500 ? [12, -14] : [10, -10];
    arms = f >= 500 ? ARMS.up : ARMS.down;
  }
  const air = hop(f, 76, 100, 110) + hop(f, 150, 170, 90) + hop(f, 286, 306, 100) + hop(f, 314, 334, 100) + hop(f, 540, 560, 70);
  const sq = squash(f, 75, 0.18) + squash(f, 101, 0.2) + squash(f, 171, 0.2) + squash(f, 307, 0.18) + squash(f, 335, 0.18) + squash(f, 561, 0.18) + (f >= 200 && f < 240 ? 0.08 : 0);
  const br = wobble(f);
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 230, 470].some((b) => f >= b && f < b + 4), ...arms};
};

const Train: React.FC<{front: number; f: number; moving: boolean; flag: boolean; dip: (x: number) => number}> = ({front, f, moving, flag, dip}) => {
  const car = (cx: number, w: number, color: string, engine: boolean) => {
    const y = TY + dip(cx);
    const spin = moving ? f * 12 : 0;
    return (
      <g transform={`translate(${cx} ${y})`}>
        <g filter="url(#paper)">
          <rect x={-w / 2} y={-62} width={w} height={46} rx={8} fill={color} />
          {engine && <rect x={-w / 2 + 6} y={-102} width={52} height={44} rx={6} fill={color} />}
          {engine && <rect x={w / 2 - 34} y={-92} width={20} height={32} rx={4} fill="#3a2e2a" />}
          {engine && <rect x={-w / 2 + 14} y={-92} width={34} height={22} rx={4} fill="#bfe0ec" />}
        </g>
        {[-w / 2 + 22, w / 2 - 22].map((wx) => (
          <g key={wx} transform={`translate(${wx} -14) rotate(${spin})`}>
            <circle r={15} fill="#3a2e2a" />
            <line x1={-10} y1={0} x2={10} y2={0} stroke="#fbf7ef" strokeWidth={3} />
          </g>
        ))}
      </g>
    );
  };
  const eng = front - 60;
  const wag = front - 60 - 130;
  return (
    <g>
      {car(wag, 110, '#6aa7c9', false)}
      {flag && (
        <g transform={`translate(${wag} ${TY + dip(wag) - 62})`}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#9b6b4a" strokeWidth={5} />
          <path d="M0,-70 L44,-58 L0,-44 Z" fill="#d1495b" />
        </g>
      )}
      {car(eng, 120, '#d1495b', true)}
      {moving && <circle cx={eng + 30} cy={TY + dip(eng) - 120 - ((f * 4) % 50)} r={14 + ((f * 4) % 50) / 5} fill="#ffffff" opacity={1 - ((f * 4) % 50) / 50} />}
    </g>
  );
};

export const DraftBridge: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const front = trainFront(f);
  // смужка: з'являється 90–100; прогин 140–160; Хмарка вирівнює 262; краї загинаються 290–350
  const stripIn = lerp(f, [88, 100], [0, 1], Easing.out(Easing.back(1.5)));
  const sag = f < 240 ? lerp(f, [136, 156], [0, 60], Easing.out(Easing.back(2))) - lerp(f, [176, 196], [0, 30]) : lerp(f, [240, 262], [30, 0]);
  const fold = lerp(f, [290, 350], [0, 1]);
  const crossing = f >= 420 && f < 500;
  const smallDip = crossing ? 4 : 0;
  const sagNow = fold > 0.99 ? smallDip : sag;
  const dip = (x: number) => (x > GL && x < GR ? sagNow * Math.sin(((x - GL) / (GR - GL)) * Math.PI) : 0);
  const stripPath = Array.from({length: 13}, (_, i) => {
    const x = GL - 10 + ((GR - GL + 20) / 12) * i;
    return `${i ? 'L' : 'M'}${x},${TY + dip(x)}`;
  }).join(' ');
  // хмарка
  const cEnter = springAt(f, 236, {damping: 14});
  let cx = 1260 - cEnter * 720;
  let cy = TY - 190 + Math.sin(f / 9) * 6;
  if (f >= 380) {
    const k = lerp(f, [380, 420], [0, 1]);
    cx = 540 + k * 300;
    cy = TY - 190 - k * 120 + Math.sin(f / 9) * 6;
  }
  const flagToCloud = f >= 520;
  const flagK = lerp(f, [520, 540], [0, 1]);
  const zoom = 1.2 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1450]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[150, 960]} />
        {/* картонні опори з колією */}
        <g filter="url(#paper)">
          <rect x={-40} y={TY} width={GL + 40} height={GROUND - TY + 10} fill="#c79a6b" />
          <rect x={GR} y={TY} width={1120 - GR} height={GROUND - TY + 10} fill="#c79a6b" />
          <rect x={-40} y={TY} width={GL + 40} height={14} fill="#9b6b4a" />
          <rect x={GR} y={TY} width={1120 - GR} height={14} fill="#9b6b4a" />
        </g>
        {Array.from({length: 7}, (_, i) => (
          <rect key={`l${i}`} x={20 + i * 56} y={TY - 6} width={26} height={8} rx={3} fill="#7a543a" />
        ))}
        {Array.from({length: 7}, (_, i) => (
          <rect key={`r${i}`} x={GR + 20 + i * 56} y={TY - 6} width={26} height={8} rx={3} fill="#7a543a" />
        ))}
        {/* смужка-місток */}
        {stripIn > 0.01 && (
          <g transform={`translate(0 ${(1 - stripIn) * -200})`} filter="url(#paper)">
            <path d={stripPath} stroke="#fbf7ef" strokeWidth={12} fill="none" strokeLinejoin="round" />
            {fold > 0.01 && <path d={stripPath} transform={`translate(0 ${-10 - fold * 16})`} stroke="#efe3c8" strokeWidth={6 + fold * 10} fill="none" strokeLinejoin="round" />}
            {fold > 0.01 && <path d={stripPath} transform={`translate(0 ${-4 - fold * 8})`} stroke="#d9c9a5" strokeWidth={4} fill="none" opacity={fold} />}
          </g>
        )}
        <Pip theme={theme} pose={pose} />
        <Train front={front} f={f} moving={(f < 50) || (f >= 120 && f < 190) || crossing} flag={!flagToCloud} dip={dip} />
        <Cloud theme={theme} x={cx} y={cy} scale={0.72} face={f >= 520 ? 'wink' : f >= 262 && f < 380 ? 'puff' : 'smile'} puff={f >= 262 && f < 380 ? 0.3 : 0} />
        {flagToCloud && (
          <g transform={`translate(${lerp(flagK, [0, 1], [front - 250, cx - 40], Easing.linear)} ${lerp(flagK, [0, 1], [TY - 62, cy + 40]) - Math.sin(flagK * Math.PI) * 120})`}>
            <line x1={0} y1={0} x2={0} y2={-70} stroke="#9b6b4a" strokeWidth={5} />
            <path d="M0,-70 L44,-58 L0,-44 Z" fill="#d1495b" />
          </g>
        )}
        <FloatHearts f={f} at={544} x={(pose.x + cx) / 2} y={TY - 120} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DBRIDGE.duration} />
      <Sound sfx={sfx} total={DBRIDGE.duration} />
    </Frame>
  );
};
