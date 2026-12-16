// pip-023 · The Backward Footprints · 20 с (600 кадрів) — ЧЕРНЕТКА на перегляд власнику
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP023 = {id: 'Pip023', key: 'pip-023', duration: 600};
export const COVER023 = {frame: 50, title: "WHO'S WALKING?!", sub: 'Pip & Cloud'};

const theme = paper({
  sky: ['#a9cfe0', '#eef5f8'],
  hill: '#dfeaf0',
  ground: '#f6f9fb',
  groundDark: '#d9e6ed',
});

const TY = 1612; // лінія сліду
const PB = 1585; // де стоїть Піп
const E0 = 770; // кінець «гармошки» (біля зайця)
const N = 7; // слідів у ланцюжку
const X0 = Array.from({length: N}, (_, i) => 440 + i * 52);
const HEART = {x: 560, y: 1612, rx: 160, ry: 100};
const HN = 16;
const PRINT = '#8fa8bc';
const STAMP = '#7b5e8f';

const caps: Cap[] = [
  {from: 0, to: 60, text: "Who's walking here?!"},
  {from: 60, to: 240, text: 'They keep running away!'},
  {from: 240, to: 330, text: 'Cloud, blow the snow!'},
  {from: 330, to: 420, text: 'Hello, little friend!'},
  {from: 420, to: 600, text: "Let's stamp together!"},
];
const appearAt = (i: number) => 4 + (N - 1 - i) * 5;
const sfx: Sfx[] = [
  ...Array.from({length: N}, (_, i) => [appearAt(i), 'pat.wav', 0.45] as Sfx),
  [50, 'pop.wav', 0.5],
  [64, 'tick.wav', 0.4],
  [80, 'step.wav', 0.35],
  [96, 'step.wav', 0.35],
  [110, 'whoosh.wav', 0.3],
  [130, 'step.wav', 0.35],
  [146, 'step.wav', 0.35],
  [162, 'whoosh.wav', 0.3],
  [182, 'step.wav', 0.35],
  [198, 'step.wav', 0.35],
  [214, 'whoosh.wav', 0.3],
  [232, 'sad.wav', 0.35],
  [240, 'whoosh.wav', 0.6],
  [242, 'pop.wav', 0.5],
  [284, 'puff.wav', 0.8],
  [290, 'whoosh.wav', 0.7],
  [304, 'rustle.wav', 0.6],
  [312, 'twinkle.wav', 0.5],
  [334, 'pop.wav', 0.6],
  [342, 'boing.wav', 0.4],
  [362, 'chirp.wav', 0.4],
  [386, 'pop.wav', 0.6],
  [390, 'chime.wav', 0.5],
  [404, 'boing.wav', 0.35],
  [424, 'rustle.wav', 0.6],
  [446, 'rustle.wav', 0.5],
  [470, 'whoosh.wav', 0.4],
  [488, 'thud.wav', 0.8],
  [490, 'pat.wav', 0.8],
  [492, 'chime.wav', 0.6],
  [500, 'twinkle.wav', 0.6],
  [560, 'pop.wav', 0.4],
];

