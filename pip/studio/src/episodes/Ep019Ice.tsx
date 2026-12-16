// pip-019 · The Ice Puddle · 20 с (600 кадрів)
// Калюжа замерзла. Піп сам ковзає, падає й в'їжджає в замет. Хмарка тримає його за руку —
// удвох вони катаються рівно й залишають на льоду слід у формі серця.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP019 = {id: 'Pip019', key: 'pip-019', duration: 600};
export const COVER019 = {frame: 128, title: 'SO SLIPPERY!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#a9cfe0', '#eef5f8'], hill: '#dfeaf0', ground: '#f6f9fb', groundDark: '#d9e6ed'});
const ICE = {x: 540, y: 1590, rx: 420, ry: 120};
const HEART_A = 420;
const HEART_B = 566;
const caps: Cap[] = [
  {from: 0, to: 60, text: "Ice! Let's skate!"},
  {from: 60, to: 240, text: 'Whoa! Whoops!'},
  {from: 240, to: 420, text: 'Hold my hand!'},
  {from: 420, to: 600, text: 'A heart on ice!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.5], [20, 'twinkle.wav', 0.4],
  [62, 'whoosh.wav', 0.6], [96, 'whoosh.wav', 0.5], [118, 'thud.wav', 0.7], [124, 'boing.wav', 0.4],
  [160, 'whoosh.wav', 0.6], [198, 'puff.wav', 0.8], [202, 'thud.wav', 0.5], [216, 'sad.wav', 0.5],
  [244, 'whoosh.wav', 0.5], [290, 'pop.wav', 0.5], [300, 'chime.wav', 0.4],
  [320, 'whoosh.wav', 0.4], [370, 'whoosh.wav', 0.4],
  [HEART_A, 'pop.wav', 0.5], [430, 'grow.wav', 0.5], [480, 'whoosh.wav', 0.35], [530, 'whoosh.wav', 0.35],
  [HEART_B, 'chime.wav', 0.8], [570, 'twinkle.wav', 0.7],
];

// серце на льоду (сплющене в перспективі)
const heartPt = (t: number): [number, number] => {
  const hx = 16 * Math.sin(t) ** 3;
  const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [ICE.x + hx * 15, ICE.y + 10 - hy * 5.2];
};
const heartT = (f: number) => lerp(f, [HEART_A, HEART_B], [0, Math.PI * 2], Easing.inOut(Easing.sin));

const pipState = (f: number) => {
  let x = 410;
  let base = GROUND + 20;
  let lean = 0;
  let air = 0;
  let mood: PipPose['mood'] = 'joy';
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let look: [number, number] = [10, -10];
  let buried = false;
  if (f < 60) {
    mood = f < 30 ? 'wow' : 'joy';
    arms = f < 30 ? ARMS.down : ARMS.up;
    air = hop(f, 34, 50, 60);
  } else if (f < 120) {
    x = 410 + lerp(f, [60, 118], [0, 310], Easing.out(Easing.quad));
    base = GROUND + 30 + lerp(f, [60, 118], [0, 60]);
    lean = Math.sin(f / 2.2) * 22;
    arms = ARMS.up;
    mood = 'surprised';
  } else if (f < 156) {
    x = 720;
    base = GROUND + 90;
    lean = lerp(f, [118, 126], [0, -70]) - lerp(f, [140, 156], [0, -70]);
    mood = f < 140 ? 'scared' : 'determined';
    arms = ARMS.up;
  } else if (f < 200) {
    x = 720 - lerp(f, [156, 198], [0, 540], Easing.in(Easing.quad));
    base = GROUND + 90 - lerp(f, [156, 198], [0, 70]);
    lean = -Math.sin(f / 2) * 25;
    arms = ARMS.up;
    mood = 'scared';
  } else if (f < 248) {
    x = 180;
    base = GROUND + 20;
    buried = f < 222;
    mood = 'sad';
    arms = ARMS.front;
    look = [12, -6];
    air = f >= 222 ? hop(f, 222, 236, 60) : 0;
  } else if (f < 300) {
    x = 180 + lerp(f, [248, 296], [0, 150]);
    base = GROUND + 20 + lerp(f, [248, 296], [0, 30]);
    mood = 'wow';
    look = [14, -14];
    arms = {armL: ARMS.down.armL, armR: [R + 80, -R * 1.1]};
  } else if (f < HEART_A) {
    const k = lerp(f, [300, 410], [0, 1], Easing.inOut(Easing.sin));
    x = 330 + Math.sin(k * Math.PI) * 300;
    base = GROUND + 50 + Math.sin(k * Math.PI * 2) * 20;
    lean = Math.cos(k * Math.PI) * 6;
    mood = 'joy';
    arms = {armL: ARMS.up.armL, armR: [R + 80, -R * 1.1]};
  } else {
    const t = heartT(f);
    const p = heartPt(t);
    x = p[0];
    base = p[1];
    lean = Math.sin(t) * 10;
    mood = 'joy';
    arms = f < HEART_B ? {armL: ARMS.up.armL, armR: [R + 80, -R * 1.1]} : ARMS.up;
    air = hop(f, HEART_B + 4, HEART_B + 20, 70);
  }
  const sq = squash(f, 119, 0.35, 8) + squash(f, 51, 0.18) + squash(f, 237, 0.2) + squash(f, HEART_B + 21, 0.2);
  const br = wobble(f);
  const pose: PipPose = {x, base: base - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [40, 330, 520].some((b) => f >= b && f < b + 4), ...arms};
  return {pose, buried};
};

const cloudPos = (f: number, pose: PipPose): [number, number, 'smile' | 'happy' | 'wink'] | null => {
  if (f < 240) return null;
  const hold: [number, number] = [pose.x + 250, pose.base - 170];
  if (f < 296) {
    const k = springAt(f, 240, {damping: 14});
    return [1350 + (hold[0] - 1350) * k, 700 + (hold[1] - 700) * k, 'smile'];
  }
  return [hold[0], hold[1] + Math.sin(f / 10) * 6, f >= HEART_B + 10 ? 'wink' : 'happy'];
};

const Trail: React.FC<{f: number}> = ({f}) => {
  if (f < HEART_A) return null;
  const tEnd = heartT(f);
  const n = 90;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (tEnd * i) / n;
    const p = heartPt(t);
    pts.push(`${p[0].toFixed(1)},${(p[1] + 4).toFixed(1)}`);
  }
  const glow = f >= HEART_B ? lerp(f, [HEART_B, HEART_B + 10], [0, 1]) : 0;
  return (
    <g>
      {glow > 0 && <polyline points={pts.join(' ')} fill="none" stroke="#f4a6bb" strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" opacity={glow * 0.55} />}
      <polyline points={pts.join(' ')} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts.join(' ')} fill="none" stroke="#9fcbe0" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={0.6} transform="translate(0 4)" />
    </g>
  );
};

