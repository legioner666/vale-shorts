// ЧЕРНЕТКА · draft-2026-12-20-slipping-bookmark · Pip's Bookmark Keeps Slipping · 20 с (600 кадрів)
// 0–2 с: Піп піднімає книжку — гладка широка закладка вислизає, сторінки змикаються.
// 2–8 с: Піп знаходить потрібний розворот і засовує закладку глибше, але вона знову вислизає, щойно він піднімає книжку.
// 8–14 с: Хмарка здмухує закладку, та складається навпіл і насувається кишенькою на кут потрібної сторінки.
// 14–20 с: книжку знову піднімають — закладка тримається; Піп відкриває за кольоровим кутиком одразу на потрібному
//          кадрі: намальована жабка махає їм.
// Звук: 0–2 с slip.wav (високий шурхіт ковзання), ~15,5 с flap.wav (виразний «флап» відкриття) — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_BOOKMARK = {id: 'Draft1220Bookmark', key: 'draft-2026-12-20-slipping-bookmark', duration: 600};
export const COVER_BOOKMARK = {frame: 17, title: 'SLIPPY BOOKMARK!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 204, to: 270, text: 'Not again!'},
  {from: 472, to: 560, text: 'Found it!'},
];

const TABLE_Y = 1330;
const BX = 700; // корінець книжки
const PW = 260; // ширина сторінки
const PH = 300; // висота сторінки
const PIP_X = 330;
const BM = {w: 54, h: 210}; // закладка
const OPEN_END = 470; // фінал: книжка відкрита за кутиком
const POCKET = 358; // кишенька сіла на кут

const sfx: Sfx[] = [
  [4, 'rustle.wav', 0.3],
  [8, 'slip.wav', 1.0], // акцент гачка: закладка вислизає
  [20, 'flip.wav', 0.6],
  [34, 'pat.wav', 0.5],
  [44, 'sad.wav', 0.3],
  [80, 'pop.wav', 0.45],
  [100, 'flip.wav', 0.6],
  [118, 'flip.wav', 0.5],
  [134, 'flip.wav', 0.5],
  [170, 'rustle.wav', 0.5],
  [204, 'slip.wav', 0.75],
  [222, 'pat.wav', 0.5],
  [228, 'sad.wav', 0.4],
  [248, 'whoosh.wav', 0.35],
  [280, 'flip.wav', 0.5],
  [300, 'puff.wav', 0.6],
  [320, 'fold.wav', 0.7],
  [POCKET, 'pat.wav', 0.6],
  [374, 'flip.wav', 0.5],
  [424, 'rustle.wav', 0.35],
  [446, 'twinkle.wav', 0.45],
  [464, 'flap.wav', 1.0], // акцент розв'язки: книжка відкривається одразу на жабці
  [500, 'chime.wav', 0.55],
  [540, 'twinkle.wav', 0.35],
];

// підйом книжки
const liftY = (f: number) => {
  const up = (a: number, b: number, c: number, d: number) => (f < a || f > d ? 0 : f < b ? lerp(f, [a, b], [0, 1], Easing.out(Easing.quad)) : f < c ? 1 : lerp(f, [c, d], [1, 0], Easing.inOut(Easing.quad)));
  return 90 * (up(2, 12, 30, 44) + up(194, 204, 228, 240) + (f >= 420 ? lerp(f, [420, 436], [0, 1], Easing.out(Easing.quad)) : 0));
};
// права половина: 0 — розгорнута, 1 — закрита (перекинута наліво)
const closeK = (f: number) => {
  if (f < 14) return 0;
  if (f < 100) return lerp(f, [14, 26], [0, 1]);
  if (f < 196) return lerp(f, [100, 112], [1, 0]);
  if (f < 276) return lerp(f, [206, 218], [0, 1]);
  if (f < 372) return lerp(f, [278, 290], [1, 0]);
  if (f < 460) return lerp(f, [372, 384], [0, 1]);
  return lerp(f, [460, OPEN_END], [1, 0], Easing.out(Easing.quad));
};
// який розворот видно
const spread = (f: number): 'frog' | 'stripes' | 'sun' => (f >= 112 && f < 118 ? 'stripes' : f >= 118 && f < 134 ? 'sun' : 'frog');

