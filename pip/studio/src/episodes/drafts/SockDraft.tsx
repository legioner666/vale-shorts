// ЧЕРНЕТКА pip-034 · The Odd Sock Show · 20 с (600 кадрів)
// На мотузці лише дві непарні шкарпетки: смугаста й у горошок. Піп крутить їх — пари не виходить.
// Хмарка надягає смугасту Піпові на руку, а горошкову бере сама: виходять дві ляльки.
// Ляльки вклоняються одна одній — різні шкарпетки стали парою для вистави.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_SOCK = {id: 'Draft1217Sock', key: 'pip-034', duration: 600};
export const COVER_SOCK = {frame: 460, title: 'SOCK SHOW!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Only odd socks?'},
  {from: 60, to: 240, text: "They don't match…"},
  {from: 240, to: 420, text: 'Sock puppets!'},
  {from: 420, to: 600, text: 'A perfect pair!'},
];
const steps = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 8)}, (_, i) => [a + i * 8, 'step.wav', 0.4] as Sfx);
const sfx: Sfx[] = [
  ...steps(0, 40),
  [46, 'tick.wav', 0.5],
  [70, 'pop.wav', 0.6],
  [84, 'pop.wav', 0.6],
  [110, 'whoosh.wav', 0.5],
  [140, 'rustle.wav', 0.5],
  [170, 'whoosh.wav', 0.4],
  [204, 'sad.wav', 0.45],
  [236, 'whoosh.wav', 0.5],
  [270, 'rustle.wav', 0.6],
  [284, 'pop.wav', 0.7],
  [306, 'rustle.wav', 0.5],
  [320, 'pop.wav', 0.7],
  [346, 'puff.wav', 0.5],
  [372, 'boing.wav', 0.6],
  [404, 'twinkle.wav', 0.6],
  [440, 'pluck.wav', 0.6],
  [470, 'pluck.wav', 0.6],
  [500, 'chime.wav', 0.6],
  [520, 'pat.wav', 0.6],
  [530, 'pat.wav', 0.6],
  [540, 'pat.wav', 0.6],
  [560, 'twinkle.wav', 0.5],
];

// ---------- мотузка ----------
const LINE_Y = 980;
const POLES: [number, number] = [90, 990];
const lineY = (x: number) => LINE_Y + 40 * Math.sin(((x - POLES[0]) / (POLES[1] - POLES[0])) * Math.PI);
const HANG_S: [number, number] = [400, 0]; // смугаста
const HANG_D: [number, number] = [680, 0]; // горошкова

// ---------- шкарпетка: (0,0) — середина манжети, носок униз і вправо ----------
const SOCK = 'M-40,0 L40,0 L40,150 Q40,215 105,215 L130,215 Q170,215 170,250 Q170,290 120,290 L20,290 Q-40,290 -40,220 Z';
const Sock: React.FC<{x: number; y: number; rot: number; s: number; kind: 'stripe' | 'dot'; flip?: boolean; face?: number; yawn?: number; wink?: boolean; cuff?: number}> = ({
  x,
  y,
  rot,
  s,
  kind,
  flip = false,
  face = 0,
  yawn = 0,
  wink = false,
  cuff = 0,
}) => {
  const id = `sock-${kind}`;
  const base = kind === 'stripe' ? '#7fb3d5' : '#e07a7a';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <clipPath id={id}>
        <path d={SOCK} />
      </clipPath>
      <g filter="url(#paper)">
        <path d={SOCK} fill={base} />
      </g>
      <g clipPath={`url(#${id})`}>
        {kind === 'stripe'
          ? [20, 70, 120, 170, 220, 270].map((yy) => <rect key={yy} x={-60} y={yy} width={260} height={24} fill="#ffffff" opacity={0.9} />)
          : [
              [-12, 40],
              [20, 100],
              [-18, 160],
              [40, 240],
              [100, 262],
              [-10, 250],
              [150, 248],
              [15, 20],
            ].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={14} fill="#ffffff" />)}
      </g>
      <rect x={-44} y={-6 - cuff * 40} width={88} height={30 + cuff * 40} rx={8} fill={kind === 'stripe' ? '#5a8fb8' : '#c65a5a'} />
      {face > 0 && (
        <g opacity={face}>
          {/* очі на п'ятці, рот — біля носка */}
          {/* у ролі ляльки носок дивиться вгору: «вгору» на екрані = +x тут */}
          <circle cx={40} cy={180} r={22} fill="#ffffff" stroke="#3a2e2a" strokeWidth={4} />
          {wink ? <path d="M44,222 q14,14 0,32" stroke="#3a2e2a" strokeWidth={7} fill="none" strokeLinecap="round" /> : <circle cx={40} cy={238} r={22} fill="#ffffff" stroke="#3a2e2a" strokeWidth={4} />}
          <circle cx={46} cy={186} r={9} fill="#3a2e2a" />
          {!wink && <circle cx={46} cy={244} r={9} fill="#3a2e2a" />}
          <ellipse cx={-12} cy={210} rx={5 + yawn * 18} ry={22} fill="#3a2e2a" />
        </g>
      )}
    </g>
  );
};
const Peg: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g filter="url(#paper)">
    <rect x={x - 9} y={y - 22} width={18} height={50} rx={4} fill="#e0b583" />
  </g>
);

