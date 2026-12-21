// ЧЕРНЕТКА · draft-2026-12-19-sticky-postcard · Pip's Postcard Sticks to Everything · 20 с (600 кадрів)
// 0–2 с: Піп піднімає листівку — за нею підстрибує прилипла рукавичка (клейка смуга внизу листівки відкрита).
// 2–8 с: відліплює рукавичку, кладе листівку на дощечку, щоб звільнити руки, — тепер з нею піднімається дощечка.
// 8–14 с: Хмарка здмухує на клей гладеньку захисну смужку, яку Піп зняв раніше; листівка легко прослизає в конверт.
// 14–20 с: Хмарка витягає листівку з конверта й перевертає: на ній намальовані вони вдвох. Рукавичка лишилася на столі.
// Звук: 0–2 с stick.wav («чпок» прилипання), 14–20 с slide.wav (шурхіт конверта) + flip.wav («фліп») — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_CARD = {id: 'Draft1219Card', key: 'draft-2026-12-19-sticky-postcard', duration: 600};
export const COVER_CARD = {frame: 24, title: 'STICKY CARD!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#f1dcc0', '#fbf1de'], hill: '#efdcbc', ground: '#c99b6d', groundDark: '#b08257'});

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Sticky!'},
  {from: 280, to: 350, text: 'Cover the glue!'},
];

const TABLE_Y = 1330;
const CW = 220;
const CH = 150;
const ENV: [number, number] = [840, TABLE_Y];
const EW = 270;
const EH = 170;

const sfx: Sfx[] = [
  [3, 'stick.wav', 1.0], // акцент гачка: «чпок»
  [6, 'boing.wav', 0.35],
  [32, 'rustle.wav', 0.4],
  [90, 'stick.wav', 0.6],
  [104, 'pat.wav', 0.55],
  [146, 'pat.wav', 0.5],
  [172, 'stick.wav', 0.8],
  [204, 'sad.wav', 0.4],
  [244, 'whoosh.wav', 0.35],
  [288, 'puff.wav', 0.55],
  [292, 'rustle.wav', 0.5],
  [330, 'pat.wav', 0.5],
  [346, 'tok.wav', 0.7],
  [384, 'slide.wav', 0.6],
  [426, 'puff.wav', 0.35],
  [434, 'slide.wav', 0.9], // акцент розв'язки: шурхіт конверта
  [478, 'flip.wav', 0.9], // і короткий «фліп»
  [500, 'chime.wav', 0.55],
  [530, 'twinkle.wav', 0.4],
];

// ---------- стани ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 240, {damping: 14}, 34);
  let x = 1320 - enter * 380;
  let y = 1060 + Math.sin(f / 9) * 8;
  if (f >= 400) {
    x = lerp(f, [400, 420], [980, ENV[0]]);
    y = lerp(f, [400, 428], [1060, 1080]) - lerp(f, [432, 470], [0, 220], Easing.inOut(Easing.cubic)) + Math.sin(f / 9) * 6;
  }
  let face: CloudFace = 'smile';
  if (f < 280) face = 'worried';
  else if ((f >= 284 && f < 300) || (f >= 424 && f < 434)) face = 'puff';
  else if (f >= 470) face = 'happy';
  return {x, y, face, puff: face === 'puff' ? 0.5 : 0};
};

const cardState = (f: number) => {
  // центр листівки, обертання, ширина-перевертання k
  if (f < 8) return {x: 440, y: lerp(f, [0, 8], [1105, 1020], Easing.out(Easing.quad)), r: 0, k: 1};
  if (f < 110) return {x: 440 + (f >= 30 && f < 60 ? Math.sin(f / 1.6) * 10 : 0), y: 1020, r: f >= 30 && f < 60 ? Math.sin(f / 2) * 4 : 0, k: 1};
  if (f < 160) return {x: lerp(f, [110, 140], [440, 600]), y: lerp(f, [110, 140], [1020, 1229], Easing.inOut(Easing.cubic)), r: 0, k: 1};
  if (f < 350) return {x: 600, y: lerp(f, [160, 190], [1229, 1060], Easing.out(Easing.quad)), r: 0, k: 1};
  if (f < 380) return {x: lerp(f, [350, 378], [600, ENV[0]]), y: lerp(f, [350, 378], [1060, 1000]), r: 0, k: 1};
  if (f < 432) return {x: ENV[0], y: lerp(f, [380, 410], [1000, 1235], Easing.inOut(Easing.cubic)), r: 0, k: 1};
  const c = cloudState(f);
  const k = Math.cos(Math.PI * lerp(f, [476, 494], [0, 1]));
  return {x: c.x, y: c.y + 70 + CH / 2, r: 0, k};
};

