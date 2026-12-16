// pip-027 · Cloud Tries On Glasses · 20 с (600 кадрів)
// Хмарка в паперових окулярах: одне скельце зменшує, друге збільшує — все плутається.
// Піп розділяє скельця й ставить на підставки: одне збільшує сонечко-жучка, друге вміщує їхній спільний портрет.
import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, Sun, wobble} from '../lib/kit';

export const EP027 = {id: 'Pip027', key: 'pip-027', duration: 600};
export const COVER027 = {frame: 40, title: 'FUNNY GLASSES', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: "Cloud's new glasses"},
  {from: 60, to: 240, text: 'Everything looks funny!'},
  {from: 240, to: 420, text: 'Two lenses, two jobs'},
  {from: 420, to: 600, text: 'Say cheese!'},
];
const steps = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 8)}, (_, i) => [a + i * 8, 'step.wav', 0.4] as Sfx);
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [8, 'whoosh.wav', 0.4],
  [18, 'pop.wav', 0.7],
  [24, 'twinkle.wav', 0.5],
  [36, 'boing.wav', 0.8],
  [58, 'pop.wav', 0.5],
  [92, 'whoosh.wav', 0.6],
  [108, 'pop.wav', 0.6],
  [120, 'boing.wav', 0.7],
  [138, 'tick.wav', 0.6],
  [176, 'pop.wav', 0.5],
  [184, 'twinkle.wav', 0.4],
  [200, 'sad.wav', 0.4],
  [240, 'pop.wav', 0.6],
  [250, 'whoosh.wav', 0.5],
  [266, 'pat.wav', 0.6],
  [276, 'pop.wav', 0.9],
  [278, 'pluck.wav', 0.5],
  ...steps(296, 314),
  [318, 'pat.wav', 0.7],
  [330, 'chirp.wav', 0.5],
  [372, 'grow.wav', 0.5],
  [376, 'chime.wav', 0.5],
  ...steps(382, 404),
  [412, 'pat.wav', 0.7],
  [420, 'pop.wav', 0.6],
  ...steps(422, 444),
  [430, 'whoosh.wav', 0.4],
  [470, 'tick.wav', 0.5],
  [480, 'twinkle.wav', 0.8],
  [482, 'chime.wav', 0.6],
  [498, 'boing.wav', 0.4],
  [562, 'twinkle.wav', 0.5],
];

// ---------- геометрія ----------
const SUN: [number, number] = [860, 640];
const LA = {x: 170, y: 1418, r: 72, zoom: 2.4}; // збільшувальне скельце
const LB = {x: 760, y: 1210, r: 115, zoom: 0.25}; // «ширококутне» скельце
const STEM_X = 172;