const SnowBank: React.FC<{f: number}> = ({f}) => {
  const hit = f >= 198 && f < 222 ? Math.sin((f - 198) * 1.3) * 6 * lerp(f, [198, 222], [1, 0]) : 0;
  return (
    <g filter="url(#paper)" transform={`translate(${hit + 60} 0)`}>
      <path d={`M-60,${GROUND + 40} C-40,${GROUND - 150} 120,${GROUND - 230} 230,${GROUND - 120} C260,${GROUND - 80} 250,${GROUND} 240,${GROUND + 40} Z`} fill="#ffffff" stroke="#d6e4ec" strokeWidth={5} />
    </g>
  );
};

export const Ep019Ice: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const {pose, buried} = pipState(f);
  const cloud = cloudPos(f, pose);
  const zoom = 1.1 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <g filter="url(#paper)">
          <ellipse cx={ICE.x} cy={ICE.y} rx={ICE.rx + 16} ry={ICE.ry + 10} fill="#e3edf3" />
          <ellipse cx={ICE.x} cy={ICE.y} rx={ICE.rx} ry={ICE.ry} fill="#cfe9f5" />
        </g>
        {[[-260, -40, 90], [-60, 30, 120], [170, -30, 80], [240, 50, 60]].map(([dx, dy, w], i) => (
          <path key={i} d={`M${ICE.x + dx},${ICE.y + dy} l${w},-${w * 0.22}`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
        ))}
        <Trail f={f} />
        {f >= 60 && f < 200 && (
          <g stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${pose.x + (f < 156 ? -150 : 150) - i * (f < 156 ? 40 : -40)},${pose.base - 60 - i * 40} l${f < 156 ? -60 : 60},0`} />
            ))}
          </g>
        )}
        <SnowBank f={f} />
        {!buried && (
          <>
            <ellipse cx={pose.x} cy={pose.base + 6} rx={95} ry={16} fill="#5a8fb0" opacity={0.15} />
            <Pip theme={theme} pose={pose} />
          </>
        )}
        {buried && (
          <g>
            {[-40, 40].map((ex) => (
              <g key={ex}>
                <ellipse cx={175 + ex} cy={GROUND - 110} rx={22} ry={f % 30 < 3 ? 3 : 24} fill="#ffffff" stroke="#3a2e2a" strokeWidth={4} />
                {f % 30 >= 3 && <circle cx={183 + ex} cy={GROUND - 112} r={10} fill="#3a2e2a" />}
              </g>
            ))}
          </g>
        )}
        {f >= 198 && f < 228 &&
          Array.from({length: 14}, (_, i) => {
            const t = f - 198;
            const a = -Math.PI * (0.1 + 0.8 * random(`p${i}`));
            return <circle key={i} cx={190 + Math.cos(a) * t * 9} cy={GROUND - 120 + Math.sin(a) * t * 9 + t * t * 0.5} r={10} fill="#ffffff" stroke="#d6e4ec" strokeWidth={2} opacity={lerp(t, [18, 30], [1, 0])} />;
          })}
        {cloud && <Cloud theme={theme} x={cloud[0]} y={cloud[1]} scale={0.7} face={cloud[2]} />}
        <FloatHearts f={f} at={HEART_B + 8} x={ICE.x} y={ICE.y - 380} color={theme.heart} spread={180} />
        {f >= 0 &&
          Array.from({length: 18}, (_, i) => {
            const y = 460 + ((random(`sy${i}`) * 1000 + f * (2 + random(`sv${i}`) * 2)) % 1000);
            return <circle key={`s${i}`} cx={40 + random(`sx${i}`) * 1000 + Math.sin(f / 12 + i) * 12} cy={y} r={5 + random(`sr${i}`) * 4} fill="#ffffff" stroke="#d6e4ec" strokeWidth={2} />;
          })}
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP019.duration} />
      <Sound sfx={sfx} total={EP019.duration} />
    </Frame>
  );
};
