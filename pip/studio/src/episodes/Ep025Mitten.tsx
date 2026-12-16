// pip-025 · The Mitten Door · 20 с (600 кадрів)
// У рукавичці на снігу живе мишеня. Вітер зачиняє дверцята, ґудзик-підпірка котиться геть,
// Хмарка ловить його сніжком; Піп робить з ґудзика дзвоник і пришиває петельку, щоб мишеня відчиняло зсередини.
import React from 'react';
import {Easing, random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, CloudFace, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, wobble} from '../lib/kit';

export const EP025 = {id: 'Pip025', key: 'pip-025', duration: 600};
export const COVER025 = {frame: 506, title: 'TINY DOOR!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#a9cfe0', '#eef5f8'], hill: '#dfeaf0', ground: '#f6f9fb', groundDark: '#d9e6ed'});

const caps: Cap[] = [
  {from: 0, to: 60, text: 'A tiny door!'},
  {from: 60, to: 240, text: 'Stay open, little door!'},
  {from: 240, to: 420, text: 'A friend can help'},
  {from: 420, to: 600, text: 'Tea time!'},
];
const steps = (a: number, b: number, vol = 0.4) => Array.from({length: Math.floor((b - a) / 9)}, (_, i) => [a + i * 9, 'step.wav', vol] as Sfx);
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [6, 'pluck.wav', 0.5],
  [16, 'chirp.wav', 0.5],
  [36, 'whoosh.wav', 0.7],
  [44, 'thud.wav', 0.7],
  [50, 'tick.wav', 0.7],
  [55, 'tick.wav', 0.7],
  [60, 'pop.wav', 0.5],
  ...steps(62, 90),
  [92, 'pat.wav', 0.5],
  [100, 'pluck.wav', 0.6],
  [114, 'chirp.wav', 0.6],
  [132, 'pat.wav', 0.7],
  [160, 'whoosh.wav', 0.8],
  [172, 'boing.wav', 0.6],
  [176, 'thud.wav', 0.7],
  [178, 'rustle.wav', 0.4],
  [192, 'tick.wav', 0.6],
  [198, 'tick.wav', 0.6],
  [210, 'sad.wav', 0.45],
  [240, 'pop.wav', 0.6],
  [244, 'whoosh.wav', 0.4],
  [262, 'puff.wav', 0.7],
  [280, 'thud.wav', 0.5],
  [286, 'whoosh.wav', 0.6],
  [322, 'pop.wav', 0.8],
  [324, 'twinkle.wav', 0.5],
  [352, 'pat.wav', 0.7],
  [366, 'chime.wav', 0.6],
  [380, 'pat.wav', 0.6],
  [392, 'pat.wav', 0.6],
  [404, 'pat.wav', 0.6],
  [408, 'pluck.wav', 0.5],
  [420, 'pop.wav', 0.6],
  [446, 'pluck.wav', 0.6],
  [462, 'chirp.wav', 0.6],
  [490, 'chime.wav', 0.7],
  [494, 'boing.wav', 0.4],
  [502, 'twinkle.wav', 0.5],
  [512, 'boing.wav', 0.5],
  [532, 'pop.wav', 0.5],
  [566, 'twinkle.wav', 0.5],
  [570, 'chime.wav', 0.4],
];

// ---------- геометрія ----------
const MX = 470; // центр рукавички
const DOOR = {x: 430, w: 72, h: 104, bottom: GROUND - 12}; // завіса зліва
const KNOB: [number, number] = [DOOR.x + DOOR.w - 12, DOOR.bottom - 52];
const BELL: [number, number] = [545, GROUND - 98];
const WEDGE: [number, number] = [DOOR.x - DOOR.w * 0.75 + 4, GROUND - 24];

// 1 — зачинені, -0.75 — відчинені (панель повертається на завісі вліво)
const doorScale = (f: number) => {
  if (f < 6) return 1;
  if (f < 44) return 1 - lerp(f, [6, 14], [0, 1.75], Easing.out(Easing.cubic)) + lerp(f, [40, 44], [0, 1.75], Easing.in(Easing.cubic));
  if (f < 96) return 1 + (f < 60 && f >= 50 ? Math.sin(f * 1.6) * 0.04 : 0);
  if (f < 176) return 1 - lerp(f, [96, 110], [0, 1.75], Easing.out(Easing.cubic)) + lerp(f, [172, 176], [0, 1.75], Easing.in(Easing.cubic));
  if (f < 446) return 1 + (f >= 190 && f < 204 ? Math.sin(f * 1.6) * 0.04 : 0);
  return 1 - lerp(f, [446, 462], [0, 1.75], Easing.out(Easing.cubic));
};

