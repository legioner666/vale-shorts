// ЧЕРНЕТКА · draft-2026-12-19-hat-wont-fit · Pip's Hat Won't Fit Through the Door · 20 с (600 кадрів)
// 0–2 с: Піп уже в дверцятах, але широкі криси клинять об одвірки з обох боків і пружинять.
// 2–8 с: штовхає прямо — капелюх відскакує, злітає і падає назад на голову.
// 8–14 с: Хмарка зсередини не може протиснути широкий конверт, повертає його ребром — і він пролітає.
//         Піп повторює рух капелюхом.
// 14–20 с: проходить із капелюхом ребром, усередині розправляє і надягає; Хмарка ховається під криси.
// Звук: 0–2 с fold.wav («брррп» згину), 14–20 с unfold.wav (м'який «поп» розправлення) — обидва процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, Ground, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_HAT = {id: 'Draft1219Hat', key: 'draft-2026-12-19-hat-wont-fit', duration: 600};
export const COVER_HAT = {frame: 40, title: 'TOO WIDE!', sub: 'Pip & Cloud'};

const theme = paper({hill: '#b7cf8f'});
const roomTheme = paper({ground: '#c99b6d', groundDark: '#b08257'});

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Too wide!'},
  {from: 300, to: 400, text: 'Sideways!'},
];

const CUT = 470; // перехід у кімнату
const DOOR = {l: 390, r: 690, top: 980, bottom: 1518};

const sfx: Sfx[] = [
  [4, 'fold.wav', 0.95], // акцент гачка: згин крис
  [30, 'rustle.wav', 0.35],
  [96, 'fold.wav', 0.55],
  [124, 'rustle.wav', 0.45],
  [150, 'boing.wav', 0.6],
  [192, 'pat.wav', 0.7],
  [206, 'sad.wav', 0.4],
  [244, 'whoosh.wav', 0.35],
  [296, 'tok.wav', 0.8],
  [312, 'rustle.wav', 0.5],
  [330, 'puff.wav', 0.5],
  [334, 'whoosh.wav', 0.45],
  [376, 'pop.wav', 0.6],
  [392, 'twinkle.wav', 0.5],
  [412, 'rustle.wav', 0.5],
  [432, 'step.wav', 0.6],
  [448, 'step.wav', 0.6],
  [464, 'step.wav', 0.6],
  [498, 'unfold.wav', 1.0], // акцент розв'язки: криси розправляються
  [512, 'pat.wav', 0.45],
  [540, 'whoosh.wav', 0.35],
  [552, 'chime.wav', 0.55],
];

// глибина: 0 — надворі, 1 — у дверцятах, 2 — у кімнаті
const depth = (d: number) => {
  if (d <= 1) return {base: 1660 + (1522 - 1660) * d, s: 1 + (0.86 - 1) * d};
  const k = Math.min(1, d - 1);
  return {base: 1522 + (1470 - 1522) * k, s: 0.86 + (0.74 - 0.86) * k};
};

// ---------- капелюх ----------
const BRIM = 240;
const PIVOT = 175;
const Hat: React.FC<{x: number; y: number; s: number; sx?: number; rot?: number; bend?: number}> = ({x, y, s, sx = 1, rot = 0, bend = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sx} ${s})`} filter="url(#paper)">
    <path d="M-95,0 L-78,-132 Q0,-146 78,-132 L95,0 Z" fill="#e8b84a" />
    <rect x={-92} y={-44} width={184} height={30} fill="#d1495b" />
    <rect x={-PIVOT} y={-12} width={PIVOT * 2} height={26} rx={12} fill="#d9a33a" />
    <g transform={`rotate(${bend} ${-PIVOT} 0)`}>
      <rect x={-BRIM} y={-12} width={BRIM - PIVOT + 14} height={26} rx={12} fill="#d9a33a" />
    </g>
    <g transform={`rotate(${-bend} ${PIVOT} 0)`}>
      <rect x={PIVOT - 14} y={-12} width={BRIM - PIVOT + 14} height={26} rx={12} fill="#d9a33a" />
    </g>
  </g>
);

const Envelope: React.FC<{x: number; y: number; s: number; sx?: number}> = ({x, y, s, sx = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`} filter="url(#paper)">
    <rect x={-260} y={-150} width={520} height={300} rx={10} fill="#fbf7ef" />
    <path d="M-260,-150 L0,20 L260,-150" fill="none" stroke="#d9c7a8" strokeWidth={12} />
    <path d="M0,10 C-30,-10 -22,-36 0,-22 C22,-36 30,-10 0,10 Z" transform="translate(0 30) scale(1.4)" fill="#e56b8a" />
  </g>
);

