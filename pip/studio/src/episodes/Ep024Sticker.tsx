// pip-024 · The Runaway Sticker · 20 с (600 кадрів)
// Наклейка-зірочка тікає з альбому; Піп ловить її, вона розсипає три цятки,
// з цяток Піп викладає сузір'я, а зірочка сама займає останнє місце.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, squash, Stage, wobble} from '../lib/kit';

export const EP024 = {id: 'Pip024', key: 'pip-024', duration: 600};
export const COVER024 = {frame: 476, title: 'COME BACK, STAR!', sub: 'Pip & Cloud'};

// кімната: стіна замість неба, дерев'яний стіл замість трави
const theme = paper({sky: ['#f1dfc0', '#e9cfa6'], ground: '#c8946a', groundDark: '#a8764f'});

const caps: Cap[] = [
  {from: 0, to: 60, text: "Pip's sticker album"},
  {from: 60, to: 240, text: 'Come back, little star!'},
  {from: 240, to: 420, text: 'Dot, dot, dot…'},
  {from: 420, to: 600, text: 'Twinkle, twinkle!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [8, 'boing.wav', 0.6],
  [30, 'pat.wav', 0.7],
  [46, 'boing.wav', 0.6],
  [60, 'pop.wav', 0.5],
  [84, 'boing.wav', 0.5],
  [70, 'step.wav', 0.4],
  [80, 'step.wav', 0.4],
  [90, 'step.wav', 0.4],
  [116, 'boing.wav', 0.6],
  [122, 'thud.wav', 0.6],
  [150, 'step.wav', 0.4],
  [160, 'step.wav', 0.4],
  [170, 'step.wav', 0.4],
  [186, 'boing.wav', 0.7],
  [196, 'thud.wav', 0.6],
  [198, 'pop.wav', 0.8],
  [214, 'pat.wav', 0.5],
  [220, 'pat.wav', 0.5],
  [226, 'pat.wav', 0.5],
  [230, 'sad.wav', 0.45],
  [240, 'pop.wav', 0.6],
  [256, 'chime.wav', 0.35],
  [305, 'pat.wav', 0.7],
  [355, 'pat.wav', 0.7],
  [360, 'pluck.wav', 0.5],
  [405, 'pat.wav', 0.7],
  [410, 'pluck.wav', 0.5],
  [420, 'pop.wav', 0.6],
  [432, 'boing.wav', 0.6],
  [466, 'pop.wav', 0.8],
  [468, 'chime.wav', 0.6],
  [474, 'twinkle.wav', 0.6],
  [490, 'boing.wav', 0.4],
  [506, 'puff.wav', 0.6],
  [516, 'whoosh.wav', 0.6],
  [546, 'thud.wav', 0.4],
  [566, 'twinkle.wav', 0.6],
  [570, 'chime.wav', 0.45],
];

// ---------- геометрія альбому ----------
const SPINE = 625;
const TOP = 1100;
const LEFT_PAGE = {x: 385, w: 240};
const RIGHT_PAGE = {x: SPINE, w: 240};
const SLOT: [number, number] = [455, 1185]; // місце зірочки на лівій сторінці
// сузір'я на правій (нічній) сторінці: три цятки + місце для зірочки
const SPOTS: Array<[number, number]> = [
  [688, 1352],
  [738, 1222],
  [812, 1312],
  [792, 1150],
];
const DOT_COLORS = ['#d1495b', '#7cd6a5', '#8fd0f0'];
const DROP: Array<[number, number]> = [
  [655, 1500],
  [715, 1504],
  [775, 1500],
];
const PICK = [270, 320, 370]; // кадр, коли Піп піднімає цятку i
const PLACE = [305, 355, 405]; // кадр, коли цятка лягає на місце

// дуга між двома точками
const arcPos = (k: number, a: [number, number], b: [number, number], h: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * h];

// ---------- Піп ----------
const pipX = (f: number) => 260 + lerp(f, [66, 100], [0, 160]) + lerp(f, [146, 176], [0, 120]) - lerp(f, [250, 268], [0, 40]) - lerp(f, [524, 552], [0, 240]);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const air = PICK.reduce((a, p, i) => a + hop(f, p + 2, PLACE[i] + 2, 110), 0) + hop(f, 490, 508, 90) + hop(f, 556, 572, 50) + (f >= 66 && f < 100 ? Math.abs(Math.sin((f - 66) / 5)) * 14 : 0) + (f >= 146 && f < 176 ? Math.abs(Math.sin((f - 146) / 5)) * 14 : 0);
  const sq = squash(f, 30, 0.18) + squash(f, 122, 0.24) + squash(f, 196, 0.28) + squash(f, 489, 0.18) + squash(f, 509, 0.22) + squash(f, 573, 0.18);
  const br = wobble(f);
  const base = GROUND - air;
  const rel = (p: [number, number]): [number, number] => [p[0] - x, p[1] - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, -8];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  let lean = 0;
  if (f < 8) {
    look = [12, -10];
  } else if (f < 30) {
    mood = 'surprised';
    look = [10, -14];
  } else if (f < 46) {
    mood = 'wow';
    look = [0, 14]; // косить очима на ніс
  } else if (f < 66) {
    mood = 'surprised';
    look = [14, 6];
  } else if (f < 112) {
    mood = 'determined';
    look = [14, 4];
    armL = ARMS.front.armL;
  } else if (f < 140) {
    // перший «хлоп» долонею
    mood = f < 122 ? 'determined' : 'surprised';
    look = [14, 10];
    lean = lerp(f, [112, 122], [0, 8]) - lerp(f, [126, 140], [0, 8]);
    armR = f < 122 ? [R + 40 - lerp(f, [112, 120], [0, -10]), lerp(f, [112, 122], [-R * 1.9, -30])] : [140, -20];
  } else if (f < 184) {
    mood = 'determined';
    look = [14, 4];
    armL = ARMS.front.armL;
  } else if (f < 230) {
    // другий «хлоп» — зірочка злітає й розсипає цятки
    mood = f < 196 ? 'determined' : f < 212 ? 'scared' : 'surprised';
    look = f < 196 ? [14, 10] : [12, -14];
    lean = lerp(f, [184, 196], [0, 9]) - lerp(f, [200, 214], [0, 9]);
    armR = f < 196 ? [R + 40, lerp(f, [184, 196], [-R * 1.9, -25])] : [150, -20];
  } else if (f < 252) {
    mood = 'sad';
    look = [12, 12];
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f < 270) {
    mood = 'wow';
    look = [14, -12];
  } else if (f < 420) {
    // викладає три цятки
    mood = 'determined';
    let i = 0;
    while (i < 2 && f >= PLACE[i] + 8) i++;
    const pick = DROP[i];
    const spot = SPOTS[i];
    const handAt = f < PICK[i] ? lerp(f, [PLACE[i - 1] ?? 270, PICK[i]], [0, 1]) : 0;
    if (f < PICK[i] && i > 0) {
      // повертається від попереднього місця до наступної цятки
      const prev = rel(SPOTS[i - 1]);
      const next = rel(pick);
      armR = [prev[0] + (next[0] - prev[0]) * handAt, prev[1] + (next[1] - prev[1]) * handAt];
      look = [12, 12];
    } else if (f < PICK[i]) {
      armR = rel(pick);
      look = [12, 12];
    } else if (f <= PLACE[i]) {
      const k = lerp(f, [PICK[i] + 4, PLACE[i]], [0, 1]);
      const p = arcPos(k, pick, spot, 40);
      armR = rel(p);
      look = [12, -10];
    } else {
      armR = rel(spot);
      mood = 'proud';
      look = [12, -10];
    }
  } else if (f < 440) {
    mood = 'happy';
    look = [14, -14];
  } else if (f < 470) {
    mood = 'wow';
    look = [14, -16];
  } else if (f < 520) {
    mood = 'joy';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
    look = [10, -12];
  } else if (f < 556) {
    mood = 'surprised';
    look = [14, -6];
  } else {
    mood = 'joy';
    look = [12, -10];
    if (f < 576) {
      armL = ARMS.up.armL;
      armR = ARMS.up.armR;
    }
  }
  return {x, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, lean, mood, look, armL, armR, blink: [40, 238, 430, 590].some((b) => f >= b && f < b + 4)};
};

