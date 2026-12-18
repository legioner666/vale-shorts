// ЧЕРНЕТКА pip-037 · The Leaf Under the Page · 20 с (600 кадрів)
// Піп малює листок — виходить порожній овал. Обводить справжній листок — знову лише контур.
// Хмарка задуває листок під аркуш, Піп проводить боком крейди одним широким рухом — проступають жилки.
// Піп торкається малюнка й листка; Хмарка перегортає аркуш, а під ним — зовсім інший листок.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DRAFT_LEAF = {id: 'Draft1218Leaf', key: 'pip-037', duration: 600};
export const COVER_LEAF = {frame: 410, title: 'HIDDEN VEINS!', sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Copy the leaf!'},
  {from: 60, to: 240, text: 'Just an outline…'},
  {from: 240, to: 420, text: 'Slide it under, rub!'},
  {from: 420, to: 600, text: 'Now another leaf!'},
];

// ---------- геометрія ----------
const STOOL_H = 130;
const PIP_X = 330;
const PIP_BASE = GROUND - STOOL_H;
const BOARD = {x: 390, y: 1000, w: 490, h: 470};
const SHEET = {x: 420, y: 1025, w: 430, h: 380};
const OVAL = {x: 485, y: 1105, rx: 42, ry: 66};
const TRACE = {x: 640, y: 1110, s: 0.62};
const RUB = {x: 640, y: 1295, s: 0.72};
const GINKGO = {x: 520, y: 1150};

// листок: (0,0) — центр, довжина 220
const LEAF = 'M0,-110 Q72,-62 62,8 Q48,78 0,110 Q-48,78 -62,8 Q-72,-62 0,-110 Z';
const VEINS = ['M0,-100 L0,140', ...[-60, -25, 10, 45].flatMap((k) => [`M0,${k + 30} Q22,${k + 8} 46,${k - 10}`, `M0,${k + 30} Q-22,${k + 8} -46,${k - 10}`])];
const LeafShape: React.FC<{x: number; y: number; s: number; rot?: number; o?: number}> = ({x, y, s, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <g filter="url(#paper)">
      <path d="M0,100 L0,150" stroke="#4f8a3a" strokeWidth={10} strokeLinecap="round" />
      <path d={LEAF} fill="#6aa84f" />
    </g>
    {VEINS.map((d, i) => (
      <path key={i} d={d} stroke="#3f7a2e" strokeWidth={i === 0 ? 7 : 5} fill="none" strokeLinecap="round" />
    ))}
  </g>
);
// інший листок — віяло (гінкго)
const Ginkgo: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter="url(#paper)">
      <path d="M0,40 L0,110" stroke="#c98f2e" strokeWidth={10} strokeLinecap="round" />
      <path d="M0,40 L-95,-50 Q-60,-95 -10,-80 L0,-60 L10,-80 Q60,-95 95,-50 Z" fill="#f2c14e" />
    </g>
    {[-70, -40, -12, 12, 40, 70].map((k) => (
      <path key={k} d={`M0,40 L${k},${-60 - Math.abs(k) * 0.1}`} stroke="#d9a02e" strokeWidth={4} />
    ))}
  </g>
);

const sfx: Sfx[] = [
  [10, 'rustle.wav', 0.5],
  [30, 'rustle.wav', 0.5],
  [56, 'tick.wav', 0.5],
  [74, 'whoosh.wav', 0.4],
  [90, 'pat.wav', 0.6],
  [100, 'rustle.wav', 0.5],
  [124, 'rustle.wav', 0.5],
  [160, 'whoosh.wav', 0.4],
  [184, 'tick.wav', 0.5],
  [200, 'sad.wav', 0.45],
  [244, 'whoosh.wav', 0.5],
  [270, 'puff.wav', 0.6],
  [276, 'whoosh.wav', 0.5],
  [300, 'rustle.wav', 0.5],
  [334, 'rustle.wav', 0.7],
  [350, 'rustle.wav', 0.7],
  [366, 'rustle.wav', 0.7],
  [382, 'rustle.wav', 0.7],
  [400, 'twinkle.wav', 0.7],
  [440, 'pat.wav', 0.6],
  [462, 'whoosh.wav', 0.4],
  [478, 'pat.wav', 0.6],
  [496, 'rustle.wav', 0.4],
  [516, 'whoosh.wav', 0.6],
  [546, 'chime.wav', 0.6],
  [566, 'boing.wav', 0.5],
];

