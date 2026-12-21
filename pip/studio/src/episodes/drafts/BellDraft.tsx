// ЧЕРНЕТКА · draft-2026-12-20-bell-wont-ring · Cloud's Bell Won't Ring · 20 с (600 кадрів)
// 0–2 с: Хмарка штовхає великий паперовий дзвін, але язичок затиснутий картонною вставкою — глухий удар, дзвону немає.
// 2–8 с: Хмарка дмухає сильніше — дзвін хилиться весь, язичок не рухається.
// 8–14 с: Піп помічає клаптик картону, підстрибує й витягає вставку.
// 14–20 с: язичок вільно гойдається, від дзвона розходяться паперові кільця, друзі підстрибують у такт.
// Звук: 0–2 с thunk.wav (глухий удар картону), ~14,4 с ding.wav (короткий чистий дзвін) — процедурні, scripts/make-sfx.mjs.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, CloudFace, CoverCtx, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Star, wobble} from '../../lib/kit';

export const DRAFT_BELL = {id: 'Draft1220Bell', key: 'draft-2026-12-20-bell-wont-ring', duration: 600};
export const COVER_BELL = {frame: 14, title: "WON'T RING!", sub: 'Pip & Cloud'};

const theme = paper();

const caps: Cap[] = [
  {from: 14, to: 74, text: 'No ding?'},
  {from: 436, to: 520, text: 'DING!'},
];

const PIV: [number, number] = [600, 860]; // вісь дзвона
const PULL = 326; // Піп витягає вставку
const RING = 420; // Хмарка штовхає дзвін уже без вставки
const DINGS = [432, 450, 468, 486, 504];

const sfx: Sfx[] = [
  [6, 'thunk.wav', 1.0], // акцент гачка: глухий удар картону замість дзвону
  [24, 'thunk.wav', 0.45],
  [40, 'sad.wav', 0.3],
  [86, 'puff.wav', 0.6],
  [98, 'thunk.wav', 0.75],
  [116, 'thunk.wav', 0.6],
  [134, 'thunk.wav', 0.4],
  [170, 'sad.wav', 0.4],
  [252, 'twinkle.wav', 0.45],
  [272, 'step.wav', 0.5],
  [288, 'step.wav', 0.5],
  [306, 'boing.wav', 0.45],
  [PULL, 'rustle.wav', 0.7],
  [PULL + 2, 'pop.wav', 0.5],
  [356, 'pat.wav', 0.6],
  [RING - 6, 'whoosh.wav', 0.35],
  [DINGS[0], 'ding.wav', 1.0], // акцент розв'язки: дзвін нарешті дзвенить
  [DINGS[1], 'ding.wav', 0.6],
  [DINGS[2], 'ding.wav', 0.45],
  [DINGS[3], 'ding.wav', 0.3],
  [DINGS[4], 'ding.wav', 0.2],
  [530, 'twinkle.wav', 0.4],
];

// гойдання: сума затухаючих поштовхів (додатний кут — низ дзвона йде вліво)
const kick = (f: number, at: number, amp: number, tau: number) => (f < at ? 0 : amp * Math.exp(-(f - at) / tau) * Math.sin(((f - at) / 36) * Math.PI * 2));
const bellAngle = (f: number) => kick(f, 4, 16, 26) + kick(f, 92, 30, 40) + kick(f, RING, 20, 70);
const jammed = (f: number) => f < PULL;
// язичок відносно дзвона: затиснутий — 0; вільний — відстає і б'ється об стінки
const clapperRel = (f: number) => (jammed(f) ? 0 : Math.max(-26, Math.min(26, -1.8 * bellAngle(f - 4))));

const pipX = (f: number) => (f < 266 ? 290 : f < 296 ? lerp(f, [266, 296], [290, 545]) : f < 360 ? 545 : f < 390 ? lerp(f, [360, 390], [545, 300]) : 300);

const cloudState = (f: number) => {
  let x = 900 + Math.sin(f / 13) * 6;
  let y = 1090 + Math.sin(f / 9) * 6;
  // поштовхи боком
  x -= hop(f, 0, 12, 70) + hop(f, RING - 10, RING + 2, 70);
  let face: CloudFace = 'smile';
  if (f < 6) face = 'happy';
  else if (f >= 80 && f < 104) face = 'puff';
  else if (f >= 30 && f < 250) face = 'worried';
  else if (f >= DINGS[0]) face = 'happy';
  y -= DINGS.reduce((s, d) => s + hop(f, d, d + 14, 30), 0);
  return {x, y, face};
};

// точка в системі дзвона → світ
const bellPt = (f: number, u: number, v: number): [number, number] => {
  const a = (bellAngle(f) * Math.PI) / 180;
  return [PIV[0] + u * Math.cos(a) - v * Math.sin(a), PIV[1] + u * Math.sin(a) + v * Math.cos(a)];
};