// ---------- слід лапки ----------
const Paw: React.FC<{x: number; y: number; rot: number; s: number; color: string; o?: number}> = ({x, y, rot, s, color, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * 0.6})`} opacity={o}>
    <ellipse cx={4} cy={0} rx={14} ry={11} fill={color} />
    <circle cx={-14} cy={-11} r={5.5} fill={color} />
    <circle cx={-18} cy={0} r={5.5} fill={color} />
    <circle cx={-14} cy={11} r={5.5} fill={color} />
  </g>
);

// стиснення гармошки: заєць підтягує її до себе ривками
const squeeze = (f: number) => {
  if (f < 70) return 1;
  const jerks = [70, 122, 174];
  let c = 1;
  for (const j of jerks) c -= 0.2 * lerp(f, [j, j + 22], [0, 1], Easing.out(Easing.back(1.6)));
  return c;
};
const hareX = (f: number) => {
  if (f < 340) return 805;
  if (f < 400) return 805 - lerp(f, [340, 356], [0, 85]) - hop(f, 340, 356, 0);
  return 720 + lerp(f, [400, 420], [0, 95]);
};
const accEnd = (f: number) => hareX(f) - 48;
const linePts = (f: number) => {
  const c = squeeze(f);
  const E = accEnd(f);
  return X0.map((x, i) => [E - (E0 - x) * c, TY + (i % 2 ? 12 : -12)] as [number, number]);
};
const heartPts = () =>
  Array.from({length: HN}, (_, j) => {
    const t = (j / HN) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return [HEART.x + (x / 16) * HEART.rx, HEART.y + 8 + (y / 16) * HEART.ry] as [number, number];
  });
const HP = heartPts();
const accPts = (f: number): Array<[number, number]> => {
  const line = linePts(f);
  const L0 = line[0][0];
  const L1 = line[N - 1][0];
  const k = lerp(f, [424, 468], [0, 1]);
  if (k <= 0) return line;
  // гармошка розтягується в серце (16 складок)
  return HP.map((h, j) => {
    const lx = L0 + ((L1 - L0) * j) / (HN - 1);
    const ly = TY + (j % 2 ? 12 : -12);
    return [lx + (h[0] - lx) * k, ly + (h[1] - ly) * k] as [number, number];
  });
};

const Accordion: React.FC<{f: number}> = ({f}) => {
  if (f < 300) return null;
  const pts = accPts(f);
  const closed = f >= 468;
  const o = 1 - lerp(f, [492, 512], [0, 1]);
  const lift = lerp(f, [492, 512], [0, 40]);
  if (o <= 0) return null;
  const segs = pts.map((p, i) => [p, pts[(i + 1) % pts.length]] as const).slice(0, closed ? pts.length : pts.length - 1);
  return (
    <g opacity={o} transform={`translate(0 ${-lift})`} filter="url(#paper)">
      {segs.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i % 2 ? '#dcc9a3' : '#f3e6c8'} strokeWidth={30} />
      ))}
      {/* нитка до зайця */}
      {f < 424 && <path d={`M${pts[N - 1][0]},${pts[N - 1][1]} L${hareX(f) - 44},${TY - 50}`} stroke="#3a2e2a" strokeWidth={3} />}
      {pts.map((p, i) => (
        <Paw key={i} x={p[0]} y={p[1]} rot={0} s={1.2} color={STAMP} />
      ))}
    </g>
  );
};

const Prints: React.FC<{f: number}> = ({f}) => {
  if (f >= 300) return null;
  const pts = linePts(f);
  const fade = 1 - lerp(f, [286, 300], [0, 1]);
  return (
    <g>
      {pts.map((p, i) => {
        const a = springAt(f, appearAt(i), {damping: 10}, 12);
        if (a <= 0) return null;
        return <Paw key={i} x={p[0]} y={p[1]} rot={0} s={1.7 * a} color={PRINT} o={fade} />;
      })}
    </g>
  );
};

const HeartPrints: React.FC<{f: number}> = ({f}) => {
  if (f < 488) return null;
  return (
    <g>
      {HP.map((p, j) => {
        const q = HP[(j + 1) % HN];
        const rot = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 180;
        const a = springAt(f, 488 + (j % 4), {damping: 10}, 10);
        return <Paw key={j} x={p[0]} y={p[1]} rot={rot} s={1.3 * a} color={PRINT} />;
      })}
    </g>
  );
};

// сніг, що злітає від подиху Хмарки
const Blow: React.FC<{f: number}> = ({f}) => {
  if (f < 286 || f > 330) return null;
  const p = (f - 286) / 44;
  return (
    <g opacity={1 - lerp(p, [0.6, 1], [0, 1])}>
      {Array.from({length: 40}, (_, i) => {
        const x0 = 420 + random(`bx${i}`) * 420;
        const x = x0 + p * (160 + random(`bv${i}`) * 260);
        const y = TY + (random(`by${i}`) - 0.5) * 50 - p * (120 + random(`bu${i}`) * 220);
        return <circle key={i} cx={x} cy={y} r={7 + random(`br${i}`) * 9} fill="#ffffff" stroke="#c9d8e2" strokeWidth={2} />;
      })}
    </g>
  );
};
const Snowfall: React.FC<{f: number}> = ({f}) => (
  <g opacity={0.8}>
    {Array.from({length: 16}, (_, i) => {
      const x = 150 + random(`fx${i}`) * 780 + Math.sin(f / 18 + i) * 14;
      const y = 900 + (((f * (1.2 + random(`fv${i}`))) + random(`fy${i}`) * 700) % 700);
      return <circle key={i} cx={x} cy={y} r={5 + random(`fr${i}`) * 4} fill="#ffffff" />;
    })}
  </g>
);

// ---------- заєць (оригінальний персонаж) ----------
const Hare: React.FC<{f: number}> = ({f}) => {
  const x = hareX(f);
  const visible = f >= 300;
  const peek = lerp(f, [300, 330], [0.4, 1]);
  const air = hop(f, 340, 356, 50) + hop(f, 400, 420, 50) + hop(f, 470, 488, 90) + hop(f, 560, 572, 30);
  const y = TY - 8 - air;
  const shy = f < 334;
  const paw = f >= 360 && f < 400;
  const ear = Math.sin(f / 5) * (f >= 330 && f < 345 ? 10 : 3);
  const eye = '#3a2e2a';
  if (!visible) {
    return (
      <g filter="url(#paper)">
        <ellipse cx={805} cy={TY + 8} rx={92} ry={14} fill="#d9e6ed" />
        <path d={`M715,${TY + 8} C735,${TY - 96} 875,${TY - 96} 895,${TY + 8} Z`} fill="#ffffff" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${peek * 1.45})`} filter="url(#paper)">
      <ellipse cx={20} cy={-10} rx={14} ry={12} fill="#ffffff" />
      <ellipse cx={0} cy={-40} rx={46} ry={42} fill="#e6e1d8" />
      <g transform={`rotate(${-10 + ear} -14 -110)`}>
        <ellipse cx={-14} cy={-140} rx={12} ry={42} fill="#e6e1d8" />
        <ellipse cx={-14} cy={-138} rx={6} ry={30} fill="#efb3c2" />
      </g>
      <g transform={`rotate(${12 - ear} 12 -110)`}>
        <ellipse cx={14} cy={-140} rx={12} ry={42} fill="#e6e1d8" />
        <ellipse cx={14} cy={-138} rx={6} ry={30} fill="#efb3c2" />
      </g>
      <circle cx={-8} cy={-96} r={36} fill="#e6e1d8" />
      {shy ? (
        <g stroke={eye} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d="M-30,-100 Q-24,-94 -18,-100" />
          <path d="M-6,-100 Q0,-94 6,-100" />
        </g>
      ) : (
        <g>
          <circle cx={-24} cy={-100} r={5.5} fill={eye} />
          <circle cx={0} cy={-100} r={5.5} fill={eye} />
        </g>
      )}
      <ellipse cx={-12} cy={-86} rx={6} ry={4} fill="#e56b8a" />
      <path d="M-20,-78 Q-12,-72 -4,-78" stroke={eye} strokeWidth={3} fill="none" />
      <ellipse cx={-32} cy={-84} rx={8} ry={5} fill="#e76f6f" opacity={0.5} />
      {paw ? <ellipse cx={-58} cy={-56} rx={18} ry={11} fill="#e6e1d8" transform="rotate(-20 -58 -56)" /> : <ellipse cx={-30} cy={-14} rx={14} ry={9} fill="#e6e1d8" />}
    </g>
  );
};

