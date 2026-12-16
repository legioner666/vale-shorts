// pip-020 · Pip's Birthday · 20 с (600 кадрів)
// Піп у святковому ковпачку чекає гостей — нікого. Здається, всі забули… Сюрприз: пташка з кулькою,
// мурахи з тортом, зайчик із подарунком і Хмарка. Піп задуває свічку — конфеті!
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Tree, wobble} from '../lib/kit';

export const EP020 = {id: 'Pip020', key: 'pip-020', duration: 600};
export const COVER020 = {frame: 486, title: 'SURPRISE!', sub: 'Pip & Cloud'};

const theme = paper();
const PX = 300;
const CAKE_X = 560;
const BUNNY_X = 850;
const BLOW = 470;
const caps: Cap[] = [
  {from: 0, to: 60, text: "It's my birthday!"},
  {from: 60, to: 240, text: 'Did everyone forget?'},
  {from: 240, to: 420, text: 'Surprise!'},
  {from: 420, to: 600, text: 'Happy birthday, Pip!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [10, 'twinkle.wav', 0.5], [30, 'boing.wav', 0.5],
  [70, 'tick.wav', 0.4], [100, 'tick.wav', 0.4], [130, 'tick.wav', 0.4], [160, 'rustle.wav', 0.4], [176, 'sad.wav', 0.6],
  [240, 'chirp.wav', 0.8], [256, 'chirp.wav', 0.6], [262, 'step.wav', 0.4], [280, 'step.wav', 0.4], [298, 'step.wav', 0.4],
  [304, 'boing.wav', 0.5], [322, 'boing.wav', 0.5], [340, 'boing.wav', 0.5], [336, 'whoosh.wav', 0.5], [370, 'chime.wav', 0.5],
  [420, 'pop.wav', 0.6], [424, 'twinkle.wav', 0.5], [452, 'puff.wav', 0.8], [BLOW, 'pop.wav', 1], [BLOW + 2, 'chime.wav', 0.8], [BLOW + 4, 'twinkle.wav', 0.7],
  [500, 'boing.wav', 0.5], [520, 'chirp.wav', 0.7], [540, 'boing.wav', 0.5],
];

const pipPose = (f: number): PipPose => {
  const br = wobble(f);
  let air = hop(f, 22, 42, 90) + hop(f, 330, 346, 50) + hop(f, BLOW + 14, BLOW + 32, 110) + hop(f, 536, 552, 70);
  let mood: PipPose['mood'] = 'joy';
  let look: [number, number] = [10, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.up;
  let sit = 0;
  if (f >= 60 && f < 170) {
    mood = 'happy';
    arms = ARMS.down;
    look = f < 115 ? [-16, -4] : [16, -4];
  } else if (f >= 170 && f < 244) {
    mood = 'sad';
    arms = ARMS.front;
    look = [4, 6];
    sit = lerp(f, [170, 186], [0, 1]);
  } else if (f >= 244 && f < 330) {
    mood = 'wow';
    arms = ARMS.down;
    look = [16, -10];
  } else if (f >= 330 && f < 440) {
    mood = 'joy';
    arms = f < 360 ? ARMS.up : ARMS.down;
  } else if (f >= 440 && f < BLOW) {
    mood = 'surprised'; // набирає повітря
    arms = ARMS.front;
    look = [16, 4];
  }
  air = sit > 0.5 && f < 244 ? 0 : air;
  const lean = f >= 440 && f < BLOW + 6 ? lerp(f, [440, 458], [0, 12]) : 0;
  const sq = squash(f, 43, 0.2) + squash(f, BLOW + 33, 0.2) + sit * 0.12 * (f < 250 ? 1 : 0);
  return {x: PX + (f >= 440 && f < BLOW + 6 ? 15 : 0), base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [52, 230, 560].some((b) => f >= b && f < b + 4), ...arms};
};

const Hat: React.FC<{pose: PipPose}> = ({pose}) => (
  <g transform={`translate(${pose.x} ${pose.base}) rotate(${pose.lean ?? 0}) scale(${pose.sx ?? 1} ${pose.sy ?? 1}) translate(30 ${-2 * R + 6}) rotate(14)`} filter="url(#paper)">
    <path d="M-48,0 L0,-120 L48,0 Z" fill="#6aa7c9" />
    <path d="M-30,-44 L30,-44 M-16,-84 L16,-84" stroke="#f6c85f" strokeWidth={10} strokeLinecap="round" />
    <circle cx={0} cy={-124} r={16} fill="#e56b8a" />
  </g>
);

const Bird: React.FC<{x: number; y: number; flap: boolean; f: number}> = ({x, y, flap, f}) => {
  const wing = flap ? Math.sin(f * 1.2) * 0.9 : 0.15;
  return (
    <g transform={`translate(${x} ${y}) scale(-1.5 1.5)`} filter="url(#paper)">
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
const Ant: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => {
  const step = Math.sin(f * 1.3 + x) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(-2.3 2.3)`}>
      {[-10, 2, 14].map((lx, i) => (
        <path key={i} d={`M${lx},-8 L${lx + (i % 2 ? step : -step)},4`} stroke="#2a2230" strokeWidth={3} strokeLinecap="round" />
      ))}
      <circle cx={-16} cy={-14} r={9} fill="#2a2230" />
      <circle cx={2} cy={-15} r={7} fill="#2a2230" />
      <circle cx={18} cy={-18} r={9} fill="#2a2230" />
      <circle cx={21} cy={-20} r={2.5} fill="#ffffff" />
      <path d="M24,-25 Q30,-40 38,-38 M20,-26 Q22,-42 30,-44" stroke="#2a2230" strokeWidth={2.5} fill="none" />
    </g>
  );
};
const Bunny: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x} ${y})`}>
    <g filter="url(#paper)">
      <ellipse cx={-34} cy={-230} rx={24} ry={70} fill="#f1ece4" transform={`rotate(${-10 + Math.sin(f / 8) * 5} -34 -170)`} />
      <ellipse cx={30} cy={-232} rx={24} ry={70} fill="#f1ece4" transform="rotate(12 30 -170)" />
      <ellipse cx={-34} cy={-232} rx={10} ry={46} fill="#f4b6c2" transform={`rotate(${-10 + Math.sin(f / 8) * 5} -34 -170)`} />
      <ellipse cx={30} cy={-234} rx={10} ry={46} fill="#f4b6c2" transform="rotate(12 30 -170)" />
      <ellipse cx={0} cy={-70} rx={78} ry={74} fill="#f1ece4" />
      <ellipse cx={0} cy={-150} rx={62} ry={56} fill="#f1ece4" />
    </g>
    <circle cx={-22} cy={-158} r={8} fill="#3a2e2a" />
    <circle cx={22} cy={-158} r={8} fill="#3a2e2a" />
    <ellipse cx={0} cy={-138} rx={8} ry={6} fill="#e56b8a" />
    <path d="M-12,-124 Q0,-114 12,-124" stroke="#3a2e2a" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
const Gift: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#paper)">
    <rect x={-56} y={-96} width={112} height={96} rx={8} fill="#e56b8a" />
    <rect x={-10} y={-96} width={20} height={96} fill="#f6c85f" />
    <rect x={-62} y={-110} width={124} height={26} rx={6} fill="#d1495b" />
    <path d="M0,-110 Q-40,-150 -46,-118 Q-40,-104 0,-110 Q40,-150 46,-118 Q40,-104 0,-110 Z" fill="#f6c85f" />
  </g>
);
const Cake: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => {
  const lit = f >= 420 && f < BLOW;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g filter="url(#paper)">
        <rect x={-100} y={-110} width={200} height={110} rx={14} fill="#f2c48d" />
        <path d="M-100,-80 Q-75,-60 -50,-80 Q-25,-60 0,-80 Q25,-60 50,-80 Q75,-60 100,-80 L100,-110 L-100,-110 Z" fill="#fbf7ef" />
        <rect x={-8} y={-170} width={16} height={62} rx={4} fill="#6aa7c9" />
        {[-60, -20, 30, 70].map((cx, i) => (
          <circle key={i} cx={cx} cy={-40} r={9} fill={['#e56b8a', '#7cbf5a', '#6aa7c9', '#f6c85f'][i]} />
        ))}
      </g>
      {lit && (
        <g>
          <circle cx={0} cy={-196} r={34} fill="#fff3b0" opacity={0.5} />
          <path d={`M0,${-222 + Math.sin(f) * 4} Q14,-196 0,-172 Q-14,-196 0,${-222 + Math.sin(f) * 4} Z`} fill="#f6a65a" />
          <path d="M0,-206 Q6,-192 0,-180 Q-6,-192 0,-206 Z" fill="#fff6b0" />
        </g>
      )}
      {f >= BLOW && f < BLOW + 40 && (
        <path d={`M0,-176 q${-14 + Math.sin(f / 3) * 6},-30 0,-60 q14,-30 0,-60`} stroke="#bbb" strokeWidth={5} fill="none" opacity={lerp(f, [BLOW, BLOW + 40], [0.8, 0])} transform={`translate(0 ${-(f - BLOW) * 1.5})`} />
      )}
    </g>
  );
};

const Confetti: React.FC<{f: number}> = ({f}) => {
  if (f < BLOW) return null;
  const t = f - BLOW;
  return (
    <g>
      {Array.from({length: 46}, (_, i) => {
        const x0 = 60 + random(`cx${i}`) * 960;
        const y = 500 + t * (5 + random(`cv${i}`) * 5) - 120 * random(`cy${i}`);
        const x = x0 + Math.sin(t / 8 + i) * 30;
        const c = ['#e56b8a', '#f6c85f', '#6aa7c9', '#7cbf5a', '#b48ef0'][i % 5];
        return <rect key={i} x={x} y={y} width={18} height={10} rx={2} fill={c} transform={`rotate(${t * 9 + i * 40} ${x + 9} ${y + 5})`} opacity={lerp(y, [1450, 1560], [1, 0])} />;
      })}
    </g>
  );
};

export const Ep020Birthday: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  // пташка з кулькою
  const birdK = lerp(f, [240, 286], [0, 1], Easing.out(Easing.cubic));
  const birdX = 1220 + (720 - 1220) * birdK;
  const birdY = 520 + (1090 - 520) * birdK - Math.sin(birdK * Math.PI) * 80 - hop(f, 520, 536, 40);
  // мурахи з тортом
  const cakeX = f < 260 ? 1300 : 1300 + (CAKE_X - 1300) * lerp(f, [260, 310], [0, 1], Easing.out(Easing.quad));
  const antHop = hop(f, 500, 514, 24) + hop(f, 540, 554, 24);
  // зайчик із подарунком
  const bunnyX = f < 300 ? 1350 : 1350 + (BUNNY_X - 1350) * lerp(f, [300, 350], [0, 1]);
  const bunnyY = GROUND - hop(f, 300, 318, 70) - hop(f, 318, 336, 70) - hop(f, 336, 352, 60) - hop(f, BLOW + 10, BLOW + 30, 90);
  // Хмарка
  const cloudK = springAt(f, 336, {damping: 14});
  const cloudX = -300 + (470 + 300) * cloudK;
  const showCloud = f >= 336;
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1480]}>
        <Hills theme={theme} />
        <Tree theme={theme} x={940} branch={false} />
        <Ground theme={theme} />
        {/* прапорці між деревом і краєм кадру з'являються зі святом */}
        {f >= 360 && (
          <g opacity={lerp(f, [360, 380], [0, 1])}>
            <path d="M-20,760 Q420,880 860,760" stroke="#3a2e2a" strokeWidth={3} fill="none" />
            {Array.from({length: 9}, (_, i) => {
              const k = (i + 0.5) / 9;
              const x = -20 + 880 * k;
              const y = 760 + Math.sin(k * Math.PI) * 120 * 0.85;
              return <path key={i} d={`M${x - 28},${y} L${x + 28},${y} L${x},${y + 56} Z`} fill={['#e56b8a', '#f6c85f', '#6aa7c9', '#7cbf5a'][i % 4]} filter="url(#paper)" />;
            })}
          </g>
        )}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Hat pose={pose} />
        {f >= 260 && (
          <g transform={`translate(0 ${-antHop})`}>
            {[-70, 0, 70].map((dx, i) => (
              <Ant key={i} x={cakeX + dx} y={GROUND + 4} f={f + i * 4} />
            ))}
            <Cake x={cakeX} y={GROUND - 40} f={f} />
          </g>
        )}
        {f >= 300 && (
          <g>
            <Bunny x={bunnyX} y={bunnyY} f={f} />
            <Gift x={bunnyX - 40} y={bunnyY + 2} s={0.8} />
          </g>
        )}
        {f >= 240 && (
          <g>
            <path d={`M${birdX + 30},${birdY - 10} Q${birdX + 60 + Math.sin(f / 7) * 14},${birdY - 120} ${birdX + 40},${birdY - 230}`} stroke="#3a2e2a" strokeWidth={3} fill="none" />
            <g filter="url(#paper)">
              <ellipse cx={birdX + 40} cy={birdY - 310} rx={64} ry={80} fill="#d1495b" />
            </g>
            <ellipse cx={birdX + 18} cy={birdY - 340} rx={12} ry={22} fill="#fff" opacity={0.45} transform={`rotate(25 ${birdX + 18} ${birdY - 340})`} />
            <Bird x={birdX} y={birdY} flap={f < 290 || (f >= 518 && f < 540)} f={f} />
          </g>
        )}
        {showCloud && <Cloud theme={theme} x={cloudX} y={940 + Math.sin(f / 12) * 6} scale={0.85} face={f >= BLOW ? 'happy' : f >= 440 ? 'puff' : 'smile'} puff={f >= 444 && f < BLOW ? 0.4 : 0} />}
        {f >= 444 && f < BLOW && (
          <g stroke="#ffffff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8}>
            {[0, 1].map((i) => (
              <path key={i} d={`M${pose.x + 140 + ((f - 444) % 12) * 4},${GROUND - 200 + i * 30} q30,-10 60,0`} />
            ))}
          </g>
        )}
        <Burst f={f} at={BLOW} x={CAKE_X} y={GROUND - 260} color="#f6c85f" n={12} dist={300} />
        <Confetti f={f} />
        <FloatHearts f={f} at={BLOW + 20} x={(PX + CAKE_X) / 2} y={GROUND - 420} color={theme.heart} spread={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP020.duration} />
      <Sound sfx={sfx} total={EP020.duration} boost={[BLOW, 590]} />
    </Frame>
  );
};
