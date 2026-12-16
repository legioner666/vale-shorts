// pip-016 · The Big Sneeze · 20 с (600 кадрів)
// Хмарка хоче чхнути й не може. Піп лоскоче її пір'їнкою — АПЧХИ! — усе засипає снігом,
// Піп вистрибує з кучугури, а зі снігу з'являється сніговик-сюрприз.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP016 = {id: 'Pip016', key: 'pip-016', duration: 600};
export const COVER016 = {frame: 318, title: 'ACHOO!', sub: 'Pip & Cloud'};

const theme = paper();
const SNEEZE = 330;
const SNOWMAN_X = 800;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Ah… ah…'},
  {from: 60, to: 240, text: 'Ah… ah… nothing!'},
  {from: 240, to: SNEEZE, text: 'Maybe a tickle?'},
  {from: SNEEZE, to: 420, text: 'ACHOO!'},
  {from: 420, to: 600, text: 'Bless you, Cloud!'},
];
// три «вдихи», що нічим не закінчуються
const BUILDS: Array<[number, number]> = [[20, 56], [80, 122], [150, 200]];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.5],
  ...BUILDS.flatMap(([a, b]): Sfx[] => [[a, 'puff.wav', 0.5], [b, 'pop.wav', 0.35]]),
  [204, 'sad.wav', 0.45],
  [244, 'rustle.wav', 0.6], [262, 'step.wav', 0.5], [276, 'step.wav', 0.5],
  [288, 'rustle.wav', 0.6], [300, 'puff.wav', 0.7], [312, 'rustle.wav', 0.6],
  [SNEEZE, 'whoosh.wav', 1], [SNEEZE + 2, 'puff.wav', 0.9], [SNEEZE + 12, 'boing.wav', 0.6], [SNEEZE + 30, 'thud.wav', 0.5],
  [404, 'grow.wav', 0.6], [426, 'twinkle.wav', 0.6], [448, 'pop.wav', 0.8], [452, 'boing.wav', 0.6], [470, 'chime.wav', 0.6], [520, 'twinkle.wav', 0.4],
];

const buildK = (f: number) => {
  for (const [a, b] of BUILDS) if (f >= a && f < b + 6) return f < b ? lerp(f, [a, b], [0, 1], Easing.in(Easing.quad)) : lerp(f, [b, b + 6], [1, 0]);
  if (f >= 290 && f < SNEEZE) return lerp(f, [290, SNEEZE - 4], [0, 1.25], Easing.in(Easing.quad));
  return 0;
};

const cloudState = (f: number) => {
  const k = buildK(f);
  let x = 640;
  let y = 900;
  if (f >= 240 && f < SNEEZE) y = 900 + lerp(f, [240, 275], [0, 200]);
  if (f >= SNEEZE) {
    const rec = springAt(f, SNEEZE, {damping: 9}, 40);
    x = 640 + 70 * rec * lerp(f, [SNEEZE + 20, 400], [1, 0.3]);
    y = 1100 - lerp(f, [SNEEZE, 400], [0, 180], Easing.out(Easing.cubic));
  }
  const tilt = f >= SNEEZE && f < SNEEZE + 16 ? -lerp(f, [SNEEZE, SNEEZE + 16], [16, 0]) : -k * 8;
  const face: 'puff' | 'worried' | 'happy' | 'wink' | 'smile' = f >= 470 && f < 500 ? 'wink' : f >= SNEEZE + 20 ? 'happy' : k > 0.15 ? 'puff' : f >= 200 && f < 240 ? 'worried' : 'smile';
  return {x, y: y + Math.sin(f / 14) * 6, puff: k, tilt, face};
};