// ---------- Піп ----------
const pipX = (f: number) => {
  if (f < 70) return 290;
  if (f < 230) {
    // крадеться ривками за слідами
    let x = 290;
    for (const [a, b] of [[76, 110], [128, 162], [180, 214]]) x += lerp(f, [a, b], [0, 75]);
    return x;
  }
  if (f < 360) return 515;
  if (f < 400) return 515 + lerp(f, [360, 376], [0, 45]);
  return 560 - lerp(f, [404, 440], [0, 270]);
};
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const sneaking = f >= 70 && f < 230;
  const air = hop(f, 470, 488, 100) + hop(f, 404, 440, 70) + hop(f, 530, 548, 60) + (sneaking ? Math.abs(Math.sin(f / 6)) * 10 : 0);
  const sq = squash(f, 469, 0.18) + squash(f, 489, 0.26) + squash(f, 441, 0.15) + squash(f, 549, 0.15) + (sneaking ? 0.05 : 0);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [12, 12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  let lean = 0;
  if (f < 6) mood = 'happy';
  else if (f < 70) mood = f < 50 ? 'surprised' : 'scared';
  else if (f < 230) {
    mood = 'determined';
    lean = 8;
    arms = ARMS.front;
  } else if (f < 290) {
    mood = f < 250 ? 'sad' : 'wow';
    look = f < 250 ? [10, 12] : [-10, -14];
  } else if (f < 340) {
    mood = 'wow';
    look = [14, 4];
  } else if (f < 404) {
    mood = f >= 380 ? 'joy' : 'surprised';
    look = [14, 0];
    if (f >= 372) arms = {armL: ARMS.down.armL, armR: [R + 46, -R * 0.9]};
  } else if (f < 470) {
    mood = 'happy';
    look = [12, 6];
  } else {
    mood = f < 540 ? 'joy' : 'happy';
    look = f < 540 ? [10, 12] : [14, -2];
    if (f >= 470 && f < 490) arms = ARMS.up;
  }
  return {x, base: PB - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, lean, blink: [40, 260, 590].some((b) => f >= b && f < b + 4), ...arms};
};