// що висить під листівкою
const hanging = (f: number) => {
  if (f < 90) return 'glove';
  if (f >= 172 && f < 330) return 'board';
  return null;
};
const stripState = (f: number, card: {x: number; y: number}) => {
  if (f < 288) return {x: 760, y: TABLE_Y - 9, r: 0};
  if (f < 330) {
    const t = lerp(f, [288, 330], [0, 1], Easing.inOut(Easing.quad));
    const tx = card.x;
    const ty = card.y + CH / 2 - 11;
    return {x: 760 + (tx - 760) * t, y: TABLE_Y - 9 + (ty - TABLE_Y + 9) * t - Math.sin(Math.PI * t) * 120, r: Math.sin(t * 12) * 25 * (1 - t)};
  }
  return null; // далі — на листівці
};

const Glove: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  // x,y — верхній край (точка кріплення)
  <g transform={`translate(${x} ${y}) rotate(${r})`} filter="url(#paper)">
    <path d="M-50,0 L50,0 L58,90 Q60,150 0,150 Q-60,150 -58,90 Z" fill="#7cbf5a" />
    <path d="M58,70 Q96,58 92,96 Q88,120 58,112 Z" fill="#7cbf5a" />
    <rect x={-54} y={0} width={108} height={24} rx={6} fill="#4f8a3a" />
  </g>
);
const Board: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`} filter="url(#paper)">
    <rect x={-95} y={0} width={190} height={28} rx={6} fill="#b5835a" />
    <line x1={-70} y1={14} x2={60} y2={14} stroke="#8c5f3d" strokeWidth={4} />
  </g>
);
const Strip: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`} filter="url(#paper)">
    <rect x={-CW / 2} y={-11} width={CW} height={22} rx={4} fill="#ffffff" />
    <line x1={-CW / 2 + 10} y1={0} x2={CW / 2 - 10} y2={0} stroke="#bfe0ec" strokeWidth={4} strokeDasharray="10 8" />
  </g>
);
const Card: React.FC<{x: number; y: number; r: number; k: number; covered: boolean; glint: number}> = ({x, y, r, k, covered, glint}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${Math.abs(k) < 0.02 ? 0.02 : k} 1)`} filter="url(#paper)">
    <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={6} fill="#fbf7ef" />
    {k >= 0 ? (
      <g>
        <line x1={0} y1={-CH / 2 + 18} x2={0} y2={CH / 2 - 30} stroke="#d9c7a8" strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={14} y1={-20 + i * 24} x2={CW / 2 - 16} y2={-20 + i * 24} stroke="#d9c7a8" strokeWidth={4} />
        ))}
        <rect x={CW / 2 - 52} y={-CH / 2 + 12} width={38} height={44} fill="#e56b8a" />
        {/* клейка смуга */}
        <rect x={-CW / 2} y={CH / 2 - 22} width={CW} height={22} fill={covered ? '#ffffff' : '#f6c85f'} />
        {covered && <line x1={-CW / 2 + 10} y1={CH / 2 - 11} x2={CW / 2 - 10} y2={CH / 2 - 11} stroke="#bfe0ec" strokeWidth={4} strokeDasharray="10 8" />}
        {!covered && glint > 0 && <rect x={-CW / 2 + 20 + glint * 150} y={CH / 2 - 20} width={18} height={18} fill="#ffffff" opacity={0.7} transform={`skewX(-20)`} />}
      </g>
    ) : (
      // лицьовий бік (у дзеркалі через scale(-1), тому малюємо віддзеркалено)
      <g transform="scale(-1 1)">
        <rect x={-CW / 2 + 8} y={-CH / 2 + 8} width={CW - 16} height={CH - 16} rx={4} fill="#cfe5ea" />
        <circle cx={-40} cy={20} r={34} fill="#f2a65a" />
        <circle cx={-50} cy={10} r={6} fill="#3a2e2a" />
        <circle cx={-30} cy={10} r={6} fill="#3a2e2a" />
        <path d="M-52,30 Q-40,42 -28,30" stroke="#3a2e2a" strokeWidth={4} fill="none" />
        {[[30, 10, 22], [52, 0, 26], [72, 14, 20], [48, 22, 22]].map(([cx, cy, rr], i) => (
          <circle key={i} cx={cx} cy={cy} r={rr} fill="#fbf7ef" />
        ))}
        <path d="M0,-28 C-14,-40 -10,-54 0,-46 C10,-54 14,-40 0,-28 Z" fill="#e56b8a" />
      </g>
    )}
  </g>
);

// ---------- кадр ----------
export const PostcardDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const card = cardState(f);
  const c = cloudState(f);
  const hang = hanging(f);
  const attach: [number, number] = [card.x, card.y + CH / 2];
  const swing = Math.sin(f / 4) * 8 * (f >= 30 && f < 60 ? 2 : 1);
  // рукавичка
  let glove: {x: number; y: number; r: number};
  if (hang === 'glove') {
    const lag = (1180 - attach[1]) * (1 - lerp(f, [2, 12], [0, 1], Easing.out(Easing.back(3))));
    glove = {x: attach[0], y: attach[1] + lag, r: f < 8 ? 0 : swing};
  } else {
    const t = lerp(f, [90, 104], [0, 1], Easing.in(Easing.quad));
    glove = {x: 440 + (320 - 440) * t, y: 1095 + (TABLE_Y - 150 - 1095) * t, r: 30 * (1 - t) * (f < 104 ? 1 : 0)};
  }
  // дощечка
  let board: {x: number; y: number; r: number};
  if (hang === 'board') board = {x: attach[0], y: attach[1] - 2, r: swing * 0.6};
  else if (f >= 330) {
    const t = lerp(f, [330, 346], [0, 1], Easing.in(Easing.quad));
    board = {x: 600, y: 1135 + (TABLE_Y - 28 - 1135) * t, r: 0};
  } else board = {x: 600, y: TABLE_Y - 28, r: 0};
  const strip = stripState(f, card);
  const covered = f >= 330;
  const inEnv = f >= 392 && f < 440;
  // Піп
  const pipX = lerp(f, [340, 372], [230, 470]);
  const base = GROUND;
  const holding = (f < 150) || (f >= 160 && f < 400);
  let armR: [number, number] = ARMS.down.armR;
  if (holding) armR = [card.x - CW / 2 + 10 - pipX, card.y - base];
  let armL: [number, number] = ARMS.down.armL;
  if (f >= 64 && f < 92) armL = [glove.x - 30 - pipX, glove.y + 60 - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -14];
  if (f < 8) mood = 'happy';
  else if (f < 64) mood = 'surprised';
  else if (f < 100) mood = 'determined';
  else if (f < 172) mood = 'proud';
  else if (f < 190) mood = 'surprised';
  else if (f < 280) mood = 'sad';
  else if (f < 340) mood = 'wow';
  else if (f < 430) mood = 'determined';
  else if (f < 494) mood = 'wow';
  else mood = 'joy';
  const sq = squash(f, 104, 0.08);
  const br = wobble(f);
  const pose: PipPose = {x: pipX, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armL, armR, blink: [56, 236, 560].some((b) => f >= b && f < b + 4)};
  const glint = f >= 200 && f < 260 ? ((f - 200) % 30) / 30 : 0;
  const cardNode = <Card x={card.x} y={card.y} r={card.r} k={card.k} covered={covered} glint={glint} />;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={1.18} pivot={[600, 1300]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[]} />
        <g filter="url(#paper)">
          <rect x={250} y={TABLE_Y} width={760} height={24} rx={6} fill="#b5835a" />
          <rect x={280} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
          <rect x={956} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
        </g>
        {/* конверт: задня стінка */}
        <g filter="url(#paper)">
          <rect x={ENV[0] - EW / 2} y={ENV[1] - EH} width={EW} height={EH} rx={6} fill="#e8d3b0" />
          <path d={`M${ENV[0] - EW / 2},${ENV[1] - EH} L${ENV[0]},${ENV[1] - EH - 90} L${ENV[0] + EW / 2},${ENV[1] - EH} Z`} fill="#e8d3b0" />
        </g>
        {inEnv && cardNode}
        {/* конверт: передня кишеня */}
        <g filter="url(#paper)">
          <path d={`M${ENV[0] - EW / 2},${ENV[1] - EH + 10} L${ENV[0]},${ENV[1] - 60} L${ENV[0] + EW / 2},${ENV[1] - EH + 10} L${ENV[0] + EW / 2},${ENV[1]} L${ENV[0] - EW / 2},${ENV[1]} Z`} fill="#fbf7ef" />
        </g>
        <Board x={board.x} y={board.y} r={board.r} />
        <Glove x={glove.x} y={glove.y} r={glove.r} />
        {strip && <Strip x={strip.x} y={strip.y} r={strip.r} />}
        <ellipse cx={pipX} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {!inEnv && f < 432 && cardNode}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.6} puff={c.puff} />
        {f >= 432 && cardNode}
        {f >= 494 && f < 520 && <Star x={card.x + 120} y={card.y - 90} s={lerp(f, [494, 502], [0.3, 1.3]) * lerp(f, [510, 520], [1, 0])} color={theme.sparkle} />}
        <FloatHearts f={f} at={520} x={(pipX + c.x) / 2} y={860} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_CARD.duration} />
      <Sound sfx={sfx} total={DRAFT_CARD.duration} />
    </Frame>
  );
};