// ---------- Піп ----------
const pipX = (f: number) => 760 - lerp(f, [60, 90], [0, 100]) - lerp(f, [112, 122], [0, 50]) + lerp(f, [138, 156], [0, 90]) - lerp(f, [326, 344], [0, 40]) + lerp(f, [420, 440], [0, 30]);
const pipPose = (f: number): PipPose => {
  const x = pipX(f);
  const walking = (f >= 60 && f < 90) || (f >= 138 && f < 156) || (f >= 326 && f < 344) || (f >= 420 && f < 440);
  const air = (walking ? Math.abs(Math.sin(f / 4.5)) * 14 : 0) + hop(f, 506, 524, 110) + hop(f, 574, 590, 50);
  const sq = squash(f, 44, 0.12) + squash(f, 176, 0.15) + squash(f, 505, 0.18) + squash(f, 525, 0.22);
  const br = wobble(f);
  const base = GROUND - air;
  const rel = (p: [number, number]): [number, number] => [p[0] - x, p[1] - base];
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [-12, -2];
  let armL = ARMS.down.armL;
  let armR = ARMS.down.armR;
  let lean = 0;
  if (f < 14) mood = 'surprised';
  else if (f < 40) {
    mood = 'wow';
    armR = ARMS.waveR(f).armR;
  } else if (f < 60) {
    mood = 'scared';
    look = [-14, 0];
  } else if (f < 90) {
    mood = 'determined';
  } else if (f < 112) {
    mood = 'determined';
    armL = f < 96 ? rel([KNOB[0], KNOB[1]]) : rel([DOOR.x + (KNOB[0] - DOOR.x) * doorScale(f), KNOB[1]]);
    armR = [104, -120]; // ґудзик у правій руці
    lean = -6;
  } else if (f < 138) {
    mood = 'happy';
    look = [-14, 8];
    lean = -8;
    armL = f < 132 ? rel([WEDGE[0] + lerp(f, [112, 132], [80, 0]), WEDGE[1] - lerp(f, [112, 132], [80, 0])]) : rel(WEDGE);
  } else if (f < 176) {
    mood = 'proud';
  } else if (f < 192) {
    mood = 'surprised';
    look = [-14, 4];
  } else if (f < 244) {
    mood = 'sad';
    look = [-14, 10];
    armL = ARMS.front.armL;
    armR = ARMS.front.armR;
  } else if (f < 322) {
    mood = 'wow';
    look = [-14, -10];
  } else if (f < 352) {
    mood = 'determined';
    look = [-12, 6];
    armL = f < 336 ? rel([590, GROUND - 40]) : rel([BELL[0] + lerp(f, [336, 352], [-10, 0]), BELL[1] + lerp(f, [336, 352], [60, 0])]);
  } else if (f < 372) {
    mood = f >= 366 ? 'joy' : 'happy';
    armL = f < 362 ? rel(BELL) : ARMS.down.armL;
  } else if (f < 412) {
    mood = 'determined';
    look = [-12, 4];
    // шиє петельку: голка туди-сюди біля краю дверцят
    const st = Math.sin(((f - 372) / 12) * Math.PI);
    armL = rel([DOOR.x + DOOR.w + 4 + st * 18, DOOR.bottom - 50 - st * 8]);
  } else if (f < 446) {
    mood = 'happy';
  } else if (f < 490) {
    mood = 'wow';
    look = [-14, 6];
  } else if (f < 530) {
    mood = 'joy';
    armL = ARMS.up.armL;
    armR = ARMS.up.armR;
  } else {
    mood = 'happy';
    look = [-12, 8];
    armL = ARMS.front.armL; // тримає горнятко
  }
  return {x, base, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, lean, mood, look, armL, armR, blink: [30, 226, 430, 560].some((b) => f >= b && f < b + 4)};
};

