// ЧЕРНЕТКА · draft-2026-12-20-sinking-paper-fish · Pip's Paper Fish Keeps Sinking · 20 с (600 кадрів)
// 0–2 с: Піп відпускає пласку паперову рибку на воду — її ніс одразу пірнає під хвилю.
// 2–8 с: Хмарка дмухає ззаду — пласка рибка їде вперед ПІД поверхнею й зникає; Піп витягає її.
// 8–14 с: Піп складає її боки догори — рибка стає схожою на човник.
// 14–20 с: тепер вона пливе поверхнею, хвіст стирчить над хвилею; друзі проводжають її поглядом.
// Звук: ~0,4 с plop.wav (приглушений «плюп»), ~14,8 с swish.wav (ясний шурхіт хвилі) — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, Hills, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_FISH = {id: 'Draft1220Fish', key: 'draft-2026-12-20-sinking-paper-fish', duration: 600};
export const COVER_FISH = {frame: 34, title: 'SINKING FISH!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Oh no, it sinks!'},
  {from: 470, to: 560, text: 'It floats!'},
];

const SURF = 1440; // поверхня води
const PIER = 1400; // верх помосту
const PIER_END = 450;
const DROP = 6;
const PULL = 168;
const LAUNCH = 430;
const GLIDE = 444;

const sfx: Sfx[] = [
  [DROP, 'whoosh.wav', 0.25],
  [12, 'plop.wav', 1.0], // акцент гачка: рибка пірнає
  [44, 'sad.wav', 0.3],
  [70, 'whoosh.wav', 0.35],
  [96, 'puff.wav', 0.55],
  [104, 'rain.wav', 0.25],
  [150, 'step.wav', 0.5],
  [186, 'splash.wav', 0.5],
  [206, 'drip.wav', 0.5],
  [228, 'drip.wav', 0.4],
  [254, 'twinkle.wav', 0.4],
  [276, 'fold.wav', 0.7],
  [306, 'fold.wav', 0.7],
  [334, 'pop.wav', 0.45],
  [LAUNCH + 4, 'pat.wav', 0.4],
  [440, 'puff.wav', 0.3],
  [GLIDE, 'swish.wav', 1.0], // акцент розв'язки: рибка ковзає поверхнею
  [520, 'chime.wav', 0.55],
  [552, 'twinkle.wav', 0.4],
];

const wave = (x: number, f: number, amp = 9, ph = 0) => Math.sin(x / 70 + f / 9 + ph) * amp;
const waterPath = (f: number, y0: number, amp: number, ph: number) => {
  const pts = Array.from({length: 25}, (_, i) => {
    const x = -40 + i * 50;
    return `L${x},${y0 + wave(x, f, amp, ph)}`;
  }).join(' ');
  return `M-40,1960 ${pts} L1160,1960 Z`;
};

