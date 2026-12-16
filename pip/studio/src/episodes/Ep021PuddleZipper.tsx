// pip-021 · The Puddle Zipper · 20 с (600 кадрів) — ЧЕРНЕТКА на перегляд власнику
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP021 = {id: 'Pip021', key: 'pip-021', duration: 600};
export const COVER021 = {frame: 60, title: 'PUDDLE ZIPPER?!', sub: 'Pip & Cloud'};

const theme = paper();
// Калюжа ближче до глядача; камера піднята (pivot нижче кадру), щоб головне не потрапляло в нижню зону кнопок.
const P = {x: 620, y: 1640, rx: 212, ry: 74};
const XL = P.x - P.rx + 26;
const XR = P.x + P.rx - 26;
const GAP = 64;
const WATER = '#8fc3dc';
const WATER_D = '#76aecb';
const MUD = '#9c7a55';
const FISH = '#e56b8a';

const caps: Cap[] = [
  {from: 0, to: 100, text: 'Puddles have zippers?!'},
  {from: 100, to: 240, text: 'Oops! Someone fell out'},
  {from: 240, to: 340, text: 'Cloud, make a wave!'},
  {from: 340, to: 420, text: 'Just one tooth…'},
  {from: 420, to: 600, text: 'Welcome home, little fish!'},
];
const zipSfx = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 4)}, (_, i) => [a + i * 4, 'tick.wav', 0.35] as Sfx);
const sfx: Sfx[] = [
  [2, 'pluck.wav', 0.6],
  [6, 'whoosh.wav', 0.6],
  ...zipSfx(8, 48),
  [50, 'pop.wav', 0.5],
  [60, 'chime.wav', 0.3],
  [100, 'pop.wav', 0.5],
  [112, 'whoosh.wav', 0.5],
  ...zipSfx(114, 172),
  [174, 'pop.wav', 0.9],
  [176, 'boing.wav', 0.6],
  [188, 'splash.wav', 0.25],
  [196, 'pat.wav', 0.4],
  [212, 'pat.wav', 0.4],
  [222, 'sad.wav', 0.45],
  [228, 'pat.wav', 0.4],
  [240, 'whoosh.wav', 0.6],
  [242, 'pop.wav', 0.5],
  [300, 'puff.wav', 0.7],
  [306, 'rain.wav', 0.2],
  [330, 'splash.wav', 0.35],
  [340, 'pop.wav', 0.5],
  [356, 'tick.wav', 0.6],
  [364, 'pluck.wav', 0.6],
  [372, 'splash.wav', 0.6],
  [380, 'tick.wav', 0.6],
  [386, 'chime.wav', 0.5],
  [420, 'pop.wav', 0.6],
  [430, 'splash.wav', 0.4],
  [452, 'twinkle.wav', 0.6],
  [470, 'splash.wav', 0.5],
  [474, 'chime.wav', 0.5],
  [480, 'boing.wav', 0.5],
];

// ---------- блискавка ----------
// позиція «бігунка» блискавки: ліворуч від нього вода розстібнута
const zipAt = (f: number) => {
  if (f < 6) return XL;
  if (f < 110) return XL + (XR - XL) * lerp(f, [6, 48], [0, 1], Easing.inOut(Easing.quad));
  if (f < 356) return XR - (XR - XL) * lerp(f, [110, 172], [0, 1], Easing.inOut(Easing.quad));
  // рівно один зубчик
  if (f < 380) return XL + 22 * lerp(f, [356, 362], [0, 1]);
  return XL + 22 * (1 - lerp(f, [380, 386], [0, 1]));
};
const gapAt = (x: number, z: number) => {
  const xx = Math.min(Math.max(x, XL), XR);
  if (z <= XL + 1) return 0;
  const small = z - XL < 40; // один зубчик — маленька щілинка
  const k = Math.min(1, Math.max(0, (z - xx) / (small ? 22 : 110)));
  return (small ? 26 : GAP) * k * k * (3 - 2 * k);
};
const halfH = (x: number) => {
  const u = (x - P.x) / P.rx;
  return Math.abs(u) >= 1 ? 0 : P.ry * Math.sqrt(1 - u * u);
};
const xs = Array.from({length: 61}, (_, i) => P.x - P.rx + (2 * P.rx * i) / 60);