// ---------- ґудзик ----------
const buttonState = (f: number, p: PipPose): {x: number; y: number; rot: number; show: boolean; inSnow?: number} => {
  const start: [number, number] = [652, GROUND - 22];
  if (f < 92) return {x: start[0], y: start[1], rot: 0, show: true};
  if (f < 128) {
    const h = p.armR ?? ARMS.down.armR;
    if (f < 112) return {x: p.x + h[0], y: p.base + h[1], rot: 0, show: true};
    const l = p.armL ?? ARMS.down.armL;
    return {x: p.x + l[0], y: p.base + l[1], rot: 0, show: true};
  }
  if (f < 172) return {x: WEDGE[0], y: WEDGE[1] + (f >= 164 ? Math.sin(f * 2) * 2 : 0), rot: f >= 164 ? Math.sin(f * 2) * 10 : 0, show: true};
  if (f < 280) {
    // котиться вліво, сповільнюється
    const k = lerp(f, [172, 270], [0, 1], Easing.out(Easing.quad));
    const x = WEDGE[0] + (150 - WEDGE[0]) * k;
    return {x, y: WEDGE[1] - hop(f, 172, 184, 40), rot: (x - WEDGE[0]) * 2.4, show: true};
  }
  if (f < 322) {
    // у сніжку котиться назад до Піпа
    const k = lerp(f, [286, 320], [0, 1], Easing.out(Easing.cubic));
    const x = 150 + (590 - 150) * k;
    return {x, y: GROUND - 24, rot: (x - 150) * 1.4, show: true, inSnow: 1};
  }
  if (f < 336) return {x: 590, y: GROUND - 24, rot: 0, show: true};
  if (f < 352) {
    const l = p.armL ?? ARMS.down.armL;
    return {x: p.x + l[0], y: p.base + l[1], rot: 0, show: true};
  }
  return {x: BELL[0], y: BELL[1] + (f >= 362 && f < 368 ? 4 : f >= 486 && f < 494 ? 4 : 0), rot: 0, show: true};
};