// ---------- стан кадру ----------
const bendAt = (f: number) => {
  if (f < 8) return lerp(f, [0, 8], [0, 30]);
  if (f < 60) return 30 + 7 * Math.sin((f - 8) / 3) * Math.exp(-(f - 8) / 22);
  if (f < 150) return 30 + lerp(f, [60, 140], [0, 28]) + Math.sin(f / 1.5) * 3;
  if (f < 166) return lerp(f, [150, 158], [58, -12]) + lerp(f, [158, 166], [0, 12]);
  return 0;
};

const pipState = (f: number) => {
  // до перерізу — фасад; d і x
  let d = 1;
  let x = 540;
  if (f < 8) d = lerp(f, [0, 8], [0.82, 1]);
  else if (f < 150) d = 1 + lerp(f, [60, 140], [0, 0.07]);
  else if (f < 425) {
    d = lerp(f, [150, 176], [1.07, 0], Easing.out(Easing.quad));
    x = lerp(f, [150, 190], [540, 300], Easing.out(Easing.quad));
  } else {
    x = lerp(f, [425, 440], [300, 540]);
    d = lerp(f, [435, 470], [0, 2]);
  }
  return {d, x};
};

const pipMood = (f: number): {mood: PipPose['mood']; look: [number, number]} => {
  if (f < 30) return {mood: 'surprised', look: [0, -14]};
  if (f < 150) return {mood: 'determined', look: [0, -4]};
  if (f < 196) return {mood: 'surprised', look: [0, -16]};
  if (f < 244) return {mood: 'sad', look: [12, 6]};
  if (f < 330) return {mood: 'surprised', look: [16, -6]};
  if (f < 380) return {mood: 'wow', look: [8, 8]};
  if (f < 400) return {mood: 'happy', look: [0, -16]};
  return {mood: 'determined', look: [10, -6]};
};

const cloudInside = (f: number) => {
  const x = lerp(f, [240, 282], [980, 560], Easing.out(Easing.cubic));
  const y = 1170 + Math.sin(f / 9) * 8;
  let face: CloudFace = 'smile';
  if (f >= 296 && f < 312) face = 'worried';
  else if (f >= 312 && f < 326) face = 'wink';
  else if (f >= 326 && f < 342) face = 'puff';
  else if (f >= 342) face = 'happy';
  return {x, y, face};
};

const envState = (f: number, pip: {x: number; base: number; s: number}) => {
  // inside: true — за стіною
  if (f < 240) return null;
  const sx = lerp(f, [310, 326], [1, 0.08]) + lerp(f, [356, 376], [0, 0.92]);
  if (f < 338) {
    const c = cloudInside(f);
    const jig = f >= 296 && f < 312 ? Math.sin((f - 296) * 1.6) * 7 : 0;
    const sc = lerp(f, [282, 296], [0.6, 0.66]);
    return {x: c.x + jig, y: c.y + 120 + lerp(f, [282, 296], [0, 10]), s: sc, sx, inside: true};
  }
  const hold = {x: pip.x, y: pip.base - 80, s: 0.5};
  if (f < 400) {
    const k = lerp(f, [338, 360], [0, 1], Easing.out(Easing.quad));
    const sx0 = 540;
    const sy0 = 1300;
    return {x: sx0 + (hold.x - sx0) * k, y: sy0 + (hold.y - sy0) * k - hop(f, 338, 360, 60), s: 0.66 + (hold.s - 0.66) * k, sx, inside: false};
  }
  // у лівій руці збоку
  const k = lerp(f, [400, 414], [0, 1]);
  return {x: hold.x - 120 * pip.s * k, y: hold.y + 40 * k, s: hold.s - 0.1 * k, sx: 1, inside: false};
};