const pipState = (f: number): PipPose & {buried: boolean} => {
  let x = 330;
  let lean = 0;
  let air = 0;
  let buried = false;
  if (f >= 250 && f < 285) x = 330 + lerp(f, [250, 285], [0, 130]);
  if (f >= 285 && f < SNEEZE) x = 460;
  if (f >= SNEEZE) {
    const k = lerp(f, [SNEEZE + 2, SNEEZE + 30], [0, 1], Easing.out(Easing.cubic));
    x = 460 - 200 * k;
    lean = -k * 360;
    air = hop(f, SNEEZE + 2, SNEEZE + 30, 160);
  }
  if (f >= SNEEZE + 30 && f < 448) buried = true;
  if (f >= 448) air = hop(f, 448, 470, 230) + hop(f, 500, 516, 50);
  const sq = squash(f, 471, 0.25) + squash(f, 517, 0.18) + squash(f, 249, 0.15);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, -16];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  const k = buildK(f);
  if (f < 240) {
    if (k > 0.2) {
      mood = 'scared';
      arms = ARMS.hold;
    } else if (f >= 200) {
      mood = 'surprised';
    }
  } else if (f < 285) {
    mood = 'determined';
    arms = {armL: ARMS.down.armL, armR: [R + 40, -R * 1.5]};
    look = [12, -8];
  } else if (f < SNEEZE) {
    mood = 'joy';
    arms = {armL: ARMS.down.armL, armR: [R + 60, -R * 2.2]}; // тримає пір'їнку під Хмаркою
    look = [14, -18];
  } else if (f < 448) {
    mood = 'surprised';
    arms = ARMS.up;
  } else {
    mood = 'joy';
    arms = f < 500 ? ARMS.up : ARMS.waveR(f);
    look = [10, -14];
  }
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [44, 232, 540].some((b) => f >= b && f < b + 4), buried, ...arms};
};

const Feather: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#paper)">
    <path d="M0,0 Q-26,-60 0,-130 Q26,-60 0,0 Z" fill="#e56b8a" />
    <path d="M0,10 L0,-120" stroke="#b83a5b" strokeWidth={4} strokeLinecap="round" />
    {[-90, -65, -40].map((dy) => (
      <path key={dy} d={`M0,${dy} L${dy % 2 ? -16 : 16},${dy - 14}`} stroke="#f4a6bb" strokeWidth={3} />
    ))}
  </g>
);

// сніг: бризки з «носика» Хмарки й пластівці, що падають
const Spray: React.FC<{f: number; cx: number; cy: number}> = ({f, cx, cy}) => {
  if (f < SNEEZE || f > SNEEZE + 50) return null;
  const t = f - SNEEZE;
  return (
    <g>
      {Array.from({length: 46}, (_, i) => {
        const a = Math.PI * (0.05 + 0.9 * random(`a${i}`)) + (random(`b${i}`) > 0.75 ? Math.PI : 0);
        const sp = 18 + random(`v${i}`) * 26;
        const x = cx + Math.cos(a) * sp * t * 1.4;
        const y = cy + 40 + Math.sin(a) * sp * t + 0.6 * t * t;
        return <circle key={i} cx={x} cy={y} r={8 + random(`r${i}`) * 10} fill="#ffffff" opacity={lerp(t, [30, 50], [1, 0])} />;
      })}
    </g>
  );
};
const Flakes: React.FC<{f: number}> = ({f}) => {
  if (f < SNEEZE + 6) return null;
  const o = lerp(f, [SNEEZE + 6, SNEEZE + 16], [0, 1]) * lerp(f, [520, 600], [1, 0.35]);
  return (
    <g opacity={o}>
      {Array.from({length: 40}, (_, i) => {
        const sp = 4 + random(`fs${i}`) * 4;
        const y = 480 + ((random(`fy${i}`) * 1100 + (f - SNEEZE) * sp) % 1100);
        const x = 40 + random(`fx${i}`) * 1000 + Math.sin(f / 10 + i) * 14;
        return <circle key={i} cx={x} cy={y} r={6 + random(`fr${i}`) * 6} fill="#ffffff" stroke="#d6e4ec" strokeWidth={2} />;
      })}
    </g>
  );
};

const SnowCover: React.FC<{f: number}> = ({f}) => {
  const k = lerp(f, [SNEEZE + 4, SNEEZE + 40], [0, 1], Easing.out(Easing.cubic));
  if (k <= 0) return null;
  return (
    <g opacity={k} filter="url(#paper)">
      <ellipse cx={180} cy={1560} rx={432} ry={252} fill="#f4f8fb" />
      <ellipse cx={930} cy={1590} rx={462} ry={272} fill="#eef4f8" />
      <path d="M-20,1500 C320,1485 700,1530 1100,1493 L1100,1940 L-20,1940 Z" fill="#f8fbfd" />
      <path d="M-20,1720 C300,1700 760,1750 1100,1715 L1100,1940 L-20,1940 Z" fill="#e3edf3" opacity={0.8} />
    </g>
  );
};