// ---------- рука Піпа (світові координати кисті) ----------
const ovalPt = (p: number): [number, number] => [OVAL.x + Math.sin(p * Math.PI * 2) * OVAL.rx, OVAL.y - Math.cos(p * Math.PI * 2) * OVAL.ry];
const tracePt = (p: number): [number, number] => {
  const a = p * Math.PI * 2;
  return [TRACE.x + Math.sin(a) * 66 * TRACE.s, TRACE.y - Math.cos(a) * 112 * TRACE.s];
};
const sweepX = (f: number) => lerp(f, [332, 394], [520, 760], Easing.inOut(Easing.sin));
const hand = (f: number): [number, number] => {
  const rest: [number, number] = [PIP_X + R + 40, PIP_BASE - 120];
  if (f < 8) return [lerp(f, [0, 8], [rest[0], ovalPt(0)[0]]), lerp(f, [0, 8], [rest[1], ovalPt(0)[1]])];
  if (f < 52) return ovalPt(lerp(f, [8, 52], [0, 1], Easing.linear));
  if (f < 66) return rest;
  if (f < 90) {
    // несе листок на аркуш
    const k = lerp(f, [66, 90], [0, 1]);
    return [rest[0] + (TRACE.x - rest[0]) * k, rest[1] + (TRACE.y - rest[1]) * k];
  }
  if (f < 96) return tracePt(0);
  if (f < 152) return tracePt(lerp(f, [96, 152], [0, 1], Easing.linear));
  if (f < 160) return tracePt(0);
  if (f < 184) {
    // знімає листок
    const k = lerp(f, [160, 184], [0, 1]);
    return [TRACE.x + (rest[0] - TRACE.x) * k, TRACE.y + (rest[1] - TRACE.y) * k];
  }
  if (f < 320) return rest;
  if (f < 332) return [lerp(f, [320, 332], [rest[0], 520]), lerp(f, [320, 332], [rest[1], RUB.y])];
  if (f < 396) return [sweepX(f), RUB.y + Math.sin((f - 332) / 3) * 12];
  if (f < 426) return [lerp(f, [396, 410], [760, rest[0]]), lerp(f, [396, 410], [RUB.y, rest[1]])];
  if (f < 452) return [RUB.x, RUB.y - 20]; // торкається малюнка
  if (f < 470) return rest;
  if (f < 488) return [RUB.x - 10, SHEET.y + SHEET.h + 30]; // торкається справжнього листка
  return rest;
};
const pipPose = (f: number): PipPose => {
  const [hx, hy] = hand(f);
  const air = hop(f, 548, 566, 40);
  const sq = squash(f, 566, 0.2);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'determined';
  let look: [number, number] = [14, -10];
  if (f < 8) mood = 'happy';
  else if (f < 52) mood = 'determined';
  else if (f < 70) mood = 'surprised';
  else if (f < 184) mood = 'determined';
  else if (f < 250) {
    mood = 'sad';
    look = [10, -2];
  } else if (f < 320) {
    mood = 'surprised';
    look = [16, -8];
  } else if (f < 396) mood = 'determined';
  else if (f < 420) mood = 'wow';
  else if (f < 520) mood = 'happy';
  else if (f < 548) mood = 'wow';
  else mood = 'joy';
  return {
    x: PIP_X,
    base: PIP_BASE - air,
    sy: 1 - sq + br,
    sx: 1 + sq * 0.8 - br * 0.5,
    lean: f >= 332 && f < 396 ? 8 : 0,
    mood,
    look,
    armL: ARMS.front.armL,
    armR: [hx - PIP_X, hy - (PIP_BASE - air)],
    blink: [60, 236, 430, 590].some((b) => f >= b && f < b + 4),
  };
};

