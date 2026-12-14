// pip-008 · The Rainbow · 20 с (600 кадрів)
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Sun, wobble} from '../lib/kit';

export const EP008 = {id: 'Pip008', key: 'pip-008', duration: 600};
export const COVER008 = {frame: 470, title: 'Pip Ran Out of Paint!', sub: 'Pip & Cloud'};

const theme = paper();
const EX = 700; // мольберт
const CAN = {x: EX - 140, y: 1060, w: 280, h: 320};
const BANDS = ['#e63946', '#f4a261', '#f6c85f', '#7cbf5a', '#6aa7c9', '#4f6fc0', '#8e5bb0'];
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Pip is painting'},
  {from: 60, to: 240, text: 'Out of colours…'},
  {from: 240, to: 420, text: 'A friend can help'},
  {from: 420, to: 600, text: 'Best gift ever!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [20, 'pat.wav', 0.7],
  [42, 'pat.wav', 0.7],
  [60, 'pop.wav', 0.6],
  [72, 'pat.wav', 0.7],
  [115, 'pat.wav', 0.3],
  [130, 'pat.wav', 0.25],
  [150, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6],
  [244, 'pop.wav', 0.5],
  [270, 'rain.wav', 0.6],
  [318, 'chime.wav', 0.3],
  [335, 'grow.wav', 0.6],
  [385, 'twinkle.wav', 0.7],
  [420, 'pop.wav', 0.6],
  [426, 'chime.wav', 0.6],
  [450, 'boing.wav', 0.4],
];

