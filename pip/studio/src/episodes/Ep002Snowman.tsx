// pip-002 · The Snowman · 20 с (600 кадрів)
import React from 'react';
import {interpolateColors, random, useCurrentFrame} from 'remotion';
import {ARMS, Burst, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, Sfx, Sound, springAt, squash, Stage, Sun, wobble} from '../lib/kit';
import {Theme} from '../themes';

export const EP002 = {id: 'Pip002', key: 'pip-002', duration: 600};

const theme = paper({
  sky: ['#a9cfe0', '#eef5f8'],
  hill: '#dfeaf0',
  ground: '#f6f9fb',
  groundDark: '#d9e6ed',
});

const SX = 720; // сніговик
const caps: Cap[] = [
  {from: 0, to: 80, text: 'Pip made a friend'},
  {from: 80, to: 240, text: 'Oh no, the sun!'},
  {from: 240, to: 420, text: 'A friend can help'},
  {from: 420, to: 600, text: 'Stay cool, buddy'},
];
const sfx: Sfx[] = [
  [2, 'pop.wav', 0.6],
  [24, 'whoosh.wav', 0.3],
  [38, 'pop.wav', 0.7],
  [80, 'pop.wav', 0.6],
  [96, 'chime.wav', 0.25],
  [120, 'drip.wav', 0.6],
  [138, 'drip.wav', 0.6],
  [152, 'sad.wav', 0.5],
  [160, 'drip.wav', 0.6],
  [172, 'thud.wav', 0.4],
  [185, 'drip.wav', 0.6],
  [205, 'drip.wav', 0.6],
  [240, 'whoosh.wav', 0.7],
  [242, 'pop.wav', 0.5],
  [285, 'twinkle.wav', 0.6],
  [302, 'pat.wav', 0.8],
  [318, 'pat.wav', 0.8],
  [334, 'pat.wav', 0.8],
  [345, 'twinkle.wav', 0.5],
  [352, 'pat.wav', 0.8],
  [368, 'pat.wav', 0.8],
  [392, 'pop.wav', 0.8],
  [394, 'chime.wav', 0.6],
  [420, 'pop.wav', 0.6],
  [425, 'whoosh.wav', 0.4],
  [540, 'twinkle.wav', 0.6],
  [548, 'boing.wav', 0.5],
  [552, 'chime.wav', 0.5],
];

// ---------- сніговик ----------
const snowState = (f: number) => {
  const melt = (a: number, b: number) => 1 - lerp(f, [a, b], [0, 1]);
  let top = melt(115, 175);
  let bottom = melt(140, 225);
  if (f >= 300) bottom = springAt(f, 300, {damping: 14}, 45);
  if (f >= 345) top = springAt(f, 345, {damping: 14}, 35);
  if (f < 300 && f >= 225) bottom = 0;
  return {top, bottom};
};

const carrotPos = (f: number, pip: PipPose): {x: number; y: number; rot: number; on: boolean} => {
  const {top, bottom} = snowState(f);
  const face = {x: SX + 6, y: GROUND - 230 * bottom - 75 * top + 4};
  const hand = {x: pip.x + 140, y: pip.base - 60};
  const ground = {x: SX + 70, y: GROUND - 6};
  if (f < 22) return {...hand, rot: -20, on: false};
  if (f < 38) {
    const k = lerp(f, [22, 38], [0, 1]);
    return {x: hand.x + (face.x - hand.x) * k, y: hand.y + (face.y - hand.y) * k - Math.sin(k * Math.PI) * 120, rot: -20 + 20 * k, on: false};
  }
  if (f < 168) return {...face, rot: 0, on: true};
  if (f < 380) {
    const k = lerp(f, [168, 180], [0, 1]);
    return {x: face.x + (ground.x - face.x) * k, y: face.y + (ground.y - face.y) * k, rot: 30 * k, on: false};
  }
  const k = lerp(f, [380, 392], [0, 1]);
  return {x: ground.x + (face.x - ground.x) * k, y: ground.y + (face.y - ground.y) * k - Math.sin(k * Math.PI) * 110, rot: 30 - 30 * k, on: k >= 1};
};