// ---------- Піп ----------
const pipX = (f: number) => -160 + lerp(f, [0, 40], [0, 700]) - lerp(f, [236, 256], [0, 360]);
const walking = (f: number) => (f >= 0 && f < 40) || (f >= 236 && f < 256);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const air = (walking(f) ? Math.abs(Math.sin(f / 4)) * 14 : 0) + hop(f, 62, 92, 170) + hop(f, 404, 420, 50) + hop(f, 548, 566, 90);
  const sq = squash(f, 62, 0.15) + squash(f, 93, 0.2) + squash(f, 567, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [0, -16];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  if (f < 40) look = [14, -6];
  else if (f < 62) {
    mood = 'surprised';
    look = [f < 52 ? -10 : 10, -16];
  } else if (f < 100) {
    mood = 'determined';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else if (f < 200) {
    mood = 'determined';
    look = [0, -6];
    armL = [-150, -250];
    armR = [150, -250];
  } else if (f < 260) {
    mood = 'sad';
    look = [0, 8];
    armL = [-140, -60];
    armR = [140, -60];
  } else if (f < 280) {
    mood = 'surprised';
    look = [14, -10];
    armL = [-140, -60];
    armR = [140, -60];
  } else if (f < 420) {
    // рука з лялькою витягнута вправо
    mood = f < 330 ? 'wow' : 'happy';
    look = [14, -10];
    armR = PUP_ARM;
  } else if (f < 540) {
    mood = 'joy';
    look = [14, -10];
    armR = PUP_ARM;
  } else {
    mood = 'proud';
    look = [12, -8];
    armL = ARMS.up.armL;
    armR = PUP_ARM;
  }
  return {x, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [56, 226, 436, 590].some((b) => f >= b && f < b + 4)};
};
const PUP_ARM: [number, number] = [190, -190];

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 220, {damping: 14}, 30);
  const x = 1350 - enter * 430;
  const y = 1150 + Math.sin(f / 9) * 10 - lerp(f, [236, 260], [0, 0]);
  let face: CloudFace = 'smile';
  if (f < 260) face = 'worried';
  else if (f < 300) face = 'puff';
  else if (f >= 470 && f < 500) face = 'wink';
  else face = 'happy';
  return {x, y, face};
};

// уклін ляльок: синхронні «кивки»
const bow = (f: number, at: number) => (f < at || f > at + 28 ? 0 : Math.sin(((f - at) / 28) * Math.PI));

