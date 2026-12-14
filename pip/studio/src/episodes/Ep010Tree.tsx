// pip-010 · Stuck in the Tree · 25 с (750 кадрів)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ARMS, Cap, Captions, Cloud, FloatHearts, Frame, GROUND, Ground, Hills, hop, lerp, paper, Pip, PipPose, R, Sfx, Sound, springAt, squash, Stage, Tree, wobble} from '../lib/kit';

export const EP010 = {id: 'Pip010', key: 'pip-010', duration: 750};
export const COVER010 = {frame: 300, title: 'Everything Got Stuck in the Tree!', sub: 'Pip & Cloud'};

const theme = paper();
const PX = 330;
const caps: Cap[] = [
  {from: 0, to: 60, text: 'Ball stuck!'},
  {from: 60, to: 360, text: 'Uh-oh…'},
  {from: 360, to: 540, text: 'A friend can help'},
  {from: 540, to: 750, text: "Everything's back!"},
];

type Item = {id: 'ball' | 'shoe' | 'hat' | 'boat' | 'apple'; throwAt: number; stuck: [number, number]; fallAt: number; land: [number, number] | 'head' | 'hands'};
const ITEMS: Item[] = [
  {id: 'ball', throwAt: -1, stuck: [700, 700], fallAt: 540, land: [560, GROUND - 46]},
  {id: 'shoe', throwAt: 72, stuck: [905, 650], fallAt: 554, land: [170, GROUND - 22]},
  {id: 'hat', throwAt: 152, stuck: [790, 560], fallAt: 568, land: 'head'},
  {id: 'boat', throwAt: 232, stuck: [965, 770], fallAt: 582, land: [660, GROUND - 14]},
  {id: 'apple', throwAt: -1, stuck: [596, 884], fallAt: 604, land: 'hands'},
];
const sfx: Sfx[] = [
  [2, 'whoosh.wav', 0.5],
  [30, 'thud.wav', 0.6],
  [32, 'rustle.wav', 0.6],
  [60, 'pop.wav', 0.5],
  ...ITEMS.filter((i) => i.throwAt > 0).flatMap((i) => [[i.throwAt, 'whoosh.wav', 0.5], [i.throwAt + 38, 'boing.wav', 0.6], [i.throwAt + 40, 'rustle.wav', 0.5]] as Sfx[]),
  [300, 'sad.wav', 0.5],
  [360, 'pop.wav', 0.5],
  [362, 'whoosh.wav', 0.6],
  [400, 'rustle.wav', 0.8],
  [430, 'rustle.wav', 0.8],
  [460, 'rustle.wav', 0.8],
  [490, 'rustle.wav', 0.8],
  ...ITEMS.map((i) => [i.fallAt + 20, 'thud.wav', 0.6] as Sfx),
  [624, 'pop.wav', 0.7],
  [645, 'chime.wav', 0.6],
  [700, 'pat.wav', 0.9],
  [704, 'pat.wav', 0.7],
  [712, 'twinkle.wav', 0.5],
];

const pipPose = (f: number): PipPose => {
  const throwing = ITEMS.find((i) => i.throwAt > 0 && f >= i.throwAt - 10 && f < i.throwAt + 12);
  let mood: PipPose['mood'] = 'surprised';
  let look: [number, number] = [12, -12];
  let arms: {armL: [number, number]; armR: [number, number]} = ARMS.down;
  if (f >= 60 && f < 290) mood = 'determined';
  if (f >= 290 && f < 360) {
    mood = 'sad';
    look = [10, -6];
  }
  if (throwing) arms = f < throwing.throwAt ? {armL: ARMS.down.armL, armR: [R + 10, -2 * R - 40]} : ARMS.reachR;
  if (f >= 360 && f < 540) {
    mood = 'wow';
    look = [12, -14];
  }
  if (f >= 540 && f < 640) {
    mood = f > 624 && f < 640 ? 'surprised' : 'wow';
    look = [0, -14];
  }
  if (f >= 640) {
    mood = f >= 700 && f < 712 ? 'happy' : 'joy';
    look = [0, -2];
    arms = ARMS.front;
  }
  const air = hop(f, 650, 668, 70);
  const sq = squash(f, 624, 0.3, 8) + squash(f, 588, 0.15) + squash(f, 669, 0.2);
  const br = wobble(f);
  return {x: PX, base: GROUND - air, sy: 1 - sq + br, sx: 1 + sq * 0.8 - br * 0.5, mood, look, blink: [100, 330, 720].some((b) => f >= b && f < b + 4), ...arms};
};

const ItemShape: React.FC<{id: Item['id']; bitten?: boolean}> = ({id, bitten}) => {
  switch (id) {
    case 'ball':
      return (
        <g filter="url(#paper)">
          <circle r={46} fill="#6aa7c9" />
          <path d="M-44,-12 Q0,14 44,-12 L44,4 Q0,30 -44,4 Z" fill="#fbf7ef" />
          <ellipse cx={-16} cy={-24} rx={12} ry={7} fill="#ffffff" opacity={0.5} />
        </g>
      );
    case 'shoe':
      return (
        <g filter="url(#paper)">
          <path d="M-50,10 L-48,-30 L-10,-30 L0,-6 L50,4 Q56,22 40,24 L-50,24 Z" fill="#e63946" />
          <rect x={-52} y={18} width={96} height={10} rx={4} fill="#fbf7ef" />
        </g>
      );
    case 'hat':
      return (
        <g filter="url(#paper)">
          <path d="M-48,8 A48,44 0 0,1 48,8 Z" fill="#4f8fc0" />
          <path d="M30,4 L88,10 L84,20 L30,14 Z" fill="#3a6f9a" />
          <circle cx={0} cy={-36} r={7} fill="#f6c85f" />
        </g>
      );
    case 'boat':
      return (
        <g filter="url(#paper)" transform="scale(0.55)">
          <path d="M0,-150 L0,-40 L95,-40 Z" fill="#fbf7ef" />
          <path d="M-130,-40 L130,-40 L95,20 L-95,20 Z" fill="#e56b8a" />
        </g>
      );
    case 'apple':
      return (
        <g filter="url(#paper)">
          <path d="M0,-34 C-30,-56 -56,-30 -50,4 C-44,40 -16,52 0,42 C16,52 44,40 50,4 C56,-30 30,-56 0,-34 Z" fill="#d1495b" />
          <ellipse cx={18} cy={-46} rx={20} ry={10} fill="#6aa84f" transform="rotate(-25 18 -46)" />
          {bitten && <circle cx={46} cy={0} r={20} fill="#fbf7ef" />}
        </g>
      );
  }
};