const WaterHalf: React.FC<{z: number; top: boolean; f: number}> = ({z, top, f}) => {
  const s = top ? -1 : 1;
  const edge = xs.map((x) => [x, P.y + s * (halfH(x) + gapAt(x, z) / 2)] as const);
  const mid = xs.map((x) => [x, P.y + s * (gapAt(x, z) / 2)] as const).reverse();
  const d = [...edge, ...mid].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';
  const shine = top ? (
    <ellipse cx={P.x - 90 + Math.sin(f / 14) * 6} cy={P.y - 46 - gapAt(P.x - 90, z) / 2} rx={70} ry={8} fill="#ffffff" opacity={0.5} />
  ) : null;
  return (
    <g>
      <path d={d} fill={top ? WATER : WATER_D} filter="url(#paper)" />
      {shine}
    </g>
  );
};

const Mud: React.FC<{z: number}> = ({z}) => {
  const open = xs.filter((x) => gapAt(x, z) > 0.5);
  if (open.length < 2) return null;
  const up = open.map((x) => [x, P.y - gapAt(x, z) / 2 - 4] as const);
  const dn = open.map((x) => [x, P.y + gapAt(x, z) / 2 + 4] as const).reverse();
  const d = [...up, ...dn].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';
  return <path d={d} fill={MUD} />;
};

const Teeth: React.FC<{z: number}> = ({z}) => {
  const items: React.ReactNode[] = [];
  for (let x = XL, i = 0; x <= XR; x += 16, i++) {
    const g = gapAt(x, z);
    const up = i % 2 === 0;
    if (g < 1) {
      items.push(<rect key={i} x={x - 6} y={P.y - (up ? 9 : 1)} width={12} height={10} rx={2} fill="#e9e4d8" stroke="#8d877a" strokeWidth={2} />);
    } else {
      items.push(<rect key={`u${i}`} x={x - 6} y={P.y - g / 2 - 10} width={12} height={9} rx={2} fill="#e9e4d8" stroke="#8d877a" strokeWidth={2} />);
      items.push(<rect key={`d${i}`} x={x - 6 + 8} y={P.y + g / 2 + 1} width={12} height={9} rx={2} fill="#e9e4d8" stroke="#8d877a" strokeWidth={2} />);
    }
  }
  return <g>{items}</g>;
};

const Slider: React.FC<{z: number; tug: number}> = ({z, tug}) => (
  <g transform={`translate(${z} ${P.y})`} filter="url(#paper)">
    <rect x={-20} y={-15} width={40} height={30} rx={8} fill="#c9ced6" />
    <rect x={-50 - tug * 10} y={-9} width={38} height={18} rx={9} fill="#f6c85f" />
    <circle cx={-40 - tug * 10} cy={0} r={4} fill="#3a2e2a" />
  </g>
);