// рибка: fold 0 — пласка, 1 — боки складені догори (човник)
const Fish: React.FC<{x: number; y: number; rot: number; fold: number; wet?: number}> = ({x, y, rot, fold, wet = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.3)`} filter="url(#paper)">
    {/* хвіст */}
    <path d="M-70,0 L-128,-34 L-116,0 L-128,34 Z" fill="#d9577a" />
    {/* складені боки (човник) */}
    {fold > 0 && (
      <g>
        <path d={`M-86,2 L86,2 L${60},${8 + 30 * fold} L${-60},${8 + 30 * fold} Z`} fill="#c24868" />
        <path d={`M-86,2 L${-100 - 6 * fold},${-34 * fold} L-60,${-6 * fold} Z`} fill="#d9577a" />
        <path d={`M86,2 L${104 + 6 * fold},${-34 * fold} L60,${-6 * fold} Z`} fill="#d9577a" />
      </g>
    )}
    {/* тіло */}
    <ellipse cx={0} cy={0} rx={88} ry={26 - 6 * fold} fill="#f08aa6" />
    <path d="M-20,-22 L0,-44 L18,-22 Z" fill="#d9577a" />
    <path d="M-34,-8 Q-28,0 -34,8 M-50,-8 Q-44,0 -50,8" stroke="#c24868" strokeWidth={5} fill="none" />
    <circle cx={52} cy={-6} r={9} fill="#fbf7ef" />
    <circle cx={55} cy={-6} r={5} fill="#3b2f2f" />
    {wet > 0 && <ellipse cx={0} cy={0} rx={88} ry={26} fill="#4d97c4" opacity={0.25 * wet} />}
  </g>
);

const pipX = (f: number) => (f < 150 ? 300 : f < 166 ? lerp(f, [150, 166], [300, 380]) : f < 240 ? 380 : f < 256 ? lerp(f, [240, 256], [380, 330]) : f < 412 ? 330 : lerp(f, [412, 428], [330, 380]));

type FState = {x: number; y: number; rot: number; fold: number; hand: boolean};
const fish = (f: number, px: number, base: number): FState => {
  const hand = {x: px + 130, y: base - R - 30};
  const fold = lerp(f, [272, 320], [0, 1], Easing.inOut(Easing.cubic));
  if (f < DROP) return {...hand, rot: 0, fold: 0, hand: true};
  if (f < 14) return {x: lerp(f, [DROP, 14], [hand.x, 500]), y: lerp(f, [DROP, 14], [hand.y, SURF - 6], Easing.in(Easing.quad)), rot: lerp(f, [DROP, 14], [0, 12]), fold: 0, hand: false};
  if (f < 96) return {x: 500 + lerp(f, [14, 40], [0, 16]), y: lerp(f, [14, 40], [SURF - 6, SURF + 22], Easing.out(Easing.quad)) + Math.sin(f / 8) * 3, rot: lerp(f, [14, 34], [12, 30], Easing.out(Easing.back(2))), fold: 0, hand: false};
  if (f < 150) return {x: lerp(f, [96, 150], [516, 640], Easing.out(Easing.quad)), y: lerp(f, [96, 150], [SURF + 22, SURF + 84]), rot: lerp(f, [96, 150], [30, 12]), fold: 0, hand: false};
  if (f < PULL) return {x: 640, y: SURF + 84 + Math.sin(f / 8) * 3, rot: 12, fold: 0, hand: false};
  if (f < 196) {
    const k = lerp(f, [PULL, 196], [0, 1], Easing.inOut(Easing.cubic));
    return {x: 640 + (px + 130 - 640) * k, y: SURF + 84 + (base - R - 30 - SURF - 84) * k - Math.sin(k * Math.PI) * 80, rot: 12 * (1 - k), fold: 0, hand: true};
  }
  if (f < LAUNCH) return {...hand, y: hand.y - (f >= 330 && f < 400 ? 40 : 0), rot: 0, fold, hand: true};
  if (f < GLIDE) {
    const k = lerp(f, [LAUNCH - 4, LAUNCH + 6], [0, 1]);
    return {x: hand.x + (500 - hand.x) * k, y: hand.y + (SURF - 22 - hand.y) * k, rot: 0, fold: 1, hand: false};
  }
  const x = lerp(f, [GLIDE, 590], [500, 820], Easing.inOut(Easing.sin));
  return {x, y: SURF - 22 + wave(x, f, 9) * 0.8, rot: Math.cos(x / 70 + f / 9) * 5, fold: 1, hand: false};
};

const cloudState = (f: number) => {
  const enter = springAt(f, 64, {damping: 14}, 30);
  const x = -260 + enter * 560;
  const y = 1080 + Math.sin(f / 9) * 6;
  let face: CloudFace = 'smile';
  if ((f >= 92 && f < 140) || (f >= 436 && f < 470)) face = 'puff';
  else if (f >= 140 && f < 250) face = 'worried';
  else if (f >= GLIDE) face = 'happy';
  return {x, y, face};
};

export const FishDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const px = pipX(f);
  const walk = (f >= 150 && f < 166) || (f >= 240 && f < 256) || (f >= 412 && f < 428);
  const base = PIER - (walk ? Math.abs(Math.sin(f / 2.2)) * 16 : 0);
  const fs = fish(f, px, base);
  const c = cloudState(f);
  const lean = f >= 156 && f < 196 ? lerp(f, [156, 168], [0, 16]) * lerp(f, [184, 196], [1, 0]) : 0;
  let armR: [number, number] = ARMS.down.armR;
  let armL: [number, number] = ARMS.down.armL;
  if (fs.hand) {
    armR = [fs.x - 40 - px, fs.y + 6 - base];
    if (f >= 250 && f < LAUNCH) armL = [fs.x - 110 - px, fs.y + 6 - base];
  } else if (f < 30) armR = [140, -R - 20];
  else if (f >= 150 && f < PULL) armR = [lerp(f, [150, PULL], [R + 22, 220]), lerp(f, [150, PULL], [-40, 40])];
  else if (f >= GLIDE + 20) armR = ARMS.waveR(f).armR;
  const sq = squash(f, 14, 0.06) + squash(f, LAUNCH, 0.06);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [16, 6];
  if (f < DROP) mood = 'happy';
  else if (f < 90) mood = 'surprised';
  else if (f < 150) {
    mood = 'scared';
    look = [18, 10];
  } else if (f < 196) mood = 'determined';
  else if (f < 250) {
    mood = 'sad';
    look = [14, -2];
  } else if (f < 330) {
    mood = 'determined';
    look = [16, -6];
  } else if (f < LAUNCH) {
    mood = 'proud';
    look = [16, -8];
  } else if (f < 470) {
    mood = 'wow';
    look = [18, 6];
  } else {
    mood = 'joy';
    look = [18, 4];
  }
  const pose: PipPose = {x: px, base, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armR, armL, blink: [60, 236, 570].some((b) => f >= b && f < b + 4)};
  const wet = f >= 196 && f < 260 ? lerp(f, [196, 260], [1, 0]) : 0;
  const drop = (at: number) => (f >= at && f < at + 14 ? <ellipse cx={fs.x - 10} cy={fs.y + 30 + (f - at) * 9} rx={7} ry={10} fill="#6fb3d9" /> : null);
  const ring = (at: number, x: number) => {
    if (f < at || f > at + 40) return null;
    const k = (f - at) / 40;
    return <ellipse cx={x} cy={SURF + 6} rx={40 + k * 150} ry={8 + k * 18} fill="none" stroke="#fbf7ef" strokeWidth={6} opacity={1 - k} />;
  };
  const blow = (at: number, to: number) =>
    f >= at && f < to ? (
      <g stroke="#fbf7ef" strokeWidth={8} strokeLinecap="round" opacity={0.85}>
        {[0, 1, 2].map((i) => {
          const sx = c.x + 110 + ((f - at) * 6 + i * 40) % 160;
          return <line key={i} x1={sx} y1={c.y + 30 + i * 30} x2={sx + 60} y2={c.y + 50 + i * 36} />;
        })}
      </g>
    ) : null;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={1.5} pivot={[540, 1150]}>
        <g transform="translate(60 -183)">
          <Hills theme={theme} />
          {/* вода: задній шар */}
          <path d={waterPath(f, SURF, 9, 0)} fill="#6fb3d9" filter="url(#paper)" />
          {/* поміст */}
          <g filter="url(#paper)">
            <rect x={-40} y={PIER} width={PIER_END + 40} height={34} rx={6} fill="#b5835a" />
            {[60, 220, 380].map((x) => (
              <rect key={x} x={x} y={PIER + 30} width={26} height={220} fill="#8c5f3d" />
            ))}
          </g>
          {ring(14, 520)}
          {ring(LAUNCH + 6, 500)}
          <Fish x={fs.x} y={fs.y} rot={fs.rot} fold={fs.fold} wet={wet} />
          {drop(200)}
          {drop(222)}
          {/* вода: передній напівпрозорий шар — те, що під поверхнею, тьмяніє */}
          <path d={waterPath(f, SURF + 2, 8, 1.3)} fill="#4d97c4" opacity={0.72} filter="url(#paper)" />
          <ellipse cx={px} cy={PIER + 4} rx={90} ry={12} fill="#000" opacity={0.12} />
          <Pip theme={theme} pose={pose} />
          {f >= 254 && f < 280 && <Star x={px + 10} y={base - 2 * R - 70} s={1.4 * lerp(f, [254, 262], [0.3, 1])} color={theme.sparkle} />}
          {f >= 60 && <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.62} puff={c.face === 'puff' ? 0.5 : 0} />}
          {blow(96, 140)}
          {blow(440, 470)}
          <FloatHearts f={f} at={500} x={560} y={1150} color={theme.heart} spread={160} />
        </g>
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_FISH.duration} />
      <Sound sfx={sfx} total={DRAFT_FISH.duration} />
    </Frame>
  );
};