export const Ep023BackwardFootprints: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const enter = springAt(f, 240, {damping: 14});
  const cx = -320 + enter * 640;
  const cy = 1230 + Math.sin(f / 9) * 10 + (f >= 420 ? lerp(f, [420, 450], [0, -30]) : 0);
  const puff = lerp(f, [278, 286], [0, 1]) * (1 - lerp(f, [300, 316], [0, 1]));
  const cloudFace = f >= 278 && f < 312 ? 'puff' : f >= 488 ? 'happy' : 'smile';
  const zoom = 1.3 + lerp(f, [0, 600], [0, 0.03]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[560, 2350]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.ground} />
        <rect x={-200} y={1900} width={1500} height={600} fill={theme.groundDark} opacity={0.6} />
        <Prints f={f} />
        <HeartPrints f={f} />
        <ellipse cx={pose.x} cy={PB + 6} rx={95} ry={16} fill="#000" opacity={0.1} />
        <Pip theme={theme} pose={pose} />
        <Accordion f={f} />
        <Hare f={f} />
        <Blow f={f} />
        <Snowfall f={f} />
        <Cloud theme={theme} x={cx} y={cy} face={cloudFace} puff={puff} scale={0.78} />
        <Burst f={f} at={386} x={(pose.x + hareX(f)) / 2} y={TY - 170} color={theme.sparkle} n={6} dist={130} />
        <Burst f={f} at={490} x={HEART.x} y={HEART.y - 40} color={theme.heart} />
        <FloatHearts f={f} at={500} x={HEART.x} y={HEART.y - 330} color={theme.heart} spread={160} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP023.duration} />
      <Sound sfx={sfx} total={EP023.duration} />
    </Frame>
  );
};
