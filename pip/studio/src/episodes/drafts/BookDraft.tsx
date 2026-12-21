// ЧЕРНЕТКА · draft-2026-12-19-upside-down-book-page · Cloud's Book Has a Page Upside Down · 20 с (600 кадрів)
// 0–2 с: Хмарка дмухає — сторінка перегортається, а кораблик на ній пливе догори дном. Сонце поруч рівне.
// 2–8 с: Хмарка повертає всю книжку — кораблик рівний, але сонце й закладка тепер догори дном. Повертає назад.
// 8–14 с: Піп знімає паперову скобу з корінця; Хмарка видмухує одну сторінку, вона розвертається і лягає рівно.
// 14–20 с: Хмарка перегортає три сцени — кораблик у центрі, праворуч, біля острова: мініанімація.
// Звук: 0–2 с flip.wav ×2 (різкий подвійний перегорт), 14–20 с flip.wav ×3 у ритм — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, hop, lerp, paper, Pip, PipPose, Sfx, Sound, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_BOOK = {id: 'Draft1219Book', key: 'draft-2026-12-19-upside-down-book-page', duration: 600};
export const COVER_BOOK = {frame: 44, title: 'UPSIDE DOWN!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#f1dcc0', '#fbf1de'], hill: '#efdcbc', ground: '#c99b6d', groundDark: '#b08257'});

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Upside down?'},
  {from: 430, to: 600, text: 'Sail, little boat!'},
];

const SPINE = 540;
const TOP = 700;
const PW = 300;
const PH = 380;
const CENTER: [number, number] = [SPINE, TOP + PH / 2];
const FLIPS = [4, 430, 480, 530];
const FLIP_LEN = 16;

const sfx: Sfx[] = [
  [0, 'puff.wav', 0.4],
  [4, 'flip.wav', 1.0], // акцент гачка: подвійний перегорт
  [10, 'flip.wav', 0.8],
  [30, 'pop.wav', 0.5],
  [62, 'pat.wav', 0.5],
  [70, 'whoosh.wav', 0.45],
  [112, 'pat.wav', 0.5],
  [130, 'sad.wav', 0.4],
  [172, 'whoosh.wav', 0.4],
  [210, 'pat.wav', 0.5],
  [262, 'pluck.wav', 0.5],
  [300, 'puff.wav', 0.5],
  [306, 'whoosh.wav', 0.45],
  [356, 'pat.wav', 0.5],
  [386, 'tick.wav', 0.3],
  [394, 'twinkle.wav', 0.5],
  [430, 'flip.wav', 0.8], // акцент розв'язки: три шелести в ритм
  [480, 'flip.wav', 0.8],
  [530, 'flip.wav', 0.8],
  [560, 'chime.wav', 0.5],
];