const BellBody: React.FC<{f: number; insertOut: number}> = ({f, insertOut}) => {
  const rel = clapperRel(f);
  return (
    <g>
      {/* темна внутрішність */}
      <path d="M-150,300 Q0,262 150,300 L170,320 L-170,320 Z" fill="#7a5a2a" />
      {/* стрижень язичка (видно лише крізь отвір) */}
      <g transform={`translate(0 30) rotate(${rel})`}>
        <rect x={-7} y={0} width={14} height={300} rx={6} fill="#8c5f3d" />
      </g>
      {/* корпус */}
      <path d="M-70,44 Q-70,0 0,0 Q70,0 70,44 L118,240 Q128,296 170,316 L-170,316 Q-128,296 -118,240 Z" fill="#e8b84a" />
      <path d="M-104,200 Q0,180 104,200" stroke="#d9a33a" strokeWidth={14} fill="none" />
      <path d="M-52,40 Q-40,140 -84,250" stroke="#f6d98a" strokeWidth={14} fill="none" opacity={0.8} />
      <rect x={-176} y={306} width={352} height={22} rx={10} fill="#d9a33a" />
      <circle cx={0} cy={-6} r={22} fill="#d9a33a" />
      {/* кулька язичка звисає під краєм */}
      <g transform={`translate(0 30) rotate(${rel})`}>
        <rect x={-7} y={250} width={14} height={60} fill="#8c5f3d" />
        <circle cx={0} cy={318} r={34} fill="#6b4a2e" />
        <circle cx={-10} cy={306} r={9} fill="#8f6a48" />
      </g>
      {/* картонна вставка: клин між кулькою і краєм дзвона */}
      {insertOut < 1 && (
        <g transform={`translate(${insertOut * 30} ${insertOut * 120})`} opacity={1 - Math.max(0, insertOut - 0.6) * 2.5}>
          <path d="M30,300 L176,300 L168,330 L120,334 L116,392 L72,392 L70,336 L32,336 Z" fill="#c69a63" />
          <path d="M40,314 L164,314 M84,344 L84,384 M100,344 L100,384" stroke="#a87a45" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

export const BellDraft: React.FC = () => {
  const frame = useCurrentFrame();
  const isCover = React.useContext(CoverCtx);
  const f = Math.floor(frame / theme.step) * theme.step;
  const px = pipX(f);
  const walk = (f >= 266 && f < 296) || (f >= 360 && f < 390);
  const jump = hop(f, 304, 340, 120);
  const dance = DINGS.reduce((s, d) => s + hop(f, d + 2, d + 16, 34), 0);
  const base = GROUND - (walk ? Math.abs(Math.sin(f / 2.2)) * 16 : 0) - jump - dance;
  const c = cloudState(f);
  const a = bellAngle(f);
  const insertOut = f < PULL ? 0 : lerp(f, [PULL, PULL + 12], [0, 0.5]) + lerp(f, [PULL + 12, 360], [0, 0.5]);
  const tab = bellPt(f, 95, 385);
  // вставка після того, як випала з дзвона — летить і лежить на землі
  const fallen = f >= PULL + 12;
  const insX = lerp(f, [PULL + 12, 356], [tab[0], 470]);
  const insY = f < 356 ? lerp(f, [PULL + 12, 356], [base - 2 * R - 40, GROUND - 10], Easing.in(Easing.quad)) : GROUND - 10;
  let armR: [number, number] = ARMS.down.armR;
  let armL: [number, number] = ARMS.down.armL;
  if (f >= 300 && f < PULL + 12) armR = [tab[0] - px, Math.max(-2 * R - 110, tab[1] - base)];
  else if (f >= 30 && f < 70) {
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else if (f >= DINGS[0]) {
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  }
  const sq = squash(f, 340, 0.1) + DINGS.reduce((s, d) => s + squash(f, d + 16, 0.06), 0);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [18, -14];
  if (f < 6) mood = 'happy';
  else if (f < 80) mood = 'surprised';
  else if (f < 140) mood = 'wow';
  else if (f < 250) {
    mood = 'sad';
    look = [12, -6];
  } else if (f < 300) {
    mood = 'wow';
    look = [16, -20];
  } else if (f < 360) mood = 'determined';
  else if (f < DINGS[0]) mood = 'happy';
  else mood = 'joy';
  const pose: PipPose = {x: px, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, armR, armL, blink: [60, 226, 560].some((b) => f >= b && f < b + 4)};
  // кільця звуку від дзвона
  const rings = DINGS.map((d, i) => {
    if (f < d || f > d + 40) return null;
    const k = (f - d) / 40;
    const m = bellPt(f, 0, 200);
    return (
      <g key={i} opacity={(1 - k) * (1 - i * 0.15)} fill="none" stroke="#fbf7ef" strokeWidth={12} strokeLinecap="round">
        <path d={`M${m[0] - 200 - k * 220},${m[1] - 60 - k * 40} Q${m[0] - 260 - k * 260},${m[1] + 40} ${m[0] - 200 - k * 220},${m[1] + 140 + k * 40}`} />
        <path d={`M${m[0] + 200 + k * 220},${m[1] - 60 - k * 40} Q${m[0] + 260 + k * 260},${m[1] + 40} ${m[0] + 200 + k * 220},${m[1] + 140 + k * 40}`} />
      </g>
    );
  });
  // «глухо»: сірі рисочки біля дзвона, коли б'ють, а дзвону немає
  const dull = [6, 98, 116].map((d) =>
    f >= d && f < d + 10 ? (
      <g key={d} stroke="#8a7d6b" strokeWidth={8} strokeLinecap="round" opacity={0.8}>
        <line x1={PIV[0] - 230} y1={PIV[1] + 210} x2={PIV[0] - 270} y2={PIV[1] + 200} />
        <line x1={PIV[0] - 230} y1={PIV[1] + 250} x2={PIV[0] - 275} y2={PIV[1] + 258} />
      </g>
    ) : null,
  );
  const blowLines =
    f >= 86 && f < 104 ? (
      <g stroke="#fbf7ef" strokeWidth={8} strokeLinecap="round" opacity={0.85}>
        {[0, 1, 2].map((i) => {
          const sx = c.x - 130 - (((f - 86) * 8 + i * 40) % 140);
          return <line key={i} x1={sx} y1={c.y - 20 + i * 30} x2={sx - 60} y2={c.y - 10 + i * 34} />;
        })}
      </g>
    ) : null;

  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={1.3} pivot={[540, 1150]}>
        <g transform="translate(-20 -50)">
          <defs>
            <clipPath id="bellInset">
              <circle cx={300} cy={1000} r={150} />
            </clipPath>
          </defs>
          <Hills theme={theme} />
          <Ground theme={theme} flowers={false} tufts={[230, 960]} />
          {/* стійка */}
          <g filter="url(#paper)">
            <rect x={380} y={820} width={30} height={GROUND - 810} fill="#8c5f3d" />
            <rect x={790} y={820} width={30} height={GROUND - 810} fill="#8c5f3d" />
            <rect x={350} y={810} width={500} height={34} rx={8} fill="#b5835a" />
          </g>
          <g transform={`translate(${PIV[0]} ${PIV[1]}) rotate(${a})`} filter="url(#paper)">
            <BellBody f={f} insertOut={fallen ? 1 : insertOut} />
          </g>
          {fallen && (
            <g transform={`translate(${insX} ${insY}) rotate(${lerp(f, [PULL + 12, 356], [a, 80])})`} filter="url(#paper)">
              <rect x={-55} y={-35} width={110} height={70} rx={4} fill="#c69a63" />
              <path d="M-40,-20 L40,-20 M-40,0 L40,0 M-40,20 L40,20" stroke="#a87a45" strokeWidth={5} />
            </g>
          )}
          {dull}
          {rings}
          <ellipse cx={px} cy={GROUND + 6} rx={95 * (1 - jump / 300)} ry={16} fill="#000" opacity={0.12} />
          <Pip theme={theme} pose={pose} />
          {f >= 252 && f < 284 && <Star x={px + 20} y={base - 2 * R - 70} s={1.4 * lerp(f, [252, 260], [0.3, 1])} color={theme.sparkle} />}
          <Cloud theme={theme} x={c.x} y={c.y} face={c.face} scale={0.62} puff={c.face === 'puff' ? 0.5 : 0} />
          {blowLines}
          <FloatHearts f={f} at={520} x={600} y={1040} color={theme.heart} spread={210} />
          {/* обкладинка: збільшений вигляд затиснутого язичка */}
          {isCover && (
            <g>
              <circle cx={300} cy={1000} r={158} fill="#fbf7ef" />
              <g clipPath="url(#bellInset)">
                <rect x={140} y={840} width={320} height={320} fill="#7a5a2a" />
                <g transform={`translate(${300 - 1.3 * 70} ${1000 - 1.3 * 335}) scale(1.3)`}>
                  <BellBody f={0} insertOut={0} />
                </g>
              </g>
              <circle cx={300} cy={1000} r={150} fill="none" stroke="#3b2f2f" strokeWidth={8} />
              <line x1={420} y1={1100} x2={500} y2={1180} stroke="#3b2f2f" strokeWidth={16} strokeLinecap="round" />
            </g>
          )}
        </g>
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DRAFT_BELL.duration} />
      <Sound sfx={sfx} total={DRAFT_BELL.duration} />
    </Frame>
  );
};