const pipPose = (f: number): PipPose => {
  const painting = f < 80;
  const dab = painting ? Math.sin(f / 3) * 14 : 0;
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, -4];
  let arms: {armL: [number, number]; armR: [number, number]} = {armL: ARMS.down.armL, armR: [R + 90 + dab, -R * 1.3 + dab]};
  if (f >= 80 && f < 150) {
    mood = 'surprised';
    look = [10, 10];
    arms = ARMS.front;
  } else if (f >= 150 && f < 240) {
    mood = 'sad';
    look = [10, 6];
    arms = ARMS.down;
  } else if (f >= 240 && f < 380) {
    mood = 'wow';
    look = f < 320 ? [0, -12] : [10, -12];
    arms = ARMS.down;
  } else if (f >= 380) {
    mood = f < 420 ? 'wow' : 'proud';
    arms = f >= 420 ? ARMS.up : ARMS.down;
  }
  const air = hop(f, 440, 460, 90) + hop(f, 520, 538, 50);
  const sq = squash(f, 439, 0.18) + squash(f, 461, 0.2) + (f >= 110 && f < 140 ? Math.abs(Math.sin(f / 3)) * 0.1 : 0);
  const br = wobble(f);
  return {x: 330, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [50, 200, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const Painting: React.FC<{color: number; dabs: number}> = ({color, dabs}) => {
  const cx = CAN.x + CAN.w / 2;
  const sketch = {fill: 'none', stroke: '#b9b2a8', strokeWidth: 4};
  return (
    <g>
      {/* ескіз олівцем */}
      <g opacity={1 - color}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${CAN.x + 40 + i * 14},${CAN.y + 170} A${100 - i * 14},${100 - i * 14} 0 0 1 ${CAN.x + CAN.w - 40 - i * 14},${CAN.y + 170}`} {...sketch} />
        ))}
        <circle cx={cx - 50} cy={CAN.y + 250} r={34} {...sketch} />
        <path d={`M${cx + 20},${CAN.y + 260} a24,24 0 0,1 30,-30 a26,26 0 0,1 46,10 a20,20 0 0,1 4,38 z`} {...sketch} />
        {[
          ['#e63946', CAN.x + 70, CAN.y + 80],
          ['#f6c85f', CAN.x + 200, CAN.y + 110],
          ['#6aa7c9', CAN.x + 120, CAN.y + 280],
        ].map(([c, x, y], i) => (i < dabs ? <ellipse key={i} cx={x as number} cy={y as number} rx={22} ry={14} fill={c as string} opacity={0.9} /> : null))}
      </g>
      {/* готова картина */}
      <g opacity={color}>
        {BANDS.map((c, i) => (
          <path key={i} d={`M${CAN.x + 40 + i * 12},${CAN.y + 170} A${100 - i * 12},${100 - i * 12} 0 0 1 ${CAN.x + CAN.w - 40 - i * 12},${CAN.y + 170}`} fill="none" stroke={c} strokeWidth={12} />
        ))}
        <circle cx={cx - 50} cy={CAN.y + 250} r={34} fill="#f2a65a" />
        <circle cx={cx - 62} cy={CAN.y + 244} r={5} fill="#3a2e2a" />
        <circle cx={cx - 40} cy={CAN.y + 244} r={5} fill="#3a2e2a" />
        <path d={`M${cx + 20},${CAN.y + 260} a24,24 0 0,1 30,-30 a26,26 0 0,1 46,10 a20,20 0 0,1 4,38 z`} fill="#ffffff" stroke="#d8d2c6" strokeWidth={2} />
        <path d={`M${CAN.x + 20},${CAN.y + 300} Q${cx},${CAN.y + 285} ${CAN.x + CAN.w - 20},${CAN.y + 300}`} stroke="#8fb26b" strokeWidth={16} fill="none" />
      </g>
    </g>
  );
};

export const Ep008Rainbow: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const dabs = f < 20 ? 0 : f < 42 ? 1 : f < 72 ? 2 : 3;
  const color = lerp(f, [378, 410], [0, 1]);
  const enter = springAt(f, 240, {damping: 14});
  const cloudX = -320 + enter * 740;
  const cloudY = 760 + Math.sin(f / 9) * 8;
  const sunY = lerp(f, [312, 340], [1650, 720]);
  const arc = lerp(f, [335, 380], [0, 1]); // веселка «малюється» від хмарки до полотна
  const rainOn = f >= 268 && f < 322;
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  // дуга від хмарки до верху полотна
  const A = {x: cloudX + 60, y: cloudY + 60};
  const B = {x: CAN.x + CAN.w / 2, y: CAN.y + 20};
  const tube = (i: number, c: string) => {
    const used = (i < 2 && dabs > i) || (i === 2 && f >= 72);
    const flat = used ? 0.45 : 1;
    return (
      <g key={i} transform={`translate(${430 + i * 60} ${GROUND - 4}) rotate(${-8 + i * 8})`} filter="url(#paper)">
        <rect x={-18} y={-80 * flat} width={36} height={80 * flat} rx={6} fill="#e8e2d6" />
        <rect x={-18} y={-80 * flat} width={36} height={20 * flat} fill={c} />
        <rect x={-9} y={-80 * flat - 16} width={18} height={16} rx={3} fill="#3a2e2a" />
      </g>
    );
  };
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Sun theme={theme} x={880} y={sunY} f={f} />
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} />
        {arc > 0 &&
          BANDS.map((c, i) => {
            const off = (i - 3) * 16;
            const d = `M${A.x},${A.y + off} Q${(A.x + B.x) / 2},${Math.min(A.y, B.y) - 380 + off} ${B.x + off},${B.y}`;
            return <path key={i} d={d} fill="none" stroke={c} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${arc} 1`} opacity={lerp(f, [480, 560], [1, 0.55])} />;
          })}
        {/* мольберт */}
        <g filter="url(#paper)">
          <path d={`M${EX - 110},${GROUND + 10} L${EX - 40},${CAN.y} M${EX + 110},${GROUND + 10} L${EX + 40},${CAN.y} M${EX},${GROUND + 10} L${EX},${CAN.y + 40}`} stroke="#9b6b4a" strokeWidth={16} strokeLinecap="round" />
          <rect x={CAN.x - 12} y={CAN.y - 12} width={CAN.w + 24} height={CAN.h + 24} rx={6} fill="#c9a27a" />
          <rect x={CAN.x} y={CAN.y} width={CAN.w} height={CAN.h} fill="#fbf7ef" />
        </g>
        <Painting color={color} dabs={dabs} />
        {['#e63946', '#f6c85f', '#6aa7c9'].map((c, i) => tube(i, c))}
        <ellipse cx={330} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {f < 240 && (
          <g transform={`translate(${pose.x + (pose.armR ?? [0, 0])[0]} ${pose.base + (pose.armR ?? [0, 0])[1]}) rotate(-40)`}>
            <rect x={-5} y={-70} width={10} height={70} rx={4} fill="#9b6b4a" />
            <path d="M-8,-70 L8,-70 L4,-96 L-4,-96 Z" fill={dabs >= 3 ? '#6aa7c9' : dabs >= 2 ? '#f6c85f' : '#e63946'} />
          </g>
        )}
        {rainOn &&
          Array.from({length: 14}, (_, i) => {
            const x = cloudX - 100 + random(`rx${i}`) * 200;
            const y = cloudY + 80 + ((f * 30 + random(`ry${i}`) * 600) % 640);
            return <ellipse key={i} cx={x} cy={y} rx={7} ry={16} fill="#6aa7c9" />;
          })}
        <Cloud theme={theme} x={cloudX} y={cloudY} face={rainOn ? 'happy' : f >= 380 ? 'wink' : 'smile'} />
        <Burst f={f} at={384} x={CAN.x + CAN.w / 2} y={CAN.y + 160} color={theme.sparkle} n={10} dist={240} />
        <FloatHearts f={f} at={444} x={500} y={GROUND - 420} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP008.duration} />
      <Sound sfx={sfx} total={EP008.duration} />
    </Frame>
  );
};