// ---------- сторінки ----------
type Art = {kind: 'blank' | 'sun' | 'ship' | 'island'; p?: number; upside?: boolean};
const Waves: React.FC = () => (
  <g>
    <rect x={0} y={290} width={PW} height={90} fill="#6aa7c9" />
    <path d={`M0,290 ${Array.from({length: 6}, (_, i) => `Q${i * 50 + 25},270 ${i * 50 + 50},290`).join(' ')} L${PW},300 L0,300 Z`} fill="#6aa7c9" />
  </g>
);
const Ship: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 284)`}>
    <path d="M-50,0 L50,0 L34,28 L-34,28 Z" fill="#c8644a" />
    <rect x={-3} y={-110} width={6} height={110} fill="#8c5f3d" />
    <path d="M4,-104 L4,-12 L56,-12 Z" fill="#fbf7ef" stroke="#d9c7a8" strokeWidth={3} />
    <path d="M-4,-92 L-4,-12 L-44,-12 Z" fill="#f6c85f" />
  </g>
);
const PageArt: React.FC<{art: Art}> = ({art}) => (
  <g>
    <rect x={0} y={0} width={PW} height={PH} fill="#fbf7ef" />
    <g transform={art.upside ? `rotate(180 ${PW / 2} ${PH / 2})` : undefined}>
      {art.kind === 'blank' &&
        [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={50 + (i % 3) * 100} cy={110 + Math.floor(i / 3) * 140} r={10} fill="#efdcbc" />)}
      {art.kind === 'sun' && (
        <g>
          <circle cx={150} cy={130} r={56} fill="#f6c85f" />
          {Array.from({length: 8}, (_, i) => (
            <rect key={i} x={146} y={46} width={8} height={22} fill="#f6c85f" transform={`rotate(${i * 45} 150 130)`} />
          ))}
          <Waves />
        </g>
      )}
      {art.kind === 'ship' && (
        <g>
          <circle cx={250} cy={60} r={22} fill="#f6c85f" />
          <Waves />
          <Ship x={60 + (art.p ?? 0) * 180} />
        </g>
      )}
      {art.kind === 'island' && (
        <g>
          <circle cx={60} cy={70} r={24} fill="#f6c85f" />
          <ellipse cx={210} cy={300} rx={90} ry={40} fill="#e8b84a" />
          <rect x={206} y={190} width={8} height={90} fill="#8c5f3d" />
          <path d="M214,190 L262,206 L214,222 Z" fill="#e56b8a" />
          <Waves />
          <Ship x={90} />
        </g>
      )}
    </g>
  </g>
);

// розворот: що ліворуч і праворуч після n-го перегортання
const LEFTS: Art[] = [{kind: 'blank'}, {kind: 'ship', p: 0, upside: true}, {kind: 'ship', p: 0.5}, {kind: 'ship', p: 1}, {kind: 'island'}];
const flipCount = (f: number) => FLIPS.filter((a) => f >= a + FLIP_LEN).length;
const leftArt = (f: number): Art => {
  const n = flipCount(f);
  if (n === 1 && f >= 330) return {kind: 'ship', p: 0}; // виправлена сторінка
  return LEFTS[n];
};

// окрема сторінка, що вилітає і розвертається
const looseState = (f: number) => {
  if (f < 300 || f >= 356) return null;
  const up = lerp(f, [300, 312], [0, 1], Easing.out(Easing.quad)) * lerp(f, [340, 356], [1, 0], Easing.in(Easing.quad));
  return {dy: -150 * up, sc: 1 + 0.08 * up, rot: lerp(f, [306, 340], [0, 180])};
};

const bookRot = (f: number) => lerp(f, [70, 110], [0, 180], Easing.inOut(Easing.back(1.2))) - lerp(f, [172, 210], [0, 180], Easing.inOut(Easing.back(1.2)));

// ---------- персонажі ----------
const pipState = (f: number) => {
  const x = lerp(f, [236, 262], [235, 340]) - lerp(f, [396, 420], [0, 105]);
  const reach = (f >= 256 && f < 392) || false;
  let armR: [number, number] = ARMS.down.armR;
  let clip: [number, number] | null = null;
  if (reach) {
    const onSpine: [number, number] = [SPINE, TOP + PH - 8];
    const held: [number, number] = [x + 190, 1250];
    const k = lerp(f, [262, 286], [0, 1]) * lerp(f, [364, 386], [1, 0]);
    clip = [onSpine[0] + (held[0] - onSpine[0]) * k, onSpine[1] + (held[1] - onSpine[1]) * k];
    armR = [clip[0] - 40 - x, clip[1] + 20 - GROUND];
  }
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [14, -16];
  if (f < 20) mood = 'happy';
  else if (f < 70) mood = 'surprised';
  else if (f < 118) mood = 'wow';
  else if (f < 172) {
    mood = 'sad';
    look = [16, -8];
  } else if (f < 236) mood = 'surprised';
  else if (f < 300) mood = 'determined';
  else if (f < 356) mood = 'wow';
  else if (f < 430) mood = 'proud';
  else mood = 'joy';
  return {x, armR, clip, mood, look};
};

const cloudState = (f: number) => {
  let x = 900;
  let y = 600 + Math.sin(f / 9) * 8;
  // підштовхує кут книжки
  const nudge = lerp(f, [54, 66], [0, 1]) * lerp(f, [74, 90], [1, 0]) + lerp(f, [160, 170], [0, 1]) * lerp(f, [178, 194], [1, 0]);
  x -= nudge * 60;
  y += nudge * 80;
  let face: CloudFace = 'smile';
  const puffing = [0, 300, 426, 476, 526].some((a) => f >= a && f < a + 12);
  if (puffing) face = 'puff';
  else if (f >= 20 && f < 70) face = 'worried';
  else if (f >= 118 && f < 172) face = 'worried';
  else if (f >= 356) face = 'happy';
  return {x, y, face, puff: puffing ? 0.5 : 0};
};

// ---------- кадр ----------
export const BookDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const p = pipState(f);
  const c = cloudState(f);
  const sq = squash(f, 262, 0.08);
  const br = wobble(f);
  const air = hop(f, 560, 580, 60);
  const pose: PipPose = {x: p.x, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood: p.mood, look: p.look, armR: p.armR, blink: [50, 226, 590].some((b) => f >= b && f < b + 4)};
  // поточне перегортання
  const active = FLIPS.find((a) => f >= a && f < a + FLIP_LEN);
  const n = flipCount(f);
  const left = leftArt(f);
  const right: Art = {kind: 'sun'};
  const loose = looseState(f);
  const rot = bookRot(f);
  let leaf: React.ReactNode = null;
  if (active !== undefined) {
    const t = (f - active) / FLIP_LEN;
    const k = Math.cos(Math.PI * t);
    const back = LEFTS[n + 1];
    leaf = (
      <g transform={`translate(${SPINE} ${TOP - 14 * Math.sin(Math.PI * t)}) scale(${k} 1)`}>
        {k >= 0 ? (
          <PageArt art={right} />
        ) : (
          <g transform={`translate(${PW} 0) scale(-1 1)`}>
            <PageArt art={back} />
          </g>
        )}
        <rect x={0} y={0} width={PW} height={PH} fill="#3a2e2a" opacity={0.12 * Math.sin(Math.PI * t)} />
      </g>
    );
  }
  const clipShape = (x: number, y: number) => (
    <path transform={`translate(${x} ${y})`} d="M-70,20 L-70,-14 Q-70,-22 -62,-22 L62,-22 Q70,-22 70,-14 L70,20 L52,20 L52,-4 L-52,-4 L-52,20 Z" fill="#7a5fa8" filter="url(#paper)" />
  );
  const fixedGlow = f >= 356 && f < 400 ? lerp(f, [356, 366], [0.3, 1.3]) * lerp(f, [384, 400], [1, 0]) : 0;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={1.12} pivot={[540, 1150]}>
        <Ground theme={theme} flowers={false} tufts={[]} />
        {/* мольберт */}
        <g filter="url(#paper)">
          <path d={`M${SPINE - 200},${GROUND} L${SPINE - 60},${TOP + PH + 40} L${SPINE - 30},${TOP + PH + 40} L${SPINE - 160},${GROUND} Z`} fill="#8c5f3d" />
          <path d={`M${SPINE + 200},${GROUND} L${SPINE + 60},${TOP + PH + 40} L${SPINE + 30},${TOP + PH + 40} L${SPINE + 160},${GROUND} Z`} fill="#8c5f3d" />
          <rect x={SPINE - 340} y={TOP + PH + 24} width={680} height={22} rx={6} fill="#b5835a" />
        </g>
        {/* книжка */}
        <g transform={`rotate(${rot} ${CENTER[0]} ${CENTER[1]})`}>
          <g filter="url(#paper)">
            <rect x={SPINE - PW - 22} y={TOP - 18} width={PW * 2 + 44} height={PH + 36} rx={10} fill="#d1495b" />
            <rect x={SPINE - PW - 8} y={TOP - 6} width={PW * 2 + 16} height={PH + 12} fill="#efdcbc" />
            {/* закладка: вказує, де верх */}
            <path d={`M${SPINE + 30},${TOP - 18} L${SPINE + 30},${TOP - 80} L${SPINE + 46},${TOP - 66} L${SPINE + 62},${TOP - 80} L${SPINE + 62},${TOP - 18} Z`} fill="#f6c85f" />
          </g>
          <g transform={`translate(${SPINE - PW} ${TOP})`}>{!loose && <PageArt art={left} />}</g>
          <g transform={`translate(${SPINE} ${TOP})`}>
            <PageArt art={right} />
          </g>
          <line x1={SPINE} y1={TOP} x2={SPINE} y2={TOP + PH} stroke="#d9c7a8" strokeWidth={6} />
          {leaf}
          {!p.clip && clipShape(SPINE, TOP + PH - 8)}
        </g>
        {loose && (
          <g transform={`translate(${SPINE - PW / 2} ${TOP + PH / 2 + loose.dy}) scale(${loose.sc}) rotate(${loose.rot}) translate(${-PW / 2} ${-PH / 2})`}>
            <g filter="url(#paper)">
              <PageArt art={LEFTS[1]} />
            </g>
          </g>
        )}
        {fixedGlow > 0 && <Star x={SPINE - PW + 40} y={TOP + 30} s={fixedGlow} color={theme.sparkle} />}
        <ellipse cx={p.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {p.clip && clipShape(p.clip[0], p.clip[1])}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.62} puff={c.puff} />
        <FloatHearts f={f} at={566} x={SPINE} y={560} color={theme.heart} spread={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_BOOK.duration} />
      <Sound sfx={sfx} total={DRAFT_BOOK.duration} />
    </Frame>
  );
};