const Button: React.FC<{x: number; y: number; rot: number; ring?: number}> = ({x, y, rot, ring = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <g filter="url(#paper)">
      <circle r={24} fill="#4f8fc0" />
      <circle r={17} fill="#6aa7c9" />
    </g>
    {[
      [-6, -6],
      [6, -6],
      [-6, 6],
      [6, 6],
    ].map(([a, b], i) => (
      <circle key={i} cx={a} cy={b} r={3.5} fill="#2f5f86" />
    ))}
    {ring > 0 &&
      [-1, 1].map((k) => <path key={k} d={`M${k * 34},-14 q${k * 10},14 0,28`} stroke="#f6c85f" strokeWidth={5} fill="none" strokeLinecap="round" opacity={ring} />)}
  </g>
);

// ---------- мишеня ----------
const Mouse: React.FC<{x: number; y: number; s?: number; wave?: number; cup?: boolean; f: number; pullLoop?: boolean}> = ({x, y, s = 1, wave = 0, cup, f, pullLoop}) => {
  const gray = '#9aa3ad';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M18,-10 q34,4 30,-22 q-2,-14 -14,-10" stroke={gray} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g filter="url(#paper)">
        <ellipse cx={0} cy={-22} rx={22} ry={24} fill={gray} />
        <circle cx={-18} cy={-80} r={14} fill={gray} />
        <circle cx={18} cy={-80} r={14} fill={gray} />
        <circle cx={0} cy={-56} r={25} fill={gray} />
      </g>
      <ellipse cx={0} cy={-18} rx={13} ry={15} fill="#dfe4e8" />
      <circle cx={-18} cy={-80} r={7} fill="#f2b8c0" />
      <circle cx={18} cy={-80} r={7} fill="#f2b8c0" />
      <circle cx={-9} cy={-60} r={4} fill="#3a2e2a" />
      <circle cx={9} cy={-60} r={4} fill="#3a2e2a" />
      <circle cx={0} cy={-48} r={5} fill="#e56b8a" />
      <g stroke="#3a2e2a" strokeWidth={2} opacity={0.6}>
        <line x1={6} y1={-47} x2={30} y2={-52} />
        <line x1={6} y1={-45} x2={30} y2={-42} />
        <line x1={-6} y1={-47} x2={-30} y2={-52} />
        <line x1={-6} y1={-45} x2={-30} y2={-42} />
      </g>
      <path d="M-6,-38 Q0,-34 6,-38" stroke="#3a2e2a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {/* лапка: махає або тягне петельку */}
      <line x1={14} y1={-28} x2={pullLoop ? 34 : 26 + Math.sin(f / 2) * 6 * wave} y2={pullLoop ? -34 : -40 - 14 * wave} stroke={gray} strokeWidth={8} strokeLinecap="round" />
      {cup && (
        <g transform="translate(-30 -26)">
          <g filter="url(#paper)">
            <path d="M-12,-12 L12,-12 L9,8 L-9,8 Z" fill="#fbf7ef" />
            <path d="M12,-6 q9,2 0,10" stroke="#fbf7ef" strokeWidth={4} fill="none" />
          </g>
          <path d={`M-4,-18 q-5,-8 0,-14 q5,-6 0,-12`} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.7 + Math.sin(f / 5) * 0.3} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// ---------- рукавичка ----------
const Mitten: React.FC<{f: number; mouse: React.ReactNode; loop: number}> = ({f, mouse, loop}) => {
  const ds = doorScale(f);
  const red = '#d1495b';
  const dTop = DOOR.bottom - DOOR.h;
  const arch = (x: number, w: number) => `M${x},${DOOR.bottom} L${x},${dTop + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${dTop + w / 2} L${x + w},${DOOR.bottom} Z`;
  return (
    <g>
      <ellipse cx={MX} cy={GROUND + 8} rx={260} ry={18} fill="#000" opacity={0.1} />
      <g filter="url(#paper)">
        <ellipse cx={560} cy={GROUND - 222} rx={58} ry={72} fill={red} transform={`rotate(28 560 ${GROUND - 222})`} />
        <ellipse cx={MX} cy={GROUND - 118} rx={232} ry={124} fill={red} />
        <rect x={208} y={GROUND - 232} width={70} height={232} rx={22} fill="#fbf7ef" />
      </g>
      {/* в'язаний візерунок */}
      {[0, 1].map((r) => (
        <path
          key={r}
          d={`M${300},${GROUND - 170 + r * 120} ${Array.from({length: 9}, (_, i) => `L${310 + i * 40},${GROUND - (i % 2 ? 182 : 162) + r * 120}`).join(' ')}`}
          stroke="#e8798a"
          strokeWidth={6}
          fill="none"
          strokeLinejoin="round"
          opacity={0.8}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={222 + i * 20} y1={GROUND - 220} x2={222 + i * 20} y2={GROUND - 12} stroke="#e8e0d0" strokeWidth={5} />
      ))}
      {/* прохід */}
      <path d={arch(DOOR.x, DOOR.w)} fill="#3a2e2a" />
      <clipPath id="doorway">
        <path d={arch(DOOR.x, DOOR.w)} />
      </clipPath>
      <g clipPath="url(#doorway)">{mouse}</g>
      {/* дверцята на завісі зліва */}
      <g transform={`translate(${DOOR.x} 0) scale(${ds} 1) translate(${-DOOR.x} 0)`}>
        <g filter="url(#paper)">
          <path d={arch(DOOR.x, DOOR.w)} fill={ds > 0 ? '#9b6b4a' : '#86593c'} />
        </g>
        <line x1={DOOR.x + DOOR.w / 2} y1={dTop + 14} x2={DOOR.x + DOOR.w / 2} y2={DOOR.bottom - 4} stroke="#7c5236" strokeWidth={3} />
        {ds > 0 && <circle cx={KNOB[0]} cy={KNOB[1]} r={7} fill="#f6c85f" />}
        {loop > 0 && (
          <path
            d={`M${DOOR.x + DOOR.w - 2},${DOOR.bottom - 64} q${26 * loop},6 ${22 * loop},${26 * loop} q-6,12 -22,4`}
            stroke="#f6c85f"
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

const Snowfall: React.FC<{f: number}> = ({f}) => (
  <g opacity={0.8}>
    {Array.from({length: 22}, (_, i) => {
      const x = random(`mx${i}`) * 1080 + Math.sin(f / 14 + i) * 14;
      const y = 560 + ((f * (1.6 + random(`mv${i}`)) + random(`my${i}`) * 1000) % 1000);
      return <circle key={i} cx={x} cy={y} r={5 + random(`mr${i}`) * 4} fill="#ffffff" />;
    })}
  </g>
);

const Gust: React.FC<{f: number; at: number}> = ({f, at}) => {
  if (f < at || f > at + 24) return null;
  return (
    <g stroke="#ffffff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={lerp(f, [at, at + 5], [0, 0.9]) * lerp(f, [at + 16, at + 24], [1, 0])}>
      {[0, 1, 2].map((i) => {
        const x = 80 + (f - at) * 30 + i * 90;
        const y = GROUND - 260 + i * 70;
        return <path key={i} d={`M${x - 110},${y} Q${x - 50},${y - 26} ${x},${y} T${x + 80},${y - 8}`} />;
      })}
    </g>
  );
};

export const Ep025Mitten: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const btn = buttonState(f, pose);
  const loop = lerp(f, [380, 408], [0, 1]);
  // мишеня: визирає з проходу, наприкінці виходить
  const dx = DOOR.x + DOOR.w / 2;
  let mouseIn: React.ReactNode = null;
  let mouseOut: React.ReactNode = null;
  if (f >= 10 && f < 44) mouseIn = <Mouse x={dx} y={DOOR.bottom + 8 - lerp(f, [10, 18], [-40, 0])} f={f} wave={f >= 18 ? 1 : 0} />;
  if (f >= 110 && f < 176) mouseIn = <Mouse x={dx} y={DOOR.bottom + 8 - lerp(f, [110, 118], [-40, 0])} f={f} wave={f >= 118 && f < 150 ? 1 : 0} />;
  if (f >= 446 && f < 466) mouseIn = <Mouse x={dx + 6} y={DOOR.bottom + 8} f={f} pullLoop />;
  if (f >= 466) {
    const mx = dx + lerp(f, [466, 484], [0, 80]);
    const my = GROUND + 2 - hop(f, 484, 496, 64) - (f >= 466 && f < 484 ? Math.abs(Math.sin(f / 3)) * 8 : 0);
    mouseOut = <Mouse x={mx} y={my} s={1.05} f={f} cup={f >= 500} wave={f >= 500 && f < 520 ? 1 : 0} />;
  }
  // Хмарка
  const enter = springAt(f, 240, {damping: 14});
  const cx = -300 + enter * 620 + (f >= 420 ? lerp(f, [420, 470], [0, 120]) : 0);
  const cy = 1090 + Math.sin(f / 9) * 10;
  const cface: CloudFace = f >= 256 && f < 300 ? 'puff' : f >= 560 ? 'wink' : f >= 486 ? 'happy' : 'smile';
  // сніжок від Хмарки
  let snowball: {x: number; y: number; r: number} | null = null;
  if (f >= 262 && f < 280) {
    const k = lerp(f, [262, 280], [0, 1], Easing.in(Easing.quad));
    snowball = {x: cx + 60 + (btn.x - cx - 60) * k, y: cy + 60 + (btn.y - cy - 60) * k, r: 26 + 14 * k};
  } else if (btn.inSnow) snowball = {x: btn.x, y: GROUND - 40, r: 40 + lerp(f, [286, 320], [0, 6])};
  const zoom = 1.3 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[500, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <Mitten f={f} mouse={mouseIn} loop={loop} />
        <Gust f={f} at={34} />
        <Gust f={f} at={158} />
        {btn.show && !(btn.inSnow && f >= 280) && <Button x={btn.x} y={btn.y} rot={btn.rot} ring={(f >= 362 && f < 380) || (f >= 486 && f < 506) ? 1 : 0} />}
        {snowball && (
          <g filter="url(#paper)">
            <circle cx={snowball.x} cy={snowball.y} r={snowball.r} fill="#ffffff" />
          </g>
        )}
        {mouseOut}
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {f >= 532 && (
          <g transform={`translate(${pose.x + (pose.armL ?? ARMS.front.armL)[0]} ${pose.base + (pose.armL ?? ARMS.front.armL)[1] - 18})`}>
            <g filter="url(#paper)">
              <path d="M-18,-18 L18,-18 L14,12 L-14,12 Z" fill="#fbf7ef" />
            </g>
            <path d={`M-4,-26 q-6,-10 0,-18 q6,-8 0,-16`} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7 + Math.sin(f / 5) * 0.3} />
          </g>
        )}
        <Cloud theme={theme} x={cx} y={cy} face={cface} puff={f >= 256 && f < 300 ? 1 : 0} />
        <Burst f={f} at={322} x={590} y={GROUND - 60} color="#ffffff" n={7} dist={130} />
        <Burst f={f} at={490} x={BELL[0]} y={BELL[1]} color={theme.sparkle} n={6} dist={110} />
        <FloatHearts f={f} at={512} x={(pose.x + 600) / 2} y={GROUND - 380} color={theme.heart} spread={150} />
        <Snowfall f={f} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP025.duration} />
      <Sound sfx={sfx} total={EP025.duration} />
    </Frame>
  );
};
