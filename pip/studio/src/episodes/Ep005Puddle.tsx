// pip-005 · The Puddle · 20 с (600 кадрів)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP005 = {id: 'Pip005', key: 'pip-005', duration: 600};
export const COVER005 = {frame: 430, title: 'Pip vs. the Giant Puddle!', sub: 'Pip & Cloud'};

const theme = paper();
const PUD = {x: 520, rx: 220, ry: 44};
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Party time!'},
  {from: 60, to: 210, text: 'Too big…'},
  {from: 210, to: 330, text: 'Idea!'},
  {from: 330, to: 460, text: 'Sail away!'},
  {from: 460, to: 600, text: 'Made it!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [60, 'pop.wav', 0.6],
  [70, 'boing.wav', 0.7],
  [100, 'splash.wav', 0.9],
  [110, 'sad.wav', 0.5],
  [140, 'boing.wav', 0.5],
  [166, 'thud.wav', 0.4],
  [210, 'pop.wav', 0.6],
  [214, 'twinkle.wav', 0.5],
  [235, 'rustle.wav', 0.7],
  [262, 'rustle.wav', 0.7],
  [288, 'rustle.wav', 0.7],
  [330, 'pop.wav', 0.6],
  [342, 'puff.wav', 0.9],
  [356, 'whoosh.wav', 0.6],
  [392, 'boing.wav', 0.5],
  [410, 'splash.wav', 0.4],
  [430, 'drip.wav', 0.4],
  [460, 'pop.wav', 0.6],
  [466, 'boing.wav', 0.5],
  [482, 'pop.wav', 0.8],
  [488, 'pop.wav', 0.8],
  [494, 'pop.wav', 0.8],
  [498, 'chime.wav', 0.6],
];

const boatX = (f: number) => (f < 410 ? 360 : 360 + lerp(f, [410, 455], [0, 240]));
const boatScale = (f: number) => (f < 330 ? 0 : f < 356 ? 0.55 : 0.55 + springAt(f, 356, {damping: 10}, 34) * 0.95);
const bob = (f: number) => Math.sin(f / 5) * 6;

const pipPose = (f: number): PipPose & {inWater: boolean; inBoat: boolean} => {
  let x = 190;
  let base = GROUND;
  let air = 0;
  if (f >= 70 && f < 100) {
    x = 190 + lerp(f, [70, 100], [0, 210]);
    air = hop(f, 70, 100, 170);
  } else if (f >= 100 && f < 140) {
    x = 400;
    base = GROUND + 50;
  } else if (f >= 140 && f < 166) {
    x = 400 - lerp(f, [140, 166], [0, 210]);
    air = hop(f, 140, 166, 140);
    base = GROUND + lerp(f, [140, 150], [50, 0]);
  }
  const inBoat = f >= 392 && f < 466;
  if (f >= 392 && f < 410) {
    x = 190 + lerp(f, [392, 410], [0, 170]);
    air = hop(f, 392, 410, 120);
    base = GROUND - lerp(f, [392, 410], [0, 30]);
  } else if (f >= 410 && f < 466) {
    x = boatX(f);
    base = GROUND - 30 + bob(f);
  } else if (f >= 466) {
    x = 600 + lerp(f, [466, 482], [0, 260]);
    air = hop(f, 466, 482, 120) + hop(f, 520, 538, 60);
    base = GROUND - 30 + lerp(f, [466, 482], [0, 30]);
  }
  const sq = squash(f, 69, 0.2) + squash(f, 101, 0.25) + squash(f, 167, 0.22) + squash(f, 483, 0.22);
  const br = wobble(f);
  const inWater = f >= 100 && f < 150;
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, -6];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.front;
  if (f >= 60 && f < 100) mood = 'determined';
  else if (f >= 100 && f < 210) {
    mood = 'sad';
    look = [8, 6];
  } else if (f >= 210 && f < 330) {
    mood = f < 230 ? 'wow' : 'determined';
    look = [-12, 6];
    arms = f >= 230 ? {armL: [-R - 60, -R * 0.4], armR: [R + 20, -R * 0.5]} : ARMS.down;
  } else if (f >= 330 && f < 392) {
    mood = 'wow';
    look = [12, 4];
    arms = ARMS.down;
  } else if (f >= 392 && f < 466) {
    mood = 'joy';
    arms = ARMS.front;
  } else if (f >= 466) {
    mood = 'joy';
    arms = f >= 490 ? ARMS.hold : ARMS.front;
  }
  return {x, base: base - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, inWater, inBoat, blink: [40, 300, 540].some((b) => f >= b && f < b + 4), ...arms};
};