const Carrot: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#paper)">
    <path d="M0,-11 L70,0 L0,11 Z" fill="#f08a3c" />
    <path d="M18,-6 L22,4 M36,-4 L39,3" stroke="#c96a26" strokeWidth={3} />
  </g>
);

const Snowman: React.FC<{t: Theme; f: number}> = ({t, f}) => {
  const {top, bottom} = snowState(f);
  const wink = f >= 540 && f < 562;
  const puddle = Math.max(0, 1 - Math.min(top * 0.5 + bottom * 0.7, 1));
  const by = GROUND - 115 * bottom;
  const ty = GROUND - 230 * bottom - 75 * top - 2;
  const coal = '#3a2e2a';
  return (
    <g>
      {puddle > 0.02 && (
        <g filter="url(#paper)">
          <ellipse cx={SX} cy={GROUND + 6} rx={70 + 120 * puddle} ry={14 + 16 * puddle} fill="#bfdbe8" />
        </g>
      )}
      {bottom > 0.03 && (
        <g filter="url(#paper)">
          {/* руки-гілочки */}
          <g opacity={bottom}>
            <path d={`M${SX - 100},${by - 40} L${SX - 190},${by - 110} M${SX - 160},${by - 88} L${SX - 175},${by - 125}`} stroke="#8a5a3b" strokeWidth={10} strokeLinecap="round" />
            <path d={`M${SX + 100},${by - 40} L${SX + 190},${by - 120} M${SX + 160},${by - 94} L${SX + 185},${by - 92}`} stroke="#8a5a3b" strokeWidth={10} strokeLinecap="round" />
          </g>
          <ellipse cx={SX} cy={by} rx={125 * (1 + (1 - bottom) * 0.35)} ry={115 * bottom} fill="#ffffff" />
          {/* ґудзики */}
          {bottom > 0.6 && [0, 1].map((k) => <circle key={k} cx={SX} cy={by - 30 + k * 50} r={10} fill={coal} />)}
        </g>
      )}
      {top > 0.05 && bottom > 0.3 && (
        <g filter="url(#paper)">
          <ellipse cx={SX} cy={ty} rx={80 * (1 + (1 - top) * 0.25)} ry={78 * top} fill="#ffffff" />
          {/* шарф */}
          <path d={`M${SX - 80},${ty + 66 * top} Q${SX},${ty + 86 * top} ${SX + 80},${ty + 66 * top} L${SX + 82},${ty + 86 * top} Q${SX},${ty + 106 * top} ${SX - 82},${ty + 86 * top} Z`} fill="#d1495b" />
          <path d={`M${SX + 40},${ty + 90 * top} L${SX + 55},${ty + 160 * top} L${SX + 80},${ty + 150 * top} L${SX + 62},${ty + 88 * top} Z`} fill="#b83a4b" />
        </g>
      )}
      {top > 0.5 && bottom > 0.5 && (
        <g>
          <circle cx={SX - 26} cy={ty - 18} r={9} fill={coal} />
          {wink ? <path d={`M${SX + 16},${ty - 18} Q${SX + 26},${ty - 28} ${SX + 36},${ty - 18}`} stroke={coal} strokeWidth={6} fill="none" strokeLinecap="round" /> : <circle cx={SX + 26} cy={ty - 18} r={9} fill={coal} />}
          {[-30, -15, 0, 15, 30].map((dx, i) => (
            <circle key={i} cx={SX + dx} cy={ty + 30 - Math.cos((dx / 30) * 1.1) * 8} r={5} fill={coal} />
          ))}
        </g>
      )}
      {/* шарф лежить у калюжі */}
      {(bottom <= 0.3 || top <= 0.05) && f > 150 && f < 360 && (
        <path filter="url(#paper)" d={`M${SX - 90},${GROUND - 4} Q${SX - 20},${GROUND - 20} ${SX + 30},${GROUND - 4} L${SX + 30},${GROUND + 10} Q${SX - 20},${GROUND - 4} ${SX - 90},${GROUND + 10} Z`} fill="#d1495b" />
      )}
      {t && null}
    </g>
  );
};