// ---------- кадр ----------
export const HatDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  return (
    <Frame bg={f < CUT ? theme.sky[1] : '#f3dcb0'}>
      {f < CUT ? <Facade f={f} /> : <Room f={f} />}
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_HAT.duration} />
      <Sound sfx={sfx} total={DRAFT_HAT.duration} />
    </Frame>
  );
};

const Facade: React.FC<{f: number}> = ({f}) => {
  const {d, x} = pipState(f);
  const {base, s} = depth(d);
  const {mood, look} = pipMood(f);
  const sq = squash(f, 192, 0.16) + squash(f, 150, 0.12);
  const br = wobble(f);
  const push = f >= 60 && f < 150 ? Math.sin(f / 1.5) * 3 : 0;
  // руки
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  if (f < 150) {
    armL = [-R - 10, -R * 1.2];
    armR = [R + 10, -R * 1.2];
  } else if (f >= 356 && f < 400) {
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f >= 400) {
    armL = [-R - 60, -40];
    armR = f < 404 ? ARMS.down.armR : [40, -2 * R - 70];
  }
  const pose: PipPose = {x: x + push, base, scale: s, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [44, 230, 366].some((b) => f >= b && f < b + 4)};
  const headTop = base - 2 * R * s * (1 - sq + br);
  const flying = f >= 150 && f < 192;
  const hatLift = (flying ? -hop(f, 150, 192, 300) : 0) + (f >= 400 ? -lerp(f, [400, 412], [0, 70]) * s : 0);
  const hatRot = flying ? lerp(f, [150, 192], [0, 360], Easing.linear) : 0;
  const hatSX = lerp(f, [412, 424], [1, 0.12]);
  const behind = d > 1.5;
  const env = envState(f, {x, base, s});
  const c = cloudInside(f);
  const zoom = 1.12 + lerp(f, [380, 470], [0, 0.18]);
  const hat = <Hat x={x + push} y={headTop + 18 * s + hatLift} s={s} sx={hatSX} rot={hatRot} bend={bendAt(f)} />;
  const pip = (
    <>
      <ellipse cx={x} cy={base + 6} rx={95 * s} ry={16 * s} fill="#000" opacity={0.12} />
      <Pip theme={theme} pose={pose} />
      {hat}
    </>
  );
  const doorPath = `M${DOOR.l},${DOOR.bottom} L${DOOR.l},${DOOR.top + 150} A150,150 0 0 1 ${DOOR.r},${DOOR.top + 150} L${DOOR.r},${DOOR.bottom} Z`;
  return (
    <>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1380]}>
        <Ground theme={theme} flowers={false} tufts={[90, 1000]} />
        {/* кімната за дверима */}
        <path d={doorPath} fill="#f7e1b0" />
        <rect x={DOOR.l} y={1440} width={DOOR.r - DOOR.l} height={80} fill="#c99b6d" />
        <rect x={560} y={1040} width={90} height={110} rx={6} fill="#6aa7c9" opacity={0.7} />
        {f >= 240 && <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.6} puff={f >= 326 && f < 342 ? 0.5 : 0} />}
        {env && env.inside && <Envelope x={env.x} y={env.y} s={env.s} sx={env.sx} />}
        {behind && pip}
        {/* фасад із отвором */}
        <g filter="url(#paper)">
          <path d={`M140,760 L940,760 L940,1518 L140,1518 Z ${doorPath}`} fillRule="evenodd" fill="#e9c79a" />
          <path d="M100,790 L540,470 L980,790 Z" fill="#c8644a" />
          <path d={`M${DOOR.l - 18},${DOOR.bottom} L${DOOR.l - 18},${DOOR.top + 150} A168,168 0 0 1 ${DOOR.r + 18},${DOOR.top + 150} L${DOOR.r + 18},${DOOR.bottom} L${DOOR.r},${DOOR.bottom} L${DOOR.r},${DOOR.top + 150} A150,150 0 0 0 ${DOOR.l},${DOOR.top + 150} L${DOOR.l},${DOOR.bottom} Z`} fill="#8c5f3d" />
          {[200, 760].map((wx) => (
            <g key={wx}>
              <rect x={wx} y={1060} width={130} height={150} rx={8} fill="#bfe0ec" />
              <rect x={wx} y={1060} width={130} height={150} rx={8} fill="none" stroke="#fbf7ef" strokeWidth={14} />
              <line x1={wx + 65} y1={1060} x2={wx + 65} y2={1210} stroke="#fbf7ef" strokeWidth={10} />
            </g>
          ))}
        </g>
        {!behind && pip}
        {env && !env.inside && <Envelope x={env.x} y={env.y} s={env.s} sx={env.sx} />}
        {f >= 384 && f < 410 && <Star x={x + 150 * s} y={headTop - 130} s={lerp(f, [384, 392], [0.3, 1.4]) * lerp(f, [400, 410], [1, 0])} color={theme.sparkle} />}
      </Stage>
    </>
  );
};