// ---------- листок: у руці / на аркуші / летить / під аркушем ----------
const leafState = (f: number, pose: PipPose): {x: number; y: number; s: number; rot: number; under: boolean} => {
  const lh: [number, number] = [PIP_X + ARMS.front.armL[0], pose.base + ARMS.front.armL[1]];
  const hr: [number, number] = [PIP_X + (pose.armR ?? ARMS.down.armR)[0], pose.base + (pose.armR ?? ARMS.down.armR)[1]];
  if (f < 66) return {x: lh[0], y: lh[1] - 40, s: 0.55, rot: -15, under: false};
  if (f < 90) return {x: hr[0], y: hr[1], s: lerp(f, [66, 90], [0.55, TRACE.s]), rot: lerp(f, [66, 90], [-15, 0]), under: false};
  if (f < 160) return {x: TRACE.x, y: TRACE.y, s: TRACE.s, rot: 0, under: false};
  if (f < 184) return {x: hr[0], y: hr[1], s: lerp(f, [160, 184], [TRACE.s, 0.55]), rot: lerp(f, [160, 184], [0, -15]), under: false};
  if (f < 190) return {x: hr[0], y: hr[1], s: 0.55, rot: -15, under: false};
  if (f < 272) {
    const k = lerp(f, [190, 206], [0, 1]);
    return {x: hr[0] + (lh[0] - hr[0]) * k, y: hr[1] + (lh[1] - 40 - hr[1]) * k, s: 0.55, rot: -15, under: false};
  }
  if (f < 296) {
    // Хмарка задуває листок до нижнього краю аркуша
    const k = lerp(f, [272, 296], [0, 1], Easing.inOut(Easing.quad));
    return {x: lh[0] + (RUB.x - lh[0]) * k, y: lh[1] - 40 + (SHEET.y + SHEET.h + 40 - (lh[1] - 40)) * k - hop(f, 272, 296, 160), s: 0.55 + (RUB.s - 0.55) * k, rot: -15 + 15 * k, under: false};
  }
  // підсувається під аркуш
  return {x: RUB.x, y: lerp(f, [296, 316], [SHEET.y + SHEET.h + 40, RUB.y]) + (f >= 456 && f < 496 ? lerp(f, [456, 466], [0, 110]) * lerp(f, [486, 496], [1, 0]) : 0), s: RUB.s, rot: 0, under: f >= 296};
};

// ---------- Хмарка ----------
const cloudState = (f: number) => {
  const enter = springAt(f, 240, {damping: 14}, 30);
  const x = 1300 - enter * 520 - lerp(f, [440, 460], [0, 40]) * lerp(f, [496, 506], [1, 0]);
  const y = 900 + Math.sin(f / 9) * 10 + lerp(f, [256, 272], [0, 330]) * lerp(f, [300, 320], [1, 0]);
  let face: CloudFace = 'smile';
  if (f < 262) face = 'worried';
  else if (f < 292) face = 'puff';
  else if (f >= 396 && f < 420) face = 'happy';
  else if (f >= 504 && f < 530) face = 'puff';
  else if (f >= 530) face = 'happy';
  return {x, y, face};
};

// аркуш: дно трохи піднімається (Хмарка заглядає), потім аркуш перегортається вгору
const sheetLift = (f: number) => (f >= 450 && f < 496 ? lerp(f, [450, 462], [0, 1]) * lerp(f, [486, 496], [1, 0]) : 0);
const flip = (f: number) => lerp(f, [510, 540], [0, 1], Easing.inOut(Easing.cubic));

