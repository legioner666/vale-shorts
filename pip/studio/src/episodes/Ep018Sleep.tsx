// pip-018 · Cloud Can't Sleep · 20 с (600 кадрів) — вечірня серія
// Хмарка крутиться й рахує овечок, але не спить. Піп грає колискову, світлячки світять
// як нічник — Хмарка засинає, опускається до Піпа, і вони сплять разом.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, Stage, wobble} from '../lib/kit';

export const EP018 = {id: 'Pip018', key: 'pip-018', duration: 600};
export const COVER018 = {frame: 196, title: "CAN'T SLEEP!", sub: 'Pip & Cloud'};

const theme = paper({sky: ['#16204a', '#34467e'], hill: '#2c3b6a', ground: '#3f6b4a', groundDark: '#2f5238', heart: '#e56b8a'});
const PX = 330;
const FENCE = 820;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Bedtime!'},
  {from: 60, to: 240, text: 'One sheep, two sheep…'},
  {from: 240, to: 420, text: 'A little lullaby'},
  {from: 420, to: 600, text: 'Sweet dreams!'},
];
const SHEEP = [70, 118, 166];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.4], [22, 'puff.wav', 0.4],
  [80, 'whoosh.wav', 0.35], [150, 'whoosh.wav', 0.35], [196, 'rustle.wav', 0.4],
  ...SHEEP.flatMap((s): Sfx[] => [[s + 20, 'boing.wav', 0.45], [s + 34, 'step.wav', 0.4]]),
  [214, 'sad.wav', 0.4],
  [250, 'pop.wav', 0.5], [270, 'pluck.wav', 0.6], [300, 'lullaby.wav', 0.9], [310, 'twinkle.wav', 0.4], [350, 'twinkle.wav', 0.4],
  [430, 'puff.wav', 0.4], [470, 'chime.wav', 0.35], [540, 'twinkle.wav', 0.3],
];

const cloudState = (f: number) => {
  // три «перевертання» уві сні, що не настає
  const flips = [80, 150].reduce((a, at) => a + springAt(f, at, {damping: 11}, 30) * 180, 0);
  const restless = f < 240 ? Math.sin(f / 5) * 6 : 0;
  let y = 920;
  let x = 610;
  let s = 1;
  if (f >= 420) {
    const k = lerp(f, [420, 480], [0, 1], Easing.inOut(Easing.cubic));
    x = 610 + (610 - 610) * k;
    y = 920 + (GROUND - 140 - 920) * k;
    s = 1 - 0.15 * k;
  }
  const face: 'worried' | 'smile' | 'sleepy' = f < 330 ? 'worried' : f < 380 ? 'smile' : 'sleepy';
  return {x: x + restless, y: y + Math.sin(f / 16) * 6, rot: (f < 240 ? flips + (f >= 190 ? Math.sin((f - 190) / 3) * lerp(f, [190, 240], [30, 0]) : 0) : 360) + restless, s, face};
};

const pipPose = (f: number): PipPose => {
  const br = wobble(f, f > 430 ? 14 : 7, f > 430 ? 0.035 : 0.02);
  let mood: PipPose['mood'] = 'sleepy';
  let look: [number, number] = [12, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  if (f < 18) mood = 'happy';
  else if (f < 44) {
    mood = 'wow'; // позіхає
    arms = ARMS.up;
  } else if (f < 240) {
    mood = f % 90 < 50 ? 'sleepy' : 'surprised';
  } else if (f < 420) {
    mood = f < 390 ? 'happy' : 'sleepy';
    arms = {armL: [70, -R * 0.45], armR: [150 + Math.sin(f / 2.5) * 12, -R * 0.75]}; // грає на ліпочці
  } else {
    mood = 'sleepy';
    lean = lerp(f, [470, 500], [0, 14]);
  }
  return {x: PX, base: GROUND, lean, sy: 1 + br, sx: 1 - br * 0.5, mood, look, blink: false, ...arms};
};

const Sheep: React.FC<{x: number; y: number; f: number; asleep: boolean}> = ({x, y, f, asleep}) => (
  <g transform={`translate(${x} ${y}) scale(1.15)`}>
    {[-30, -8, 14, 34].map((lx, i) => (
      <rect key={i} x={lx - 5} y={-20} width={10} height={36} rx={4} fill="#3a2e2a" />
    ))}
    <g filter="url(#paper)">
      {[[-40, -50, 34], [-10, -62, 36], [22, -56, 34], [-26, -30, 32], [12, -30, 34], [40, -36, 28]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#f7f3ea" />
      ))}
      <ellipse cx={-70} cy={-58} rx={24} ry={30} fill="#3a2e2a" />
    </g>
    {asleep ? (
      <path d="M-82,-62 Q-77,-56 -72,-62" stroke="#f7f3ea" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    ) : (
      <circle cx={-77} cy={-62} r={4.5} fill="#ffffff" />
    )}
    <ellipse cx={-62} cy={-80} rx={14} ry={7} fill="#3a2e2a" transform={`rotate(${-30 + Math.sin(f / 6) * 8} -62 -80)`} />
  </g>
);
const sheepPos = (i: number, f: number): {x: number; y: number} | null => {
  const s = SHEEP[i];
  if (f < s) return null;
  if (f > s + 72) return null;
  const k = lerp(f, [s, s + 70], [0, 1]);
  const x = 1220 - 1460 * k;
  const y = GROUND - hop(f, s + 10, s + 30, 160);
  return {x, y};
};

