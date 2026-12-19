// ЧЕРНЕТКА pip-029 · The Tangled Scarf · 20 с (600 кадрів)
// Шарф чіпляється вільним кінцем за стовпчики; на тілі Піпа — вільна петля, нічого не затягується.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, wobble} from '../../lib/kit';

export const DSCARF = {id: 'DraftScarf', key: 'pip-029', duration: 600};
export const DSCARF_COVER = {frame: 150, title: 'STUCK SCARF!', sub: 'Pip & Cloud'};

const theme = paper({sky: ['#a9cfe0', '#eef5f8'], hill: '#dfeaf0', ground: '#f6f9fb', groundDark: '#d9e6ed'});
const PA = 380;
const PB = 580;
const POST_H = 150;
const LOOP_Y = GROUND - 95;
const RED = '#d1495b';
const YEL = '#f6c85f';

const caps: Cap[] = [
  {from: 0, to: 60, text: 'Hi, Cloud!'},
  {from: 60, to: 240, text: 'Pulling makes it tighter'},
  {from: 240, to: 420, text: 'Go back the same way'},
  {from: 420, to: 600, text: 'Untangled!'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6], [10, 'twinkle.wav', 0.4], [36, 'step.wav', 0.5], [44, 'boing.wav', 0.6],
  [70, 'rustle.wav', 0.5], [100, 'rustle.wav', 0.5], [130, 'rustle.wav', 0.6], [160, 'thud.wav', 0.4], [200, 'sad.wav', 0.5],
  [240, 'whoosh.wav', 0.6], [262, 'pop.wav', 0.5], [280, 'step.wav', 0.5], [300, 'step.wav', 0.5], [318, 'pop.wav', 0.6], [330, 'step.wav', 0.5], [352, 'step.wav', 0.5], [368, 'pop.wav', 0.6],
  [420, 'rustle.wav', 0.5], [440, 'pop.wav', 0.5], [470, 'step.wav', 0.5], [490, 'step.wav', 0.5], [510, 'step.wav', 0.5], [540, 'chime.wav', 0.6], [548, 'twinkle.wav', 0.5],
];

const pipX = (f: number) => {
  if (f < 36) return 800;
  if (f < 50) return 800 + lerp(f, [36, 42], [0, 50]) - lerp(f, [42, 50], [0, 40], Easing.out(Easing.back(3)));
  if (f < 260) return 810 + (f >= 60 && f < 200 ? Math.sin(f / 3) * 4 : 0);
  if (f < 380) return lerp(f, [260, 380], [810, 240], Easing.inOut(Easing.sin));
  if (f < 460) return 240;
  if (f < 530) return lerp(f, [460, 530], [240, 700], Easing.inOut(Easing.sin));
  return 700;
};

const pipPose = (f: number, x: number): PipPose => {
  let mood: PipPose['mood'] = 'happy';
  let lean = 0;
  let look: [number, number] = [12, -10];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.waveR(f);
  if (f >= 42 && f < 60) {
    mood = 'surprised';
    look = [-14, 4];
    arms = ARMS.down;
  } else if (f >= 60 && f < 200) {
    mood = 'determined';
    lean = 16;
    look = [12, 0];
    arms = {armL: [R + 20, -R * 0.7], armR: [R + 50, -R * 0.9]};
  } else if (f >= 200 && f < 250) {
    mood = 'sad';
    look = [-12, 8];
    arms = ARMS.down;
  } else if (f >= 250 && f < 380) {
    mood = 'wow';
    look = [-14, -6];
    arms = ARMS.down;
  } else if (f >= 380 && f < 460) {
    mood = 'proud';
    look = [6, -6];
    arms = f < 440 ? {armL: [-60, -R * 0.6], armR: [60, -R * 0.6]} : ARMS.down;
  } else if (f >= 460 && f < 530) {
    mood = 'happy';
    look = [14, -6];
    arms = ARMS.down;
  } else if (f >= 530) {
    mood = 'joy';
    arms = f < 560 ? ARMS.waveR(f) : ARMS.up;
  }
  const walking = (f >= 260 && f < 380) || (f >= 460 && f < 530);
  const air = (walking ? Math.abs(Math.sin(f / 4)) * 18 : 0) + hop(f, 544, 562, 70);
  const sq = squash(f, 44, 0.2) + squash(f, 543, 0.16) + squash(f, 563, 0.18);
  const br = wobble(f);
  return {x, base: GROUND - air, lean, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [20, 230, 500].some((b) => f >= b && f < b + 4), ...arms};
};

const Post: React.FC<{x: number; shake: number}> = ({x, shake}) => (
  <g transform={`translate(${x + shake} ${GROUND})`} filter="url(#paper)">
    <path d={`M-24,0 L-24,${-POST_H + 20} Q0,${-POST_H - 12} 24,${-POST_H + 20} L24,0 Z`} fill="#b07a55" />
    <rect x={-24} y={-POST_H + 40} width={48} height={12} fill="#9b6b4a" />
  </g>
);