export const LeafDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const c = cloudState(f);
  const leaf = leafState(f, pose);
  const zoom = 1.42 + lerp(f, [300, 420], [0, 0.06]);
  const hr: [number, number] = [PIP_X + (pose.armR ?? ARMS.down.armR)[0], pose.base + (pose.armR ?? ARMS.down.armR)[1]];
  const ovalLen = 2 * Math.PI * Math.sqrt((OVAL.rx ** 2 + OVAL.ry ** 2) / 2);
  const ovalP = lerp(f, [8, 52], [0, 1], Easing.linear);
  const traceP = lerp(f, [96, 152], [0, 1], Easing.linear);
  const sx = f >= 332 ? sweepX(Math.min(f, 394)) : 500;
  const lift = sheetLift(f);
  const fl = flip(f);
  // поворот аркуша навколо верхнього краю: scaleY від 1 до -1
  const sheetScaleY = Math.cos(fl * Math.PI);
  const sheetShown = fl < 1;
  const crayonRot = f >= 326 && f < 396 ? 90 : 35;

  // вміст першого аркуша (малюнки й натирання)
  const sheetBody = (
    <g>
      <rect x={SHEET.x} y={SHEET.y} width={SHEET.w} height={SHEET.h} fill={sheetScaleY >= 0 ? '#fbf7ef' : '#e8dfcc'} />
      {sheetScaleY >= 0 && (
        <g>
          <ellipse cx={OVAL.x} cy={OVAL.y} rx={OVAL.rx} ry={OVAL.ry} fill="none" stroke="#4a3566" strokeWidth={6} strokeDasharray={ovalLen} strokeDashoffset={ovalLen * (1 - ovalP)} strokeLinecap="round" />
          <g transform={`translate(${TRACE.x} ${TRACE.y}) scale(${TRACE.s})`}>
            <path d={LEAF} fill="none" stroke="#4a3566" strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - traceP} />
          </g>
          {/* натирання: смуга крейди, а жилки й край листка темніші */}
          <clipPath id="rub-band">
            <rect x={500} y={1185} width={Math.max(0, sx - 500)} height={SHEET.y + SHEET.h - 1185} />
          </clipPath>
          <g clipPath="url(#rub-band)">
            {Array.from({length: 34}, (_, k) => (
              <path key={k} d={`M${490 + k * 12},1400 L${540 + k * 12},1180`} stroke="#6b4f8a" strokeWidth={7} opacity={0.22} />
            ))}
            <g transform={`translate(${RUB.x} ${RUB.y}) scale(${RUB.s})`}>
              <path d={LEAF} fill="#6b4f8a" opacity={0.32} />
              <path d={LEAF} fill="none" stroke="#3d2a57" strokeWidth={10} />
              <path d="M0,100 L0,150" stroke="#3d2a57" strokeWidth={12} strokeLinecap="round" />
              {VEINS.map((d, i) => (
                <path key={i} d={d} stroke="#3d2a57" strokeWidth={i === 0 ? 9 : 7} fill="none" strokeLinecap="round" />
              ))}
            </g>
          </g>
          {/* ледь помітний горбик листка під аркушем до натирання */}
          {f >= 316 && f < 340 && (
            <g transform={`translate(${RUB.x} ${RUB.y}) scale(${RUB.s})`} opacity={0.06}>
              <path d={LEAF} fill="#000" />
            </g>
          )}
        </g>
      )}
    </g>
  );

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[565, 1330]}>
        <Hills theme={theme} />
        <Ground theme={theme} flowers={false} tufts={[160, 960]} />
        {/* мольберт */}
        <g filter="url(#paper)">
          <path d={`M${BOARD.x + 40},${BOARD.y + BOARD.h} L${BOARD.x + 10},${GROUND + 10}`} stroke={theme.trunk} strokeWidth={22} strokeLinecap="round" />
          <path d={`M${BOARD.x + BOARD.w - 40},${BOARD.y + BOARD.h} L${BOARD.x + BOARD.w - 10},${GROUND + 10}`} stroke={theme.trunk} strokeWidth={22} strokeLinecap="round" />
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={10} fill="#b5835a" />
        </g>
        {/* другий аркуш (під першим) і листок гінкго під ним */}
        <rect x={SHEET.x} y={SHEET.y} width={SHEET.w} height={SHEET.h} fill="#fbf7ef" />
        {fl > 0.3 && <Ginkgo x={GINKGO.x} y={GINKGO.y} s={0.75} />}
        {/* листок під першим аркушем */}
        {leaf.under && <LeafShape x={leaf.x} y={leaf.y} s={leaf.s} rot={leaf.rot} />}
        {sheetShown && (
          <g transform={`translate(0 ${SHEET.y}) scale(1 ${sheetScaleY}) translate(0 ${-SHEET.y})`}>
            {lift > 0 ? (
              <g>
                <clipPath id="sheet-top">
                  <rect x={SHEET.x - 5} y={SHEET.y} width={SHEET.w + 10} height={SHEET.h - 140 * lift} />
                </clipPath>
                <g clipPath="url(#sheet-top)">{sheetBody}</g>
                {/* загнутий низ аркуша */}
                <rect x={SHEET.x} y={SHEET.y + SHEET.h - 140 * lift - 40 * lift} width={SHEET.w} height={40 * lift} fill="#e8dfcc" />
              </g>
            ) : (
              sheetBody
            )}
          </g>
        )}
        {/* стільчик і Піп */}
        <g filter="url(#paper)">
          <rect x={PIP_X - 110} y={PIP_BASE} width={220} height={24} rx={6} fill="#c98f45" />
          <rect x={PIP_X - 90} y={PIP_BASE + 24} width={22} height={STOOL_H - 24} fill="#9b6b4a" />
          <rect x={PIP_X + 68} y={PIP_BASE + 24} width={22} height={STOOL_H - 24} fill="#9b6b4a" />
        </g>
        <Pip theme={theme} pose={pose} />
        {/* крейда в руці */}
        <g transform={`translate(${hr[0]} ${hr[1]}) rotate(${crayonRot})`} filter="url(#paper)">
          <rect x={-34} y={-11} width={68} height={22} rx={6} fill="#4a3566" />
        </g>
        {!leaf.under && <LeafShape x={leaf.x} y={leaf.y} s={leaf.s} rot={leaf.rot} />}
        <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.78} puff={(f >= 262 && f < 292) || (f >= 504 && f < 530) ? 0.4 : 0} />
        <Burst f={f} at={398} x={RUB.x} y={RUB.y} color={theme.sparkle} n={8} dist={230} />
        <Burst f={f} at={546} x={GINKGO.x} y={GINKGO.y + 20} color={theme.sparkle} n={6} dist={160} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_LEAF.duration} />
      <Sound sfx={sfx} total={DRAFT_LEAF.duration} />
    </Frame>
  );
};