const Gift: React.FC<{x: number; y: number; wrapped: number; s?: number}> = ({x, y, wrapped, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#paper)">
    <rect x={-60} y={-50} width={120} height={100} rx={8} fill="#c9a27a" />
    <g opacity={wrapped}>
      <rect x={-60} y={-50} width={120} height={100} rx={8} fill="#e56b8a" />
      {[[-30, -25], [20, -10], [-15, 25], [35, 30]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={7} fill="#fbf7ef" />)}
    </g>
    <rect x={-10} y={-50} width={20} height={100} fill="#f6c85f" />
    <path d="M0,-50 Q-40,-90 -36,-52 Z M0,-50 Q40,-90 36,-52 Z" fill="#f6c85f" />
  </g>
);

const Boat: React.FC<{x: number; y: number; s: number; part: 'back' | 'front'}> = ({x, y, s, part}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#paper)">
    {part === 'back' ? (
      <path d="M0,-150 L0,-40 L95,-40 Z" fill="#fbf7ef" />
    ) : (
      <g>
        <path d="M-130,-40 L130,-40 L95,20 L-95,20 Z" fill="#e56b8a" />
        {[[-80, -12], [-20, 0], [40, -14], [90, -4]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={7} fill="#fbf7ef" />)}
      </g>
    )}
  </g>
);

export const Ep005Puddle: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const bs = boatScale(f);
  const bx = boatX(f);
  const by = GROUND + 6 + bob(f);
  const giftHeld = f < 230 || f >= 392;
  const wrapped = f < 230 ? 1 : 0;
  const giftPos = pose.armL === ARMS.hold.armL ? {x: pose.x, y: pose.base - 2 * R - 110} : {x: pose.x, y: pose.base - R * 0.55};
  // аркуш з обгортки складається в кораблик
  const sheetK = lerp(f, [236, 300], [0, 1]);
  const puff = lerp(f, [330, 342], [0, 1]) * (1 - lerp(f, [346, 372], [0, 1]));
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[60, 880, 1000]} flowers={false} />
        <g filter="url(#paper)">
          <ellipse cx={PUD.x} cy={GROUND + 10} rx={PUD.rx} ry={PUD.ry} fill="#8fc3dc" />
        </g>
        <ellipse cx={PUD.x - 80} cy={GROUND + 2} rx={60} ry={8} fill="#ffffff" opacity={0.5} />
        {/* свято праворуч */}
        <g>
          {[
            [850, 660, '#f6c85f'],
            [910, 700, '#6aa7c9'],
            [800, 690, '#e56b8a'],
          ].map(([x, y, c], i) => (
            <g key={i}>
              <path d={`M${x},${(y as number) + 55} Q${(x as number) - 10},${(y as number) + 110} 850,${820}`} stroke="#3a2e2a" strokeWidth={3} fill="none" />
              <ellipse cx={x as number} cy={(y as number) + Math.sin(f / 10 + i) * 6} rx={40} ry={50} fill={c as string} filter="url(#paper)" />
            </g>
          ))}
        </g>
        <Cloud theme={theme} x={860} y={860 + Math.sin(f / 9) * 8} face={f >= 330 && f < 372 ? 'puff' : 'happy'} puff={puff} scale={0.75} />
        {bs > 0 && <Boat x={bx} y={by} s={bs} part="back" />}
        {!giftHeld && f < 392 && <Gift x={100} y={GROUND - 50} wrapped={0} />}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={pose.inWater ? 0 : 0.12} />
        <Pip theme={theme} pose={pose} />
        {giftHeld && <Gift x={giftPos.x} y={giftPos.y} wrapped={wrapped} s={0.85} />}
        {/* аркуш у руках → кораблик */}
        {f >= 236 && f < 330 && (
          <g transform={`translate(${pose.x + 150} ${pose.base - 150}) scale(${0.55 + sheetK * 0.1})`} filter="url(#paper)">
            <path
              d={`M${-110 + sheetK * 20},${-80 + sheetK * 40} L${110 - sheetK * 20},${-80 + sheetK * 40} L${110 - sheetK * 15},${60 - sheetK * 40} L${-110 + sheetK * 15},${60 - sheetK * 40} Z`}
              fill="#e56b8a"
            />
            {sheetK > 0.5 && <path d={`M0,${-60 - sheetK * 60} L0,-40 L${95 * sheetK},-40 Z`} fill="#fbf7ef" opacity={(sheetK - 0.5) * 2} />}
          </g>
        )}
        {/* передній край калюжі — Піп «у воді» */}
        {pose.inWater && (
          <g filter="url(#paper)">
            <path d={`M${PUD.x - PUD.rx},${GROUND + 10} A${PUD.rx},${PUD.ry} 0 0 0 ${PUD.x + PUD.rx},${GROUND + 10} Z`} fill="#8fc3dc" />
          </g>
        )}
        {bs > 0 && <Boat x={bx} y={by} s={bs} part="front" />}
        {f >= 100 && f < 124 &&
          Array.from({length: 9}, (_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            const d = lerp(f, [100, 120], [20, 200]);
            return <ellipse key={i} cx={400 + Math.cos(a) * d} cy={GROUND + Math.sin(a) * d * 0.9 + lerp(f, [100, 124], [0, 60])} rx={10} ry={16} fill="#8fc3dc" opacity={lerp(f, [110, 124], [1, 0])} />;
          })}
        {f >= 212 && f < 240 && <Burst f={f} at={212} x={pose.x} y={pose.base - 300} color={theme.sparkle} n={5} dist={90} />}
        <Burst f={f} at={482} x={820} y={GROUND - 420} color="#f6c85f" n={10} />
        <Burst f={f} at={488} x={700} y={GROUND - 520} color="#e56b8a" n={10} />
        <Burst f={f} at={494} x={900} y={GROUND - 600} color="#6aa7c9" n={10} />
        <FloatHearts f={f} at={505} x={820} y={GROUND - 420} color={theme.heart} spread={150} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP005.duration} />
      <Sound sfx={sfx} total={EP005.duration} />
    </Frame>
  );
};