export const SockDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const zoom = 1.06 + lerp(f, [0, 600], [0, 0.05]);
  const hL = {x: pose.x + (pose.armL ?? ARMS.down.armL)[0], y: pose.base + (pose.armL ?? ARMS.down.armL)[1]};
  const hR = {x: pose.x + (pose.armR ?? ARMS.down.armR)[0], y: pose.base + (pose.armR ?? ARMS.down.armR)[1]};
  const sway = (f: number) => Math.sin(f / 10) * 4;

  // смугаста
  let sS = {x: HANG_S[0], y: lineY(HANG_S[0]), rot: sway(f), s: 0.75, flip: false, face: 0, cuff: 0};
  // горошкова
  let sD = {x: HANG_D[0], y: lineY(HANG_D[0]), rot: sway(f + 13), s: 0.75, flip: false, face: 0, cuff: 0};
  if (f >= 70) sS = {...sS, x: hL.x, y: hL.y - lerp(f, [92, 104], [10, 110]), rot: 0};
  if (f >= 84) sD = {...sD, x: hR.x, y: hR.y - lerp(f, [92, 104], [10, 110]), rot: 0};
  if (f >= 100 && f < 200) {
    // спроби: перевертає (дзеркалить) і підкочує манжети — візерунки все одно різні
    const flipS = f >= 110 && f < 140;
    const flipD = f >= 170 && f < 200;
    sS = {...sS, flip: flipS, cuff: lerp(f, [140, 156], [0, 1])};
    sD = {...sD, flip: flipD, cuff: lerp(f, [140, 156], [0, 1]), rot: f >= 170 ? lerp(f, [170, 186], [0, 180]) : 0};
  }
  if (f >= 200 && f < 260) {
    sS = {...sS, rot: 10, cuff: 1};
    sD = {...sD, rot: -10, cuff: 1};
  }
  // Хмарка надягає смугасту на руку Піпа (носок — «голова», дивиться вправо)
  const puppetS = (k: number) => ({x: hR.x - 60, y: hR.y - 40, rot: -90, s: 0.8, flip: false, face: k, cuff: 0});
  const puppetD = (k: number) => ({x: c.x - 110, y: c.y + 120, rot: 90, s: 0.8, flip: true, face: k, cuff: 0});
  if (f >= 260) {
    const k = lerp(f, [266, 290], [0, 1], Easing.inOut(Easing.cubic));
    sS = f < 290 ? {...sS, x: sS.x + (hR.x - 60 - sS.x) * k, y: sS.y + (hR.y - 40 - sS.y) * k, rot: -90 * k, s: 0.75 + 0.05 * k} : puppetS(lerp(f, [290, 320], [0, 1]));
    const k2 = lerp(f, [300, 324], [0, 1], Easing.inOut(Easing.cubic));
    sD = f < 324 ? {...sD, x: sD.x + (c.x - 110 - sD.x) * k2, y: sD.y + (c.y + 120 - sD.y) * k2, rot: sD.rot + (90 - sD.rot) * k2, flip: k2 > 0.5, s: 0.75 + 0.05 * k2} : puppetD(lerp(f, [324, 350], [0, 1]));
    if (f >= 290 && f < 320) sS = {...sS, face: lerp(f, [300, 320], [0, 1])};
  }
  const yawn = f >= 350 && f < 400 ? Math.sin(((f - 350) / 50) * Math.PI) : 0;
  const winkD = f >= 372 && f < 392;
  // вистава: ляльки вклоняються одна одній
  const bowS = bow(f, 432) + bow(f, 492);
  const bowD = bow(f, 462) + bow(f, 492);
  const danceY = f >= 420 && f < 540 ? Math.abs(Math.sin(f / 6)) * 18 : 0;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1420]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[160, 330, 860]} />
        {/* стовпчики й мотузка */}
        <g filter="url(#paper)">
          <rect x={POLES[0] - 14} y={LINE_Y - 30} width={28} height={GROUND - LINE_Y + 40} fill={theme.trunk} />
          <rect x={POLES[1] - 14} y={LINE_Y - 30} width={28} height={GROUND - LINE_Y + 40} fill={theme.trunk} />
        </g>
        <path d={`M${POLES[0]},${LINE_Y} Q540,${LINE_Y + 80} ${POLES[1]},${LINE_Y}`} stroke="#f6ead0" strokeWidth={8} fill="none" />
        {f < 70 && <Peg x={HANG_S[0]} y={lineY(HANG_S[0])} />}
        {f < 84 && <Peg x={HANG_D[0]} y={lineY(HANG_D[0])} />}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        <Sock kind="stripe" x={sS.x} y={sS.y - (f >= 420 ? danceY : 0)} rot={sS.rot + bowS * 35} s={sS.s} flip={sS.flip} face={sS.face} yawn={yawn} cuff={sS.cuff} />
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.95} puff={f >= 260 && f < 300 ? 0.4 : 0} />
        <Sock kind="dot" x={sD.x} y={sD.y - (f >= 420 ? danceY : 0)} rot={sD.rot - bowD * 35} s={sD.s} flip={sD.flip} face={sD.face} wink={winkD} cuff={sD.cuff} />
        <Burst f={f} at={404} x={(hR.x + c.x - 110) / 2} y={hR.y - 40} color={theme.sparkle} n={8} dist={220} />
        <FloatHearts f={f} at={500} x={(hR.x + c.x - 110) / 2} y={hR.y - 260} color={theme.heart} spread={140} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_SOCK.duration} />
      <Sound sfx={sfx} total={DRAFT_SOCK.duration} boost={[420, 540]} />
    </Frame>
  );
};