type BmState = {kind: 'fold'; stick: number; slide: number} | {kind: 'free'; x: number; y: number; rot: number; len: number} | {kind: 'pocket'} | {kind: 'none'};
const bookmark = (f: number, top: number, bottom: number, pipHand: [number, number]): BmState => {
  if (f < 8) return {kind: 'fold', stick: 70, slide: 0};
  if (f < 22) return {kind: 'fold', stick: 70, slide: lerp(f, [8, 22], [0, PH + 140], Easing.in(Easing.quad))};
  const onTable = (x: number): BmState => ({kind: 'free', x, y: TABLE_Y - 8, rot: 90, len: BM.h});
  if (f < 34) return {kind: 'free', x: lerp(f, [22, 34], [BX - 115, 560]), y: lerp(f, [22, 34], [bottom + 40, TABLE_Y - 8], Easing.in(Easing.quad)), rot: lerp(f, [22, 34], [0, 90]), len: BM.h};
  if (f < 66) return onTable(560);
  if (f < 84) return {kind: 'free', x: lerp(f, [66, 84], [560, pipHand[0]]), y: lerp(f, [66, 84], [TABLE_Y - 8, pipHand[1]]), rot: lerp(f, [66, 84], [90, 0]), len: BM.h};
  if (f < 150) return {kind: 'free', x: pipHand[0], y: pipHand[1], rot: 0, len: BM.h};
  if (f < 162) return {kind: 'free', x: lerp(f, [150, 162], [pipHand[0], BX]), y: lerp(f, [150, 162], [pipHand[1], top - 70 - BM.h / 2 + 40]), rot: 0, len: BM.h};
  if (f < 204) return {kind: 'fold', stick: lerp(f, [162, 182], [110, 26]), slide: 0};
  if (f < 216) return {kind: 'fold', stick: 26, slide: lerp(f, [204, 216], [0, PH + 120], Easing.in(Easing.quad))};
  if (f < 226) return {kind: 'free', x: lerp(f, [216, 226], [BX, 600]), y: lerp(f, [216, 226], [bottom + 40, TABLE_Y - 8], Easing.in(Easing.quad)), rot: lerp(f, [216, 226], [0, 90]), len: BM.h};
  if (f < 302) return onTable(600);
  // Хмарка здмухує: злітає, складається навпіл, сідає на кут
  const corner: [number, number] = [BX + PW - 20, top + 20];
  if (f < POCKET) {
    const k1 = lerp(f, [302, 330], [0, 1], Easing.out(Easing.quad));
    const k2 = lerp(f, [330, POCKET], [0, 1], Easing.inOut(Easing.quad));
    const mid: [number, number] = [760, 900];
    const x = f < 330 ? 600 + (mid[0] - 600) * k1 : mid[0] + (corner[0] - mid[0]) * k2;
    const y = f < 330 ? TABLE_Y - 8 + (mid[1] - TABLE_Y + 8) * k1 - Math.sin(k1 * Math.PI) * 60 : mid[1] + (corner[1] - mid[1]) * k2;
    return {kind: 'free', x, y, rot: f < 330 ? 90 - 90 * k1 + Math.sin(f / 3) * 10 : 45 * k2, len: lerp(f, [316, 334], [BM.h, BM.h / 2])};
  }
  return {kind: 'pocket'};
};