// ---------- Піп ----------
const pipX = (f: number) => 330 - lerp(f, [296, 314], [0, 70]) + lerp(f, [382, 404], [0, 340]) - lerp(f, [422, 444], [0, 60]);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const walking = (f >= 296 && f < 314) || (f >= 382 && f < 404) || (f >= 422 && f < 444);
  const air = (walking ? Math.abs(Math.sin(f / 4)) * 14 : 0) + hop(f, 372, 388, 60) + hop(f, 486, 504, 100) + hop(f, 572, 588, 40);
  const sq = squash(f, 266, 0.15) + squash(f, 276, 0.12) + squash(f, 371, 0.15) + squash(f, 485, 0.18) + squash(f, 505, 0.22);
  const br = wobble(f);
  const base = GROUND - air;
  const rel = (p: [number, number]): [number, number] => [p[0] - x, p[1] - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, -12];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  if (f < 24) {
    armR = ARMS.waveR(f).armR;
  } else if (f < 60) {
    mood = 'surprised';
  } else if (f < 120) {
    mood = 'happy';
  } else if (f < 176) {
    mood = 'surprised';
    armR = ARMS.waveR(f).armR;
  } else if (f < 244) {
    mood = 'scared';
    look = [12, -14];
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f < 296) {
    mood = f < 266 ? 'wow' : 'determined';
    look = [0, -14];
    if (f >= 256) {
      const sep = lerp(f, [276, 288], [0, 1]);
      armL = [-58 - sep * 60, -2 * 115 - 34 + sep * 40];
      armR = [58 + sep * 60, -2 * 115 - 34 + sep * 40];
    }
  } else if (f < 330) {
    mood = 'determined';
    look = [-14, -4];
    armL = f < 318 ? [-80, -150] : rel([LA.x + LA.r * 0.7, LA.y]);
    armR = [104, -150];
  } else if (f < 382) {
    mood = f < 368 ? 'happy' : 'wow';
    look = [-14, 0];
    armR = [104, -150];
  } else if (f < 420) {
    mood = 'determined';
    look = [14, -10];
    armR = f < 404 ? [104, -150] : rel([LB.x - LB.r * 0.7, LB.y + 20]);
  } else if (f < 480) {
    mood = f < 450 ? 'happy' : 'joy';
    look = [10, -8];
    if (f >= 450) {
      armL = ARMS.down.armL;
      armR = [140, -130];
    }
  } else if (f < 530) {
    mood = 'joy';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else {
    mood = 'proud';
    look = [12, -8];
  }
  return {x, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [48, 236, 446, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 0, {damping: 14}, 30);
  let x = 1300 - enter * 650;
  let y = 1040 + Math.sin(f / 9) * 10;
  if (f >= 420) {
    x = x - lerp(f, [420, 450], [0, 20]);
    y = y + lerp(f, [420, 450], [0, 20]);
  }
  const dizzy = f >= 176 && f < 244 ? Math.sin((f - 176) / 4) * 12 * lerp(f, [228, 244], [1, 0]) : 0;
  let face: CloudFace = 'smile';
  if (f >= 30 && f < 60) face = 'puff';
  else if (f >= 60 && f < 120) face = 'worried';
  else if (f >= 120 && f < 244) face = 'worried';
  else if (f >= 244 && f < 450) face = 'happy';
  else if (f >= 450) face = f >= 556 && f < 590 ? 'wink' : 'happy';
  return {x, y, rot: dizzy, face, scale: 1.1};
};

// ---------- окуляри ----------
const Lens: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#d8eef7" opacity={0.35} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#3a2e2a" strokeWidth={Math.max(6, r * 0.12)} />
    <path d={`M${x - r * 0.5},${y - r * 0.35} q${r * 0.2},${-r * 0.25} ${r * 0.45},${-r * 0.3}`} stroke="#ffffff" strokeWidth={Math.max(4, r * 0.07)} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);
const Glasses: React.FC<{x: number; y: number; rot: number; s: number; sep?: number}> = ({x, y, rot, s, sep = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {sep < 0.05 && <path d="M-8,-4 Q0,-14 8,-4" stroke="#3a2e2a" strokeWidth={6} fill="none" />}
    <Lens x={-42 - sep * 60} y={0} r={34} />
    <Lens x={42 + sep * 60} y={0} r={34} />
    {sep < 0.05 && <path d="M-76,-6 L-96,-14 M76,-6 L96,-14" stroke="#3a2e2a" strokeWidth={6} strokeLinecap="round" />}
  </g>
);

const glassesState = (f: number, c: ReturnType<typeof cloudState>, p: PipPose) => {
  const onFace = {x: c.x, y: c.y - 6 * c.scale, rot: c.rot, s: c.scale * 1.3};
  if (f < 18) {
    const k = springAt(f, 2, {damping: 12}, 16);
    return {x: onFace.x, y: onFace.y - 260 * (1 - k), rot: (1 - k) * -40, s: onFace.s};
  }
  if (f < 92) return onFace;
  if (f < 108) {
    // перевертає окуляри догори дриґом
    const k = lerp(f, [92, 108], [0, 1], Easing.inOut(Easing.cubic));
    return {...onFace, y: onFace.y - Math.sin(k * Math.PI) * 120, rot: onFace.rot + 180 * k};
  }
  if (f < 250) return {...onFace, rot: onFace.rot + 180};
  const held = {x: p.x, y: p.base - 2 * 115 - 40, rot: 0, s: 1};
  if (f < 266) {
    const k = lerp(f, [250, 266], [0, 1], Easing.inOut(Easing.quad));
    return {x: onFace.x + (held.x - onFace.x) * k, y: onFace.y + (held.y - onFace.y) * k - Math.sin(k * Math.PI) * 120, rot: 180 + 180 * k, s: onFace.s + (1 - onFace.s) * k};
  }
  return held;
};

// ---------- жучок і квітка ----------
const Ladybug: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle cx={0} cy={-15} r={8} fill="#3a2e2a" />
    <circle cx={-3} cy={-17} r={2} fill="#ffffff" />
    <circle cx={3} cy={-17} r={2} fill="#ffffff" />
    <ellipse cx={0} cy={0} rx={13} ry={15} fill="#d1495b" />
    <line x1={0} y1={-14} x2={0} y2={15} stroke="#3a2e2a" strokeWidth={2} />
    <circle cx={-6} cy={-3} r={3} fill="#3a2e2a" />
    <circle cx={6} cy={4} r={3} fill="#3a2e2a" />
    <circle cx={5} cy={-6} r={2.5} fill="#3a2e2a" />
  </g>
);
const bugY = (f: number) => (f < 300 ? GROUND - 6 : GROUND - 6 - lerp(f, [300, 370], [0, LA.y > 0 ? GROUND - 6 - LA.y : 0]));
const Stem: React.FC<{f: number}> = ({f}) => (
  <g>
    <path d={`M${STEM_X},${GROUND} Q${STEM_X + 8},${GROUND - 70} ${STEM_X},${GROUND - 150}`} stroke="#6aa84f" strokeWidth={8} fill="none" />
    <path d={`M${STEM_X},${GROUND - 60} q22,-6 30,-24 q-24,0 -30,24`} fill="#7cbf5a" />
    <g filter="url(#paper)">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={STEM_X + Math.cos((a * Math.PI) / 180) * 16} cy={GROUND - 164 + Math.sin((a * Math.PI) / 180) * 16} r={13} fill="#ffffff" />
      ))}
      <circle cx={STEM_X} cy={GROUND - 164} r={11} fill="#f6c85f" />
    </g>
    <Ladybug x={STEM_X + (f >= 300 ? 0 : 0)} y={bugY(f)} rot={f >= 300 && f < 370 ? Math.sin(f / 3) * 6 : 0} s={0.9} />
  </g>
);