// ---------- рибка ----------
const Fish: React.FC<{x: number; y: number; rot: number; o: number; dir: number; sad?: boolean}> = ({x, y, rot, o, dir, sad}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)`} opacity={o} filter="url(#paper)">
    <path d="M-34,0 L-58,-20 L-54,0 L-58,20 Z" fill="#c9506e" />
    <ellipse cx={0} cy={0} rx={38} ry={22} fill={FISH} />
    <path d="M-4,-20 Q6,-34 16,-18 Z" fill="#c9506e" />
    <circle cx={18} cy={-5} r={6} fill="#ffffff" />
    <circle cx={20} cy={-5} r={3} fill="#3a2e2a" />
    {sad ? <path d="M26,10 Q31,6 36,10" stroke="#3a2e2a" strokeWidth={3} fill="none" /> : <path d="M26,7 Q31,12 36,7" stroke="#3a2e2a" strokeWidth={3} fill="none" />}
  </g>
);
const LAND = {x: 750, y: P.y - P.ry - 26}; // рибка на траві за калюжею
const fishState = (f: number, z: number) => {
  const under = (x: number) => P.y - 30 - gapAt(x, z) / 2;
  if (f < 168) {
    const x = 620 + Math.sin(f / 22) * 95;
    return {x, y: under(x), rot: 0, o: 0.55, dir: Math.cos(f / 22) >= 0 ? 1 : -1, sad: false};
  }
  if (f < 186) {
    // бігунок «вичавлює» рибку на траву
    const p = lerp(f, [168, 186], [0, 1], Easing.linear);
    const x0 = 620 + Math.sin(168 / 22) * 95;
    return {x: x0 + (LAND.x - x0) * p, y: under(x0) + (LAND.y - under(x0)) * p - Math.sin(p * Math.PI) * 160, rot: -40 + p * 400, o: 1, dir: 1, sad: false};
  }
  if (f < 330) {
    // б'ється на траві
    const flop = f < 300 ? Math.abs(Math.sin((f - 186) / 5)) : 0;
    return {x: LAND.x, y: LAND.y - flop * 22, rot: f < 300 ? Math.sin((f - 186) / 5) * 25 : 0, o: 1, dir: 1, sad: true};
  }
  if (f < 362) {
    // хвиля несе рибку до Піпа
    const p = lerp(f, [330, 362], [0, 1]);
    return {x: LAND.x + (XL + 30 - LAND.x) * p, y: LAND.y + (P.y - 34 - LAND.y) * p - Math.sin(p * Math.PI) * 30, rot: Math.sin(f / 3) * 8, o: 1, dir: -1, sad: false};
  }
  if (f < 374) {
    // пірнає в щілинку
    const p = lerp(f, [362, 374], [0, 1]);
    return {x: XL + 30 - 18 * p, y: P.y - 34 + 30 * p, rot: -70 * p, o: 1 - 0.45 * p, dir: -1, sad: false};
  }
  if (f < 440) {
    const x = XL + 12 + lerp(f, [374, 440], [0, 120]);
    return {x, y: P.y - 26, rot: 0, o: 0.55, dir: 1, sad: false};
  }
  if (f < 470) {
    // радісний стрибок
    const p = lerp(f, [440, 470], [0, 1], Easing.linear);
    return {x: XL + 132 + 170 * p, y: P.y - 30 - Math.sin(p * Math.PI) * 230, rot: -50 + 100 * p, o: 1, dir: 1, sad: false};
  }
  const x = XL + 302 - lerp(f, [470, 600], [0, 170]);
  return {x, y: P.y - 26, rot: 0, o: 0.55, dir: -1, sad: false};
};

// ---------- хвилька від Хмарки ----------
const Wave: React.FC<{f: number}> = ({f}) => {
  if (f < 300 || f > 366) return null;
  const toFish = f < 330;
  const x = toFish ? lerp(f, [300, 330], [P.x - 140, LAND.x - 20]) : lerp(f, [330, 362], [LAND.x - 20, XL + 30]);
  const amp = lerp(f, [300, 310], [0, 1]) * (1 - lerp(f, [356, 366], [0, 1]));
  const y = P.y - 20 - (toFish ? 0 : 8);
  return (
    <g filter="url(#paper)" opacity={amp}>
      <path d={`M${x - 70},${y} Q${x - 30},${y - 60 * amp} ${x},${y - 62 * amp} Q${x + 34},${y - 60 * amp} ${x + 70},${y} Z`} fill={WATER} />
      <path d={`M${x - 40},${y - 34 * amp} Q${x},${y - 66 * amp} ${x + 40},${y - 34 * amp}`} stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- Піп ----------
const pipPose = (f: number, z: number): PipPose & {inGap: boolean} => {
  let x = 340;
  let inGap = false;
  if (f >= 6 && f < 110) {
    x = Math.max(340, z - 58);
    inGap = x > 360;
  } else if (f >= 110 && f < 176) {
    x = Math.max(340, z - 58);
    inGap = x > 360;
  }
  const base = inGap ? P.y + 14 : P.y - 4;
  const air = hop(f, 462, 480, 110) + (inGap && ((f > 8 && f < 48) || (f > 114 && f < 172)) ? Math.abs(Math.sin(f / 4)) * 12 : 0);
  const sq = squash(f, 461, 0.18) + squash(f, 481, 0.2) + squash(f, 3, 0.12);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, 8];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  const grab = {armL: ARMS.down.armL, armR: [R + 52, -26] as [number, number]};
  let lean = 0;
  if (f < 50) {
    mood = f < 6 ? 'determined' : 'wow';
    arms = grab;
    lean = f >= 6 ? 8 : 0;
  } else if (f < 110) {
    mood = 'wow';
    look = [0, 14];
  } else if (f < 176) {
    mood = 'determined';
    look = [-12, 6];
    arms = {armL: [-R - 52, -26], armR: ARMS.down.armR};
    lean = -8;
  } else if (f < 240) {
    mood = f < 196 ? 'surprised' : 'scared';
    look = [14, -6];
    arms = f >= 196 ? ARMS.front : ARMS.down;
  } else if (f < 300) {
    mood = 'wow';
    look = [8, -14];
  } else if (f < 350) {
    mood = 'surprised';
    look = f < 330 ? [12, -2] : [6, 4];
  } else if (f < 388) {
    mood = 'determined';
    look = [8, 12];
    arms = grab;
  } else {
    mood = f >= 440 && f < 520 ? 'joy' : 'happy';
    look = f < 470 ? [12, -8] : [8, 6];
    if (f >= 462 && f < 482) arms = ARMS.up;
    if (f >= 540) arms = ARMS.waveR(f);
  }
  return {x, base: base - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, lean, blink: [80, 270, 560].some((b) => f >= b && f < b + 4), ...arms, inGap};
};

export const Ep021PuddleZipper: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const z = zipAt(f);
  const pose = pipPose(f, z);
  const fish = fishState(f, z);
  const tug = f < 10 ? lerp(f, [0, 6], [0, 1]) : f >= 356 && f < 380 ? 1 : 0;
  // Хмарка
  const enter = springAt(f, 240, {damping: 14});
  const cx = -320 + enter * 900;
  const cy = 1250 + Math.sin(f / 9) * 10;
  const puff = lerp(f, [296, 304], [0, 1]) * (1 - lerp(f, [318, 334], [0, 1]));
  const cloudFace = f >= 296 && f < 330 ? 'puff' : f >= 470 ? 'happy' : f >= 380 ? 'wink' : 'smile';
  const zoom = 1.4 + lerp(f, [0, 600], [0, 0.03]);
  const fishOnTop = fish.o >= 1;
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[570, 2415]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[260, 900]} flowers={false} />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.ground} />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.groundDark} opacity={0.6} />
        <ellipse cx={P.x} cy={P.y + 6} rx={P.rx + 14} ry={P.ry + 10} fill="#6f9450" opacity={0.55} />
        <Mud z={z} />
        <WaterHalf z={z} top f={f} />
        {!fishOnTop && <Fish {...fish} />}
        <Teeth z={z} />
        <Slider z={z} tug={tug} />
        <Wave f={f} />
        {fishOnTop && f < 186 && <Fish {...fish} />}
        <ellipse cx={pose.x} cy={pose.inGap ? P.y + 18 : P.y} rx={95} ry={16} fill="#000" opacity={0.12} />
        {fishOnTop && f >= 186 && f < 440 && <Fish {...fish} />}
        <Pip theme={theme} pose={pose} />
        <WaterHalf z={z} top={false} f={f} />
        {fishOnTop && f >= 440 && <Fish {...fish} />}
        <Cloud theme={theme} x={cx} y={cy} face={cloudFace} puff={puff} scale={0.8} />
        <Burst f={f} at={372} x={XL + 10} y={P.y - 20} color="#ffffff" n={6} dist={110} />
        <Burst f={f} at={470} x={XL + 302} y={P.y - 40} color={theme.sparkle} />
        <FloatHearts f={f} at={476} x={(pose.x + XL + 240) / 2} y={P.y - 330} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP021.duration} />
      <Sound sfx={sfx} total={EP021.duration} />
    </Frame>
  );
};