// ---------- зірочка-наклейка ----------
type StarS = {x: number; y: number; rot: number; s: number; wink?: boolean; hidden?: boolean; peek?: boolean};
const starState = (f: number, p: PipPose): StarS => {
  const nose: [number, number] = [p.x + 4, p.base - R + 2];
  const t1: [number, number] = [420, GROUND - 44];
  const t2: [number, number] = [560, GROUND - 44];
  const t3: [number, number] = [700, GROUND - 44];
  const corner: [number, number] = [848, TOP - 28];
  if (f < 8) return {x: SLOT[0], y: SLOT[1], rot: 0, s: 1};
  if (f < 30) {
    const k = lerp(f, [8, 30], [0, 1], Easing.out(Easing.quad));
    const [x, y] = arcPos(k, SLOT, nose, 160);
    return {x, y, rot: k * 360, s: 1 - k * 0.15};
  }
  if (f < 46) return {x: nose[0], y: nose[1], rot: Math.sin(f / 2) * 6, s: 0.85};
  if (f < 60) {
    const [x, y] = arcPos(lerp(f, [46, 60], [0, 1]), nose, t1, 120);
    return {x, y, rot: -lerp(f, [46, 60], [0, 360]), s: 0.85 + lerp(f, [46, 60], [0, 0.15])};
  }
  if (f < 84) return {x: t1[0], y: t1[1] + Math.sin(f / 2) * 3, rot: 0, s: 1};
  if (f < 104) {
    const [x, y] = arcPos(lerp(f, [84, 104], [0, 1]), t1, t2, 110);
    return {x, y, rot: lerp(f, [84, 104], [0, 360]), s: 1};
  }
  if (f < 116) return {x: t2[0], y: t2[1], rot: 0, s: 1};
  if (f < 140) {
    const [x, y] = arcPos(lerp(f, [116, 140], [0, 1], Easing.out(Easing.quad)), t2, t3, 140);
    return {x, y, rot: lerp(f, [116, 140], [0, 360]), s: 1};
  }
  if (f < 186) return {x: t3[0], y: t3[1] + Math.sin(f / 3) * 3, rot: Math.sin(f / 4) * 8, s: 1};
  if (f < 222) {
    const k = lerp(f, [186, 222], [0, 1], Easing.out(Easing.cubic));
    const [x, y] = arcPos(k, t3, corner, 260);
    return {x, y, rot: k * 720, s: 1};
  }
  // ховається за верхнім краєм альбому й підглядає
  if (f < 432) return {x: corner[0], y: corner[1] + 14 + Math.sin(f / 9) * 4, rot: -12, s: 1, peek: true};
  if (f < 466) {
    const k = lerp(f, [432, 466], [0, 1], Easing.inOut(Easing.quad));
    const [x, y] = arcPos(k, corner, SPOTS[3], 160);
    return {x, y, rot: k * 360, s: 1 - k * 0.1};
  }
  return {x: SPOTS[3][0], y: SPOTS[3][1], rot: 0, s: 0.9 + (f < 476 ? Math.sin(((f - 466) / 10) * Math.PI) * 0.25 : 0), wink: f >= 556 && f < 590};
};