const Page: React.FC<{side: -1 | 1; top: number; kind: 'frog' | 'stripes' | 'sun'; f: number; wave: boolean}> = ({side, top, kind, f, wave}) => {
  const x0 = side === 1 ? BX : BX - PW;
  const cx = x0 + PW / 2;
  const cy = top + PH / 2;
  return (
    <g>
      <rect x={x0} y={top} width={PW} height={PH} fill="#fbf7ef" />
      <rect x={x0 + 22} y={top + 26} width={PW - 44} height={PH - 52} fill="none" stroke="#3b2f2f" strokeWidth={5} />
      {kind === 'stripes' && [0, 1, 2, 3].map((i) => <line key={i} x1={x0 + 40} y1={top + 70 + i * 50} x2={x0 + PW - 40} y2={top + 70 + i * 50} stroke="#c7b9a4" strokeWidth={10} />)}
      {kind === 'sun' && <circle cx={cx} cy={cy} r={60} fill="#f9d56e" />}
      {kind === 'frog' && (
        <g transform={`translate(${cx} ${cy + 30})`}>
          <rect x={-PW / 2 + 26} y={34} width={PW - 52} height={50} fill="#9fd0e6" />
          <ellipse cx={0} cy={20} rx={70} ry={48} fill="#6fbf5a" />
          <circle cx={-32} cy={-26} r={22} fill="#6fbf5a" />
          <circle cx={32} cy={-26} r={22} fill="#6fbf5a" />
          <circle cx={-32} cy={-28} r={11} fill="#fbf7ef" />
          <circle cx={32} cy={-28} r={11} fill="#fbf7ef" />
          <circle cx={-30} cy={-28} r={6} fill="#3b2f2f" />
          <circle cx={34} cy={-28} r={6} fill="#3b2f2f" />
          <path d="M-26,18 Q0,40 26,18" stroke="#3b2f2f" strokeWidth={6} fill="none" strokeLinecap="round" />
          {side === 1 && (
            <path
              d={`M56,0 L${92 + (wave ? Math.sin(f / 3) * 16 : 0)},${-46 + (wave ? Math.cos(f / 3) * 8 : 0)}`}
              stroke="#6fbf5a"
              strokeWidth={18}
              strokeLinecap="round"
            />
          )}
        </g>
      )}
    </g>
  );
};

const Pocket: React.FC<{x: number; y: number; flip: boolean}> = ({x, y, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} filter="url(#paper)">
    <path d="M-62,-16 L16,-16 L16,62 Z" fill="#e56b8a" />
    <path d="M-62,-16 L16,62" stroke="#c24868" strokeWidth={6} />
  </g>
);

const cloudState = (f: number) => {
  const enter = springAt(f, 240, {damping: 14}, 34);
  const x = 1300 - enter * 440;
  const y = 850 + Math.sin(f / 9) * 6;
  let face: CloudFace = 'smile';
  if (f < 296) face = 'worried';
  else if (f < 330) face = 'puff';
  else if (f >= 444) face = 'happy';
  return {x, y, face};
};