const Snowflakes: React.FC<{f: number}> = ({f}) => {
  if (f < 285 || f > 405) return null;
  const o = lerp(f, [285, 295], [0, 1]) * lerp(f, [390, 405], [1, 0]);
  return (
    <g opacity={o}>
      {Array.from({length: 34}, (_, i) => {
        const x = 560 + random(`sx${i}`) * 320 + Math.sin(f / 10 + i) * 16;
        const y = 800 + (((f - 285) * (5 + random(`sv${i}`) * 3) + random(`sy${i}`) * 760) % 720);
        const r = 8 + random(`sr${i}`) * 6;
        return <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" stroke="#b8cbd6" strokeWidth={2} />;
      })}
    </g>
  );
};

const pipPose = (f: number): PipPose => {
  const x = 330 + lerp(f, [288, 304], [0, 130]);
  const air = hop(f, 300, 316, 70) + hop(f, 334, 350, 70) + hop(f, 548, 566, 120);
  const sq = squash(f, 299, 0.18) + squash(f, 317, 0.2) + squash(f, 333, 0.18) + squash(f, 351, 0.2) + squash(f, 547, 0.18) + squash(f, 567, 0.22);
  const br = wobble(f);
  let mood: PipPose['mood'] = 'happy';
  let look: [number, number] = [10, -6];
  let arms = ARMS.down;
  if (f < 24) arms = ARMS.reachR;
  else if (f < 75) mood = 'proud';
  else if (f < 132) {
    mood = 'surprised';
    look = [10, -12];
  } else if (f < 240) {
    mood = 'sad';
    look = [10, 6];
    arms = ARMS.front;
  } else if (f < 288) {
    mood = 'wow';
    look = [0, -12];
  } else if (f < 392) {
    mood = 'determined';
    arms = ARMS.front;
  } else mood = f > 540 ? 'joy' : 'happy';
  if (air > 20 && f > 540) arms = ARMS.up;
  return {x, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [60, 200, 470].some((b) => f >= b && f < b + 4), ...arms};
};

export const Ep002Snowman: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const carrot = carrotPos(f, pose);
  // сонце сходить з-за пагорба
  const sunY = lerp(f, [75, 118], [1650, 760]);
  // хмарка
  const enter = springAt(f, 240, {damping: 14});
  let cx = -320 + enter * 860;
  let cy = 700 + Math.sin(f / 9) * 10;
  if (f >= 268) cx = 540 + lerp(f, [268, 290], [0, 180]);
  if (f >= 420) {
    cx = 720 + lerp(f, [420, 452], [0, 120]);
    cy = 700 + lerp(f, [420, 452], [0, 60]) + Math.sin(f / 9) * 10;
  }
  const cloudColor = interpolateColors(f, [262, 282, 400, 420], [theme.cloud, '#d3e0e8', '#d3e0e8', theme.cloud]);
  const cloudFace = f >= 280 && f < 400 ? 'happy' : f >= 540 ? 'wink' : 'smile';
  const zoom = 1.12 + lerp(f, [0, 600], [0, 0.04]);
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Sun theme={theme} x={850} y={sunY} f={f} />
        <Hills theme={theme} />
        <Ground theme={theme} tufts={[]} flowers={false} />
        <ellipse cx={pose.x} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Snowman t={theme} f={f} />
        <Carrot x={carrot.x} y={carrot.y} rot={carrot.rot} />
        <Pip theme={theme} pose={pose} />
        <Snowflakes f={f} />
        <Cloud theme={theme} x={cx} y={cy} face={cloudFace} color={cloudColor} />
        <Burst f={f} at={392} x={SX + 30} y={GROUND - 300} color={theme.sparkle} />
        <Burst f={f} at={540} x={SX} y={GROUND - 330} color="#ffffff" n={6} dist={160} />
        <FloatHearts f={f} at={550} x={(pose.x + SX) / 2} y={GROUND - 380} color={theme.heart} spread={200} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP002.duration} />
      <Sound sfx={sfx} total={EP002.duration} />
    </Frame>
  );
};

// кадр для обкладинки
export const COVER002 = {frame: 560, title: "Pip's Snowman Is Melting!", sub: 'Pip & Cloud'};