const Note: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <g transform={`translate(${x} ${y})`} opacity={o} fill="#fbf2c4" stroke="#fbf2c4">
    <ellipse cx={0} cy={0} rx={13} ry={10} transform="rotate(-20)" stroke="none" />
    <path d="M11,-3 L11,-52 Q24,-44 30,-30" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <g stroke="#fbf7ef" strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const p = ((f + i * 18) % 54) / 54;
      return <path key={i} transform={`translate(${x + p * 60} ${y - p * 110}) scale(${0.6 + p * 0.7})`} d="M0,0 L26,0 L0,26 L26,26" opacity={Math.sin(p * Math.PI)} />;
    })}
  </g>
);

export const Ep018Sleep: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const lyre = f >= 250 && f < 430 ? springAt(f, 250, {damping: 12}, 20) : 0;
  const lyreX = PX + 120;
  const lyreY = GROUND - 30;
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.05]);
  return (
    <Frame bg={theme.sky[0]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1450]}>
        <defs>
          <radialGradient id="ffG18">
            <stop offset="0" stopColor="#fff6b0" stopOpacity={1} />
            <stop offset="0.4" stopColor="#f6d85f" stopOpacity={0.8} />
            <stop offset="1" stopColor="#f6d85f" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({length: 18}, (_, i) => (
          <circle key={i} cx={60 + random(`st${i}`) * 960} cy={430 + random(`sy${i}`) * 560} r={3 + random(`sr${i}`) * 3} fill="#fbf2c4" opacity={0.45 + 0.45 * Math.sin(f / 7 + i)} />
        ))}
        <path d="M870,640 a80,80 0 1,0 55,145 a62,62 0 1,1 -55,-145 Z" fill="#fbf2c4" />
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[120, 250, 980]} flowers={false} />
        <g filter="url(#paper)">
          {[FENCE - 70, FENCE, FENCE + 70].map((x) => (
            <rect key={x} x={x - 9} y={GROUND - 120} width={18} height={130} rx={5} fill="#9b6b4a" />
          ))}
          <rect x={FENCE - 100} y={GROUND - 100} width={200} height={16} rx={6} fill="#b98258" />
          <rect x={FENCE - 100} y={GROUND - 55} width={200} height={16} rx={6} fill="#b98258" />
        </g>
        {SHEEP.map((_, i) => {
          const p = sheepPos(i, f);
          return p ? <Sheep key={i} x={p.x} y={p.y} f={f + i * 5} asleep={false} /> : null;
        })}
        <ellipse cx={PX} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.15} />
        <Pip theme={theme} pose={pose} />
        {lyre > 0.01 && (
          <g transform={`translate(${lyreX} ${lyreY}) scale(${lyre * 0.8})`} filter="url(#paper)">
            <path d="M-50,30 Q-70,-60 -30,-90 M50,30 Q70,-60 30,-90" stroke="#f6c85f" strokeWidth={14} fill="none" strokeLinecap="round" />
            <rect x={-52} y={20} width={104} height={20} rx={8} fill="#f6c85f" />
            <rect x={-40} y={-82} width={80} height={12} rx={6} fill="#f6c85f" />
            {[-24, -8, 8, 24].map((sx) => (
              <path key={sx} d={`M${sx},-72 L${sx},22`} stroke="#fbf7ef" strokeWidth={3} />
            ))}
          </g>
        )}
        {f >= 300 &&
          f < 430 &&
          [0, 1, 2, 3].map((i) => {
            const t = (f - 300 + i * 22) % 88;
            const k = t / 88;
            const x = lyreX + 40 + (c.x - lyreX - 40) * k + Math.sin(t / 7 + i) * 26;
            const y = lyreY - 120 + (c.y + 40 - lyreY + 120) * k;
            return <Note key={i} x={x} y={y} o={Math.sin(k * Math.PI)} />;
          })}
        <g transform={`rotate(${c.rot} ${c.x} ${c.y})`}>
          <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={c.s} />
        </g>
        {f >= 310 &&
          Array.from({length: 9}, (_, i) => {
            const k = lerp(f, [310 + i * 6, 380 + i * 4], [0, 1], Easing.out(Easing.cubic));
            const wx = 100 + random(`fx${i}`) * 880;
            const wy = 1050 + random(`fy${i}`) * 350;
            const a = (i / 9) * Math.PI * 2 + f / 30;
            const tx = c.x + Math.cos(a) * 210 * c.s;
            const ty = c.y + Math.sin(a) * 140 * c.s;
            const x = wx + (tx - wx) * k;
            const y = wy + (ty - wy) * k;
            const tw = 0.6 + 0.4 * Math.sin(f / 3 + i * 1.7);
            return (
              <g key={i} opacity={tw * lerp(f, [310 + i * 6, 320 + i * 6], [0, 1])}>
                <circle cx={x} cy={y} r={26} fill="url(#ffG18)" />
                <circle cx={x} cy={y} r={6} fill="#fffbe0" />
              </g>
            );
          })}
        {f >= 400 && <Zzz f={f} x={c.x + 120} y={c.y - 100} />}
        {f >= 500 && <Zzz f={f + 20} x={PX + 40} y={GROUND - 290} />}
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP018.duration} />
      <Sound sfx={sfx} total={EP018.duration} musicVol={0.18} />
    </Frame>
  );
};