// ---------- світ (рендериться також усередині скелець) ----------
const World: React.FC<{f: number; pose: PipPose; c: ReturnType<typeof cloudState>; inLens?: boolean}> = ({f, pose, c, inLens}) => (
  <g>
    {inLens && <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#sky)" />}
    <Sun theme={theme} x={SUN[0]} y={SUN[1]} f={f} />
    <Hills theme={theme} />
    <Ground theme={theme} flowers={false} tufts={[320, 520, 980]} />
    <Stem f={f} />
    <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
    <Pip theme={theme} pose={pose} />
    <g transform={`rotate(${c.rot} ${c.x} ${c.y})`}>
      <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={c.scale} puff={f >= 30 && f < 60 ? 0.6 : 0} />
    </g>
  </g>
);

const LensOnStand: React.FC<{id: string; l: {x: number; y: number; r: number; zoom: number}; k: number; children: React.ReactNode}> = ({id, l, k, children}) => {
  if (k <= 0) return null;
  const r = l.r * k;
  return (
    <g>
      <g filter="url(#paper)">
        <rect x={l.x - 7} y={l.y + r - 4} width={14} height={GROUND - l.y - r + 10} fill="#9b6b4a" opacity={k} />
        <ellipse cx={l.x} cy={GROUND + 4} rx={40 * k} ry={10 * k} fill="#9b6b4a" />
      </g>
      <clipPath id={id}>
        <circle cx={l.x} cy={l.y} r={r} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${l.x} ${l.y}) scale(${l.zoom}) translate(${-l.x} ${-l.y})`}>{children}</g>
      </g>
      <Lens x={l.x} y={l.y} r={r} />
    </g>
  );
};

// ---------- «погляд крізь окуляри» ----------
const POV: React.FC<{f: number; from: number; to: number; flipped: boolean}> = ({f, from, to, flipped}) => {
  if (f < from || f >= to) return null;
  const open = lerp(f, [from, from + 6], [0, 1], Easing.out(Easing.cubic)) * lerp(f, [to - 6, to], [1, 0]);
  const L: [number, number] = [292, 1040];
  const Rr: [number, number] = [788, 1040];
  const rad = 236 * open;
  const sunTiny = <Sun theme={theme} x={L[0]} y={L[1]} f={f} scale={0.22} />;
  const sunHuge = <Sun theme={theme} x={L[0] + 30} y={L[1] + 60} f={f} scale={2.7} />;
  const pipHuge = (
    <g transform={`translate(${Rr[0]} ${Rr[1]}) scale(3.3) translate(${-Rr[0]} ${-Rr[1]})`}>
      <Pip theme={theme} pose={{x: Rr[0], base: Rr[1] + 145, mood: 'wow', look: [Math.sin(f / 4) * 6, -4], blink: f >= 44 && f < 48}} />
    </g>
  );
  const pipTiny = (
    <g>
      <rect x={Rr[0] - 300} y={Rr[1] + 60} width={600} height={300} fill={theme.ground} />
      <g transform={`translate(${Rr[0]} ${Rr[1] + 60}) scale(0.32) translate(${-Rr[0]} ${-(Rr[1] + 60)})`}>
        <Pip theme={theme} pose={{x: Rr[0], base: Rr[1] + 60, mood: 'surprised', ...ARMS.waveR(f)}} />
      </g>
    </g>
  );
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={0} width={1080} height={1920} fill="#3a2e2a" opacity={0.92 * Math.min(1, open * 1.5)} />
        {[L, Rr].map(([x, y], i) => (
          <g key={i}>
            <clipPath id={`pov${i}`}>
              <circle cx={x} cy={y} r={rad} />
            </clipPath>
            <g clipPath={`url(#pov${i})`}>
              <rect x={x - 260} y={y - 260} width={520} height={520} fill="url(#sky)" />
              {i === 0 ? (flipped ? sunHuge : sunTiny) : flipped ? pipTiny : pipHuge}
            </g>
            <circle cx={x} cy={y} r={rad} fill="none" stroke="#fbf7ef" strokeWidth={22} />
          </g>
        ))}
        <path d={`M${L[0] + rad},${L[1] - 10} Q540,${L[1] - 60} ${Rr[0] - rad},${Rr[1] - 10}`} stroke="#fbf7ef" strokeWidth={22} fill="none" opacity={open} />
      </svg>
    </AbsoluteFill>
  );
};