// петля шарфа навколо стовпчика: задня й передня половини
const Loop: React.FC<{x: number; rx: number; half: 'back' | 'front'; o: number}> = ({x, rx, half, o}) => {
  const d = half === 'back' ? `M${x - rx},${LOOP_Y} A${rx},26 0 0 1 ${x + rx},${LOOP_Y}` : `M${x - rx},${LOOP_Y} A${rx},26 0 0 0 ${x + rx},${LOOP_Y}`;
  return (
    <g opacity={o}>
      <path d={d} stroke={RED} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={d} stroke={YEL} strokeWidth={30} fill="none" strokeDasharray="22 22" opacity={half === 'back' ? 0.7 : 1} />
    </g>
  );
};

export const DraftScarf: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const x = pipX(f);
  const pose = pipPose(f, x);
  const tight = lerp(f, [70, 180], [0, 1]);
  const rx = 52 - tight * 22;
  const loopB = x > PB + 20 || f < 260 ? 1 : 0;
  const loopA = x > PA + 20 || f < 260 ? 1 : 0;
  const shake = f >= 70 && f < 190 ? Math.sin(f) * 3 * tight : 0;
  // хмарка: стоїть праворуч; 240–380 летить ліворуч і тримає вільний кінець; потім показує обхід
  const cEnter = springAt(f, 0, {damping: 16});
  let cx = 1020 - cEnter * 160;
  let cy = 820 + Math.sin(f / 9) * 8;
  if (f >= 240 && f < 460) {
    const k = lerp(f, [240, 270], [0, 1]);
    cx = 880 - k * 640;
    cy = 820 + k * 330 + Math.sin(f / 9) * 6;
  } else if (f >= 460) {
    const k = lerp(f, [460, 530], [0, 1]);
    cx = 240 + k * 600;
    cy = 1150 - Math.sin(k * Math.PI) * 330 - k * 230 + Math.sin(f / 9) * 6;
  }
  // вільний кінець шарфа: лежить біля x=150, з 262 — підвішений під хмаркою
  const tailUp = f >= 262 && f < 440;
  const tailEnd: [number, number] = tailUp ? [cx, cy + 70] : [150, GROUND - 10];
  // довжина хвоста після підгортання (440+) — короткий
  const tucked = f >= 420;
  // шлях шарфа від Піпа до кінця через активні петлі
  const neck: [number, number] = [x - R * 0.85, pose.base - 52];
  const pts: Array<[number, number]> = [neck];
  if (!tucked) {
    if (loopB) pts.push([PB + rx, LOOP_Y], [PB - rx, LOOP_Y]);
    if (loopA) pts.push([PA + rx, LOOP_Y], [PA - rx, LOOP_Y]);
    pts.push(tailEnd);
  }
  const pathD = pts.length > 1 ? `M${pts[0][0]},${pts[0][1]} ` + pts.slice(1).map(([px, py]) => `L${px},${py}`).join(' ') : '';
  const zoom = 1.22 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        {loopB > 0 && !tucked && <Loop x={PB} rx={rx} half="back" o={1} />}
        {loopA > 0 && !tucked && <Loop x={PA} rx={rx} half="back" o={1} />}
        <Post x={PA} shake={shake} />
        <Post x={PB} shake={-shake} />
        {pathD && (
          <g>
            <path d={pathD} stroke={RED} strokeWidth={30} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={pathD} stroke={YEL} strokeWidth={30} fill="none" strokeDasharray="22 22" strokeLinejoin="round" />
          </g>
        )}
        {loopB > 0 && !tucked && <Loop x={PB} rx={rx} half="front" o={1} />}
        {loopA > 0 && !tucked && <Loop x={PA} rx={rx} half="front" o={1} />}
        <Burst f={f} at={318} x={PB} y={LOOP_Y} color={YEL} n={6} dist={120} />
        <Burst f={f} at={368} x={PA} y={LOOP_Y} color={YEL} n={6} dist={120} />
        <Pip theme={theme} pose={pose} />
        {/* вільна петля шарфа на Піпі (не затягується) + підгорнуті кінці */}
        <g transform={`translate(${x} ${pose.base})`}>
          <path d={`M${-R * 0.9},-58 Q0,-14 ${R * 0.9},-58`} stroke={RED} strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d={`M${-R * 0.9},-58 Q0,-14 ${R * 0.9},-58`} stroke={YEL} strokeWidth={30} fill="none" strokeDasharray="22 22" />
          {tucked && (
            <g>
              <path d={`M${R * 0.55},-40 L${R * 0.75},${10 - lerp(f, [420, 440], [0, 30])}`} stroke={RED} strokeWidth={26} strokeLinecap="round" />
              <path d={`M${R * 0.35},-36 L${R * 0.45},${16 - lerp(f, [420, 440], [0, 30])}`} stroke={YEL} strokeWidth={26} strokeLinecap="round" />
            </g>
          )}
        </g>
        <Cloud theme={theme} x={cx} y={cy} scale={0.72} face={f >= 240 && f < 460 ? 'happy' : f >= 530 ? 'wink' : 'smile'} />
        <FloatHearts f={f} at={548} x={(x + cx) / 2} y={GROUND - 420} color={theme.heart} spread={140} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={DSCARF.duration} />
      <Sound sfx={sfx} total={DSCARF.duration} />
    </Frame>
  );
};