const Room: React.FC<{f: number}> = ({f}) => {
  const k = lerp(f, [CUT, CUT + 20], [0, 1], Easing.out(Easing.quad));
  const s = 0.8 + 0.2 * k;
  const base = 1470 + (1530 - 1470) * k;
  const x = 540 + (470 - 540) * k;
  const sq = squash(f, 512, 0.1);
  const br = wobble(f);
  const hatSX = lerp(f, [488, 500], [0.12, 1], Easing.out(Easing.back(2)));
  const hatLift = -lerp(f, [500, 512], [70, 0]) * s;
  const mood: PipPose['mood'] = f < 500 ? 'determined' : f < 530 ? 'happy' : 'joy';
  const pose: PipPose = {
    x,
    base,
    scale: s,
    sy: 1 - sq + br,
    sx: 1 + sq * 0.8 - br * 0.5,
    mood,
    look: f < 530 ? [0, -12] : [14, 4],
    armL: [-R - 60, -40],
    armR: f < 514 ? [40, -2 * R - 70] : ARMS.down.armR,
    blink: [560, 586].some((b) => f >= b && f < b + 4),
  };
  const headTop = base - 2 * R * s * (1 - sq + br);
  const enter = springAt(f, 520, {damping: 14}, 30);
  const cx = 1250 - enter * 595;
  const cy = 1410 + Math.sin(f / 9) * 6;
  const cs = 0.48;
  return (
    <>
      <Stage theme={roomTheme} f={f} zoom={1.2} pivot={[540, 1380]} skyOverride={<rect x={0} y={0} width={1080} height={1920} fill="#f3dcb0" />}>
        {/* задня стіна з тими самими вузькими дверима — капелюх ширший за них */}
        <g filter="url(#paper)">
          <path d="M450,1518 L450,1150 A90,90 0 0 1 630,1150 L630,1518 Z" fill="#9fc9d8" />
          <rect x={450} y={1420} width={180} height={100} fill="#8fb26b" />
          <path d="M432,1518 L432,1150 A108,108 0 0 1 648,1150 L648,1518 L630,1518 L630,1150 A90,90 0 0 0 450,1150 L450,1518 Z" fill="#8c5f3d" />
          <rect x={790} y={980} width={150} height={120} rx={6} fill="#fbf7ef" />
          <circle cx={865} cy={1040} r={34} fill="#f6c85f" />
        </g>
        <Ground theme={roomTheme} flowers={false} tufts={[]} />
        <ellipse cx={x} cy={base + 6} rx={95 * s} ry={16 * s} fill="#000" opacity={0.12} />
        {f >= 520 && <Cloud theme={theme} x={cx} y={cy} face="happy" scale={cs} />}
        <Pip theme={theme} pose={pose} />
        <Envelope x={x - 150 * s} y={base - 40} s={0.4} />
        <Hat x={x} y={headTop + 18 * s + hatLift} s={s} sx={hatSX} />
        <FloatHearts f={f} at={556} x={(x + cx) / 2} y={1150} color={theme.heart} spread={110} />
      </Stage>
    </>
  );
};