export const Ep027Glasses: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const g = glassesState(f, c, pose);
  const sep = lerp(f, [276, 288], [0, 1], Easing.out(Easing.back(2)));
  const kA = f >= 318 ? springAt(f, 312, {damping: 12}, 14) : 0;
  const kB = f >= 412 ? springAt(f, 406, {damping: 12}, 14) : 0;
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  const flash = f >= 480 && f < 492 ? lerp(f, [480, 492], [0.75, 0]) : 0;
  // скельця в руках Піпа після розділення
  const handL = [pose.x + (pose.armL ?? ARMS.down.armL)[0], pose.base + (pose.armL ?? ARMS.down.armL)[1]];
  const handR = [pose.x + (pose.armR ?? ARMS.down.armR)[0], pose.base + (pose.armR ?? ARMS.down.armR)[1]];
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <World f={f} pose={pose} c={c} />
        {f < 288 && <Glasses x={g.x} y={g.y} rot={g.rot} s={g.s} sep={sep} />}
        {f >= 288 && f < 318 && <Lens x={handL[0]} y={handL[1] - 30} r={34} />}
        {f >= 288 && f < 412 && <Lens x={handR[0]} y={handR[1] - 30} r={34} />}
        <LensOnStand id="lensA" l={LA} k={kA}>
          <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
          <Stem f={f} />
        </LensOnStand>
        <LensOnStand id="lensB" l={LB} k={kB}>
          <World f={f} pose={pose} c={c} inLens />
        </LensOnStand>
        {/* запаморочення: зірочки довкола Хмарки */}
        {f >= 176 && f < 240 &&
          [0, 1, 2].map((i) => {
            const a = (f - 176) / 6 + (i * Math.PI * 2) / 3;
            return <Star key={i} x={c.x + Math.cos(a) * 200} y={c.y - 150 + Math.sin(a) * 40} s={0.9} color={theme.sparkle} />;
          })}
        <FloatHearts f={f} at={496} x={(pose.x + c.x) / 2} y={GROUND - 480} color={theme.heart} spread={170} />
      </Stage>
      <POV f={f} from={24} to={58} flipped={false} />
      <POV f={f} from={118} to={174} flipped />
      {flash > 0 && <AbsoluteFill style={{background: '#ffffff', opacity: flash}} />}
      <Captions theme={theme} caps={caps} f={f} total={EP027.duration} />
      <Sound sfx={sfx} total={EP027.duration} />
    </Frame>
  );
};