export const BookmarkDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const ly = liftY(f);
  const bottom = TABLE_Y - ly;
  const top = bottom - PH;
  const k = closeK(f);
  const base = GROUND;
  const pipHand: [number, number] = [PIP_X + 120, base - R - 70];
  const bm = bookmark(f, top, bottom, pipHand);
  const c = cloudState(f);
  const kind = spread(f);
  const wave = f >= OPEN_END;
  // права половина: лицем (k<0.5) або обкладинкою зліва (k>0.5)
  const sx = Math.abs(1 - 2 * k);
  const front = k < 0.5;
  const pocketOn = bm.kind === 'pocket';
  let armR: [number, number] = ARMS.down.armR;
  let armL: [number, number] = ARMS.down.armL;
  const holding = ly > 0 || (f >= 0 && f < 4) || (f >= 190 && f < 196) || (f >= 414 && f < 420);
  if (holding) armR = [BX - PW + 20 - PIP_X, bottom - 20 - base];
  if (bm.kind === 'free' && ((f >= 70 && f < 162) || f < 0)) armR = [bm.x - 20 - PIP_X, bm.y + 30 - base];
  if (holding) armL = [BX - PW + 10 - PIP_X - 40, bottom - 60 - base];
  if (f >= 96 && f < 112 && !holding) armR = [BX - 20 - PIP_X, top + 60 - base];
  const sq = squash(f, 36, 0.06) + squash(f, 470, 0.08);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [16, -6];
  if (f < 6) mood = 'happy';
  else if (f < 60) {
    mood = 'surprised';
    look = [16, 6];
  } else if (f < 150) mood = 'determined';
  else if (f < 196) mood = 'proud';
  else if (f < 270) {
    mood = 'sad';
    look = [16, 4];
  } else if (f < 360) {
    mood = 'wow';
    look = [18, -14];
  } else if (f < 440) mood = 'determined';
  else if (f < OPEN_END) {
    mood = 'wow';
    look = [18, -8];
  } else mood = 'joy';
  const pose: PipPose = {x: PIP_X, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armR, armL, blink: [58, 254, 566].some((b) => f >= b && f < b + 4)};

  const strip = (x: number, y: number, rot: number, len: number) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#paper)">
      <rect x={-BM.w / 2} y={-len / 2} width={BM.w} height={len} rx={6} fill="#e56b8a" />
      {len < BM.h - 4 && <line x1={-BM.w / 2} y1={len / 2 - 6} x2={BM.w / 2} y2={len / 2 - 6} stroke="#c24868" strokeWidth={6} />}
    </g>
  );

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={1.3} pivot={[540, 1150]}>
        <g transform="translate(-30 -40)">
          <Hills theme={theme} />
          <Ground theme={theme} flowers={false} tufts={[200, 1000]} />
          {/* стіл */}
          <g filter="url(#paper)">
            <rect x={400} y={TABLE_Y} width={590} height={24} rx={6} fill="#b5835a" />
            <rect x={430} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
            <rect x={936} y={TABLE_Y + 24} width={24} height={GROUND - TABLE_Y - 14} fill="#8c5f3d" />
          </g>
          {/* закладка в корінці (за сторінками видно лише хвостик зверху або знизу) */}
          {bm.kind === 'fold' && bm.slide === 0 && strip(BX, top - bm.stick + BM.h / 2, 0, BM.h)}
          <g filter="url(#paper)">
            {/* обкладинка-основа під лівою сторінкою */}
            <rect x={BX - PW - 10} y={top - 8} width={PW + 10} height={PH + 16} rx={6} fill="#5b8cc9" />
            {k < 1 && <rect x={BX} y={top - 8} width={(PW + 10) * (front ? sx : 0)} height={PH + 16} rx={6} fill="#5b8cc9" />}
            <Page side={-1} top={top} kind={kind} f={f} wave={false} />
            {/* права сторінка, що перегортається */}
            {front ? (
              <g transform={`translate(${BX} 0) scale(${sx} 1) translate(${-BX} 0)`}>
                <Page side={1} top={top} kind={kind} f={f} wave={wave} />
              </g>
            ) : (
              <g transform={`translate(${BX} 0) scale(${-sx} 1) translate(${-BX} 0)`}>
                <rect x={BX} y={top - 8} width={PW + 10} height={PH + 16} rx={6} fill="#4a76b0" />
                <circle cx={BX + PW / 2} cy={top + PH / 2} r={50} fill="#f9d56e" />
              </g>
            )}
            <line x1={BX} y1={top} x2={BX} y2={top + PH} stroke="#d9c7a8" strokeWidth={6} />
          </g>
          {pocketOn && (front ? <Pocket x={BX + (PW - 2) * sx} y={top} flip={false} /> : <Pocket x={BX - (PW - 2) * sx} y={top} flip />)}
          {bm.kind === 'free' && strip(bm.x, bm.y, bm.rot, bm.len)}
          {/* закладка вислизає — видно поверх сторінок */}
          {bm.kind === 'fold' && bm.slide > 0 && strip(BX - bm.slide * 0.25, top - bm.stick + BM.h / 2 + bm.slide, -bm.slide * 0.04, BM.h)}
          <ellipse cx={PIP_X} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
          <Pip theme={theme} pose={pose} />
          {f >= 444 && f < 464 && <Star x={BX - PW + 10} y={top - 40} s={1.3 * lerp(f, [444, 452], [0.3, 1])} color={theme.sparkle} />}
          {f >= 236 && <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.6} puff={c.face === 'puff' ? 0.5 : 0} />}
          {f >= 300 && f < 322 && (
            <g stroke="#fbf7ef" strokeWidth={8} strokeLinecap="round" opacity={0.85}>
              {[0, 1, 2].map((i) => {
                const x = c.x - 120 - (((f - 300) * 8 + i * 40) % 140);
                return <line key={i} x1={x} y1={c.y + 40 + i * 34} x2={x - 60} y2={c.y + 70 + i * 40} />;
              })}
            </g>
          )}
          <FloatHearts f={f} at={500} x={700} y={900} color={theme.heart} spread={200} />
        </g>
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_BOOKMARK.duration} />
      <Sound sfx={sfx} total={DRAFT_BOOKMARK.duration} />
    </Frame>
  );
};