const itemPos = (it: Item, f: number, p: PipPose): {x: number; y: number; rot: number; inTree: boolean} | null => {
  const hand = {x: p.x + R + 50, y: p.base - R * 1.85};
  const head = {x: p.x - 6, y: p.base - 2 * R * (p.sy ?? 1) - 18};
  const hands = {x: p.x, y: p.base - R * 0.62};
  if (it.id === 'ball' && f < 30) {
    const k = f / 30;
    return {x: -60 + (it.stuck[0] + 60) * k, y: 1350 + (it.stuck[1] - 1350) * k - Math.sin(k * Math.PI) * 260, rot: f * 12, inTree: false};
  }
  if (it.throwAt > 0 && f < it.throwAt) return null;
  if (it.throwAt > 0 && f < it.throwAt + 40) {
    const k = (f - it.throwAt) / 40;
    return {x: hand.x + (it.stuck[0] - hand.x) * k, y: hand.y + (it.stuck[1] - hand.y) * k - Math.sin(k * Math.PI) * 300, rot: k * 540, inTree: false};
  }
  if (f < it.fallAt) return {x: it.stuck[0], y: it.stuck[1], rot: it.id === 'apple' ? Math.sin(f / 11) * 5 : 15, inTree: true};
  const k = Math.min(1, (f - it.fallAt) / 20);
  const end = it.land === 'head' ? head : it.land === 'hands' ? head : {x: it.land[0], y: it.land[1]};
  if (k < 1) return {x: it.stuck[0] + (end.x - it.stuck[0]) * k, y: it.stuck[1] + (end.y - it.stuck[1]) * k * k, rot: k * 360, inTree: false};
  if (it.land === 'hands') {
    // відскок від голови в руки
    const k2 = lerp(f, [it.fallAt + 20, it.fallAt + 36], [0, 1]);
    return {x: head.x + (hands.x - head.x) * k2, y: head.y + (hands.y - head.y) * k2 - Math.sin(k2 * Math.PI) * 120, rot: 0, inTree: false};
  }
  return {...end, rot: it.id === 'hat' ? -8 : 0, inTree: false};
};

export const Ep010Tree: React.FC = () => {
  const frame = useCurrentFrame();
  const f = Math.floor(frame / theme.step) * theme.step;
  const pose = pipPose(f);
  const shake = f >= 400 && f < 525 ? Math.sin(f * 1.3) * 3.2 * lerp(f, [400, 410], [0, 1]) : 0;
  const cin = springAt(f, 360, {damping: 14});
  const cloudX = -320 + cin * 1170;
  const cloudY = 1000 + Math.sin(f / 9) * 8;
  const effort = f >= 395 && f < 530;
  const zoom = 1.1 + lerp(f, [0, 750], [0, 0.04]);
  const placed = ITEMS.map((it) => ({it, pos: itemPos(it, f, pose)}));
  return (
    <Frame bg={theme.sky[1]}>
      <Stage theme={theme} f={f} zoom={zoom} pivot={[540, 1500]}>
        <Hills theme={theme} />
        <g transform={`rotate(${shake} 830 1520)`}>
          <Tree theme={theme} />
          {placed.map(({it, pos}) =>
            pos && pos.inTree ? (
              <g key={it.id} transform={`translate(${pos.x} ${pos.y}) rotate(${pos.rot})`}>
                {it.id === 'apple' && <line x1={2} y1={-62} x2={0} y2={-44} stroke={theme.trunk} strokeWidth={8} strokeLinecap="round" />}
                <ItemShape id={it.id} />
              </g>
            ) : null,
          )}
        </g>
        <Ground theme={theme} />
        <ellipse cx={PX} cy={GROUND + 6} rx={95} ry={16} fill="#000" opacity={0.12} />
        <Pip theme={theme} pose={pose} />
        {placed.map(({it, pos}) =>
          pos && !pos.inTree ? (
            <g key={it.id} transform={`translate(${pos.x} ${pos.y}) rotate(${pos.rot})`}>
              <ItemShape id={it.id} bitten={it.id === 'apple' && f >= 700} />
            </g>
          ) : null,
        )}
        {f >= 360 && <Cloud theme={theme} x={cloudX} y={cloudY} face={effort ? 'puff' : f >= 540 ? 'happy' : 'smile'} puff={effort ? 0.6 + Math.sin(f) * 0.2 : 0} scale={0.95} />}
        <FloatHearts f={f} at={712} x={PX} y={GROUND - 360} color={theme.heart} spread={170} />
      </Stage>
      <Captions theme={theme} caps={caps} f={f} total={EP010.duration} />
      <Sound sfx={sfx} total={EP010.duration} />
    </Frame>
  );
};