// кучугура над Піпом і сніговик
const Drift: React.FC<{f: number; x: number}> = ({f, x}) => {
  const grow = lerp(f, [SNEEZE + 20, SNEEZE + 36], [0, 1], Easing.out(Easing.back(1.4)));
  const burst = f >= 448 ? lerp(f, [448, 458], [1, 0]) : 1;
  if (grow <= 0 || burst <= 0) return null;
  const wig = f >= 420 && f < 448 ? Math.sin(f * 1.6) * 6 : 0;
  return (
    <g filter="url(#paper)" transform={`translate(${x + wig} ${GROUND}) scale(${grow * (2 - burst)} ${grow * burst})`}>
      <path d="M-200,12 C-205,-120 -110,-235 0,-235 C120,-235 205,-120 200,12 Z" fill="#ffffff" stroke="#d6e4ec" strokeWidth={5} />
      <ellipse cx={-60} cy={-170} rx={60} ry={24} fill="#e9f1f6" />
      {f >= 408 && f < 448 && (
        <g>
          {[-40, 40].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-110} rx={24} ry={f % 40 < 4 ? 3 : 26} fill="#ffffff" stroke="#3a2e2a" strokeWidth={4} />
              {f % 40 >= 4 && <circle cx={ex + 8} cy={-112} r={11} fill="#3a2e2a" />}
            </g>
          ))}
        </g>
      )}
    </g>
  );
};
const Snowman: React.FC<{f: number}> = ({f}) => {
  const k = springAt(f, 404, {damping: 10}, 30);
  if (k <= 0.01) return null;
  const x = SNOWMAN_X;
  const coal = '#3a2e2a';
  const blink = f >= 560 && f < 566;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${k})`}>
      <g filter="url(#paper)">
        <path d="M-100,-150 L-190,-230 M-160,-205 L-180,-245" stroke="#8a5a3b" strokeWidth={10} strokeLinecap="round" />
        <path d={`M100,-150 L190,${-230 + Math.sin(f / 4) * 12} M160,-205 L188,-202`} stroke="#8a5a3b" strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={0} cy={-110} rx={130} ry={115} fill="#ffffff" />
        <ellipse cx={0} cy={-300} rx={88} ry={84} fill="#ffffff" />
        <path d="M-84,-236 Q0,-214 84,-236 L86,-212 Q0,-190 -86,-212 Z" fill="#6aa7c9" />
        <path d="M-12,-300 L70,-288 L-12,-276 Z" fill="#f29a4a" />
      </g>
      {blink ? (
        <path d="M-44,-330 L-20,-330 M20,-330 L44,-330" stroke={coal} strokeWidth={7} strokeLinecap="round" />
      ) : (
        <>
          <circle cx={-32} cy={-330} r={10} fill={coal} />
          <circle cx={32} cy={-330} r={10} fill={coal} />
        </>
      )}
      {[-32, -16, 0, 16, 32].map((dx, i) => (
        <circle key={i} cx={dx} cy={-258 + Math.abs(dx) * -0.25} r={5} fill={coal} />
      ))}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={0} cy={-150 + i * 45} r={10} fill={coal} />
      ))}
    </g>
  );
};

export const Ep016Sneeze: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipState(f);
  const c = cloudState(f);
  const hand = {x: pose.x + (pose.armR ?? ARMS.down.armR)[0], y: pose.base + (pose.armR ?? ARMS.down.armR)[1]};
  const featherOnGround = f < 262;
  const featherHeld = f >= 262 && f < SNEEZE;
  const flash = f >= SNEEZE && f < SNEEZE + 18 ? lerp(f, [SNEEZE, SNEEZE + 18], [0.75, 0]) : 0;
  const shake = f >= SNEEZE && f < SNEEZE + 14 ? Math.sin(f * 3) * 10 : 0;
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540 + shake, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[120, 250, 680, 980]} />
        <SnowCover f={f} />
        <Snowman f={f} />
        {featherOnGround && <Feather x={470} y={GROUND - 4} rot={-80} />}
        {!pose.buried && (
          <>
            <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
            <Pip theme={theme} pose={pose} />
          </>
        )}
        {featherHeld && <Feather x={hand.x} y={hand.y + 30} rot={f >= 285 ? Math.sin(f * 1.1) * 28 : 10} />}
        <Drift f={f} x={260} />
        <g transform={`rotate(${c.tilt} ${c.x} ${c.y})`}>
          <Cloud theme={theme} x={c.x} y={c.y} face={c.face} puff={c.puff} scale={1 + c.puff * 0.08} />
        </g>
        <Spray f={f} cx={c.x} cy={c.y} />
        <Flakes f={f} />
        <FloatHearts f={f} at={480} x={(pose.x + SNOWMAN_X) / 2} y={GROUND - 380} color={theme.heart} spread={170} />
      </Stage>
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#ffffff', opacity: flash}} />}
      <Captions theme={theme} caps={caps} f={f} total={EP016.duration} />
      <Sound sfx={sfx} total={EP016.duration} />
    </Frame>
  );
};