const starPath = (r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.48;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};

const StarSticker: React.FC<{st: StarS; r?: number; color?: string}> = ({st, r = 46, color = '#f6c85f'}) => (
  <g transform={`translate(${st.x} ${st.y}) rotate(${st.rot}) scale(${st.s})`}>
    <g filter="url(#paper)">
      <path d={starPath(r + 7)} fill="#fbf7ef" strokeLinejoin="round" />
      <path d={starPath(r)} fill={color} />
    </g>
    <circle cx={-12} cy={-4} r={5} fill="#3a2e2a" />
    {st.wink ? <path d="M6,-4 Q12,-11 18,-4" stroke="#3a2e2a" strokeWidth={4} fill="none" strokeLinecap="round" /> : <circle cx={12} cy={-4} r={5} fill="#3a2e2a" />}
    <path d="M-8,8 Q0,15 8,8" stroke="#3a2e2a" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

const Dot: React.FC<{x: number; y: number; c: string; s?: number}> = ({x, y, c, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter="url(#paper)">
      <circle r={21} fill={c} />
    </g>
    <circle cx={-6} cy={-7} r={6} fill="#ffffff" opacity={0.55} />
  </g>
);

const dotPos = (i: number, f: number, p: PipPose): [number, number] | null => {
  const fall = DROP[i];
  if (f < 198) return null;
  if (f < 214 + i * 6) {
    const from: [number, number] = [705, GROUND - 230];
    const k = lerp(f, [198, 214 + i * 6], [0, 1], Easing.in(Easing.quad));
    return [from[0] + (fall[0] - from[0]) * k, from[1] + (fall[1] - from[1]) * k - Math.sin(k * Math.PI) * 90];
  }
  if (f < PICK[i]) return fall;
  if (f < PLACE[i]) {
    const h = p.armR ?? ARMS.down.armR;
    return [p.x + h[0], p.base + h[1]];
  }
  return SPOTS[i];
};

// ---------- альбом ----------
const Album: React.FC<{f: number; star: StarS; dots: Array<[number, number] | null>}> = ({f, star, dots}) => {
  const close = lerp(f, [518, 546], [0, 1], Easing.inOut(Easing.cubic)); // 0 — відкритий, 1 — закритий
  const sx = 1 - 2 * close;
  const H = GROUND - TOP;
  const glow = f >= 466 ? 0.5 + 0.5 * Math.sin((f - 466) / 4) : 0;
  const lineK = (a: number, b: number) => lerp(f, [a, b], [0, 1]);
  const seg = (a: [number, number], b: [number, number], k: number) =>
    k > 0 ? <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke="#fbf7ef" strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={0.85} /> : null;
  return (
    <g>
      {/* обкладинка під сторінками */}
      <g filter="url(#paper)">
        <rect x={LEFT_PAGE.x - 16} y={TOP - 14} width={sx > 0 ? LEFT_PAGE.w * 2 + 32 : LEFT_PAGE.w + 32} height={H + 14} rx={10} fill="#b83a4b" />
      </g>
      {/* ліва сторінка: колекція наклейок */}
      <g filter="url(#paper)">
        <rect x={LEFT_PAGE.x} y={TOP} width={LEFT_PAGE.w} height={H - 8} fill="#fbf7ef" />
      </g>
      <rect x={SLOT[0] - 52} y={SLOT[1] - 52} width={104} height={104} rx={12} fill="none" stroke="#c9b79c" strokeWidth={5} strokeDasharray="12 9" />
      <g filter="url(#paper)">
        <path transform="translate(560 1190) scale(1.5)" d="M0,12 C-30,-8 -22,-34 0,-20 C22,-34 30,-8 0,12 Z" fill="#e56b8a" />
        <circle cx={455} cy={1330} r={38} fill="#d1495b" />
        <path d="M455,1292 q8,-22 24,-26" stroke="#6aa84f" strokeWidth={7} fill="none" strokeLinecap="round" />
        <rect x={525} y={1300} width={70} height={70} rx={10} fill="#8fd0f0" transform="rotate(8 560 1335)" />
        <circle cx={500} cy={1440} r={30} fill="#7cd6a5" />
      </g>
      {/* права сторінка: нічне небо; при закритті перевертається обкладинкою догори */}
      <g transform={`translate(${SPINE} 0) scale(${sx} 1) translate(${-SPINE} 0)`}>
        {sx > 0 ? (
          <g>
            <g filter="url(#paper)">
              <rect x={RIGHT_PAGE.x} y={TOP} width={RIGHT_PAGE.w} height={H - 8} fill="#34466e" />
            </g>
            {[
              [660, 1160, 3],
              [840, 1220, 2.5],
              [700, 1300, 2],
              [850, 1450, 3],
              [720, 1470, 2],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#fbf7ef" opacity={0.6} />
            ))}
            {SPOTS.map(([x, y], i) => {
              const filled = i < 3 ? f >= PLACE[i] : f >= 466;
              if (filled) return null;
              const pulse = f >= 256 && f < 470 ? 1 + Math.sin(f / 5) * 0.08 : 1;
              return <circle key={i} cx={x} cy={y} r={(i === 3 ? 44 : 26) * pulse} fill="none" stroke="#fbf7ef" strokeWidth={4} strokeDasharray="8 8" opacity={0.7} />;
            })}
            {seg(SPOTS[0], SPOTS[1], lineK(358, 372))}
            {seg(SPOTS[1], SPOTS[2], lineK(408, 420))}
            {seg(SPOTS[1], SPOTS[3], lineK(470, 484))}
            {seg(SPOTS[2], SPOTS[0], lineK(478, 492))}
            {glow > 0 && SPOTS.slice(0, 3).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34 + glow * 10} fill="#fbf7ef" opacity={0.18} />)}
            {dots.map((d, i) => (d && f >= PLACE[i] ? <Dot key={i} x={d[0]} y={d[1]} c={DOT_COLORS[i]} s={1 + glow * 0.12} /> : null))}
            {f >= 466 && <StarSticker st={star} />}
          </g>
        ) : (
          <g>
            <g filter="url(#paper)">
              <rect x={RIGHT_PAGE.x - 4} y={TOP - 14} width={RIGHT_PAGE.w + 20} height={H + 14} rx={10} fill="#c94b5c" />
            </g>
            <rect x={RIGHT_PAGE.x + 22} y={TOP + 14} width={RIGHT_PAGE.w - 26} height={H - 50} rx={8} fill="none" stroke="#fbf7ef" strokeWidth={4} opacity={0.5} />
            {/* зірка на обкладинці (дзеркально, бо сторінка перевернута) */}
            <g transform={`translate(${2 * (RIGHT_PAGE.x + RIGHT_PAGE.w / 2)} 0) scale(-1 1)`}>
              <StarSticker st={{x: RIGHT_PAGE.x + RIGHT_PAGE.w / 2, y: 1250, rot: 0, s: 1.9, wink: f >= 562 && f < 590}} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
};

const Window: React.FC<{f: number}> = ({f}) => {
  const face: CloudFace = f < 480 ? 'sleepy' : f < 504 ? 'smile' : f < 524 ? 'puff' : f >= 560 ? 'wink' : 'happy';
  return (
    <g>
      <g filter="url(#paper)">
        <rect x={100} y={720} width={300} height={290} rx={8} fill="#fbf7ef" />
        <rect x={120} y={740} width={260} height={250} fill="#a9d3e3" />
      </g>
      <Cloud theme={theme} x={250 + Math.sin(f / 30) * 8} y={880 + Math.sin(f / 20) * 5} face={face} scale={0.5} puff={f >= 504 && f < 524 ? 1 : 0} />
      <rect x={246} y={740} width={8} height={250} fill="#fbf7ef" />
      <rect x={120} y={861} width={260} height={8} fill="#fbf7ef" />
    </g>
  );
};

export const Ep024Sticker: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const star = starState(f, pose);
  const dots = [0, 1, 2].map((i) => dotPos(i, f, pose));
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Window f={f} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <Album f={f} star={star} dots={dots} />
        {/* вітерець від Хмарки закриває альбом */}
        {f >= 510 && f < 540 && (
          <g stroke="#ffffff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={lerp(f, [510, 516], [0, 0.8]) * lerp(f, [530, 540], [1, 0])}>
            {[0, 1].map((i) => {
              const x = 380 + (f - 510) * 14 + i * 60;
              const y = 1060 + i * 70;
              return <path key={i} d={`M${x - 90},${y} Q${x - 40},${y - 22} ${x},${y} T${x + 70},${y - 6}`} />;
            })}
          </g>
        )}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {/* цятки на столі й у руці */}
        {dots.map((d, i) => (d && f < PLACE[i] ? <Dot key={i} x={d[0]} y={d[1]} c={DOT_COLORS[i]} /> : null))}
        {f < 466 && <StarSticker st={star} />}
        <Burst f={f} at={198} x={705} y={GROUND - 230} color={theme.sparkle} n={6} dist={140} />
        <Burst f={f} at={466} x={SPOTS[3][0]} y={SPOTS[3][1]} color={theme.sparkle} n={8} dist={170} />
        <FloatHearts f={f} at={494} x={pose.x} y={GROUND - 420} color={theme.heart} spread={120} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP024.duration} />
      <Sound sfx={sfx} total={EP024.duration} />
    </Frame>
  );
};
