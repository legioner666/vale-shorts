// Бібліотека серії Pip & Cloud: персонажі й сцена з параметрами.
// Кожна серія (src/episodes/*) — це таймлайн, що керує цими компонентами.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile} from 'remotion';
import {Defs} from '../Defs';
import {Caption} from '../Caption';
import {Theme, THEMES} from '../themes';

export const FPS = 30;
export const GROUND = 1518;
export const R = 115;

const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (f: number, a: [number, number], b: [number, number], easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, a, b, {...clampOpt, easing});
export const springAt = (f: number, at: number, cfg: {damping?: number; mass?: number} = {}, dur?: number) =>
  f < at ? 0 : spring({frame: f - at, fps: FPS, config: {damping: cfg.damping ?? 12, mass: cfg.mass ?? 0.8}, durationInFrames: dur});
// парабола стрибка: 0 → h → 0 між a і b
export const hop = (f: number, a: number, b: number, h: number) => (f < a || f > b ? 0 : h * 4 * ((f - a) / (b - a)) * (1 - (f - a) / (b - a)));
// сплющення біля кадру at
export const squash = (f: number, at: number, amount: number, len = 6) => (Math.abs(f - at) > len ? 0 : amount * (1 - Math.abs(f - at) / len));
export const wobble = (f: number, speed = 7, amp = 0.02) => Math.sin(f / speed) * amp;

export const stroke = (t: Theme) =>
  t.outlineW > 0 ? {stroke: t.outline, strokeWidth: t.outlineW, strokeLinejoin: 'round' as const} : {};
export const sf = (t: Theme) => (t.shapeFilter ? `url(#${t.shapeFilter})` : undefined);

type Circle = [number, number, number];
export const Blobby: React.FC<{circles: Circle[]; fill: string; theme: Theme; filter?: boolean}> = ({circles, fill, theme, filter = true}) => (
  <g filter={filter ? sf(theme) : undefined}>
    {theme.outlineW > 0 && circles.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + theme.outlineW} fill={theme.outline} />)}
    {circles.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />)}
  </g>
);

// ---------------- Піп ----------------
export type Mood = 'happy' | 'sad' | 'surprised' | 'wow' | 'determined' | 'joy' | 'scared' | 'sleepy' | 'proud';
export type PipPose = {
  x: number;
  base: number; // y точки, на якій стоїть Піп
  sx?: number;
  sy?: number;
  lean?: number;
  mood?: Mood;
  look?: [number, number];
  blink?: boolean;
  armL?: [number, number];
  armR?: [number, number];
  shake?: number; // тремтіння
  scale?: number;
  silhouette?: string; // лише силует цього кольору (тінь)
};
export const ARMS = {
  down: {armL: [-R - 22, -40] as [number, number], armR: [R + 22, -40] as [number, number]},
  up: {armL: [-R - 50, -R * 1.75] as [number, number], armR: [R + 50, -R * 1.85] as [number, number]},
  hold: {armL: [-58, -2 * R - 34] as [number, number], armR: [58, -2 * R - 34] as [number, number]},
  front: {armL: [-60, -R * 0.6] as [number, number], armR: [60, -R * 0.6] as [number, number]},
  reachR: {armL: [-R - 22, -40] as [number, number], armR: [R + 80, -2 * R + 10] as [number, number]},
  waveR: (f: number) => ({armL: [-R - 22, -40] as [number, number], armR: [R + 55 + Math.sin(f / 3) * 25, -R * 1.8] as [number, number]}),
};

export const Pip: React.FC<{theme: Theme; pose: PipPose}> = ({theme: t, pose}) => {
  const {x, base, sx = 1, sy = 1, lean = 0, mood = 'happy', look = [6, -6], blink = false, scale = 1, shake = 0} = pose;
  const armL = pose.armL ?? ARMS.down.armL;
  const armR = pose.armR ?? ARMS.down.armR;
  const bigEyes = mood === 'surprised' || mood === 'wow' || mood === 'scared';
  const eyeRy = blink || mood === 'sleepy' ? 3 : bigEyes ? 34 : 29;
  const mouth = (() => {
    const s = {fill: 'none', stroke: t.eye, strokeWidth: 9, strokeLinecap: 'round' as const};
    switch (mood) {
      case 'sad':
        return <path d="M-30,-48 Q0,-72 30,-48" {...s} />;
      case 'scared':
        return <path d="M-30,-55 L-15,-62 L0,-55 L15,-62 L30,-55" {...s} strokeWidth={7} />;
      case 'surprised':
        return <ellipse cx={0} cy={-58} rx={14} ry={18} fill={t.eye} />;
      case 'wow':
        return <ellipse cx={0} cy={-56} rx={20} ry={24} fill={t.eye} />;
      case 'determined':
        return <path d="M-26,-60 Q4,-44 28,-62" {...s} />;
      case 'sleepy':
        return <path d="M-18,-58 Q0,-50 18,-58" {...s} />;
      case 'joy':
      case 'proud':
        return (
          <g>
            <path d="M-40,-66 Q0,-66 40,-66 Q36,-20 0,-20 Q-36,-20 -40,-66 Z" fill={t.eye} />
            <ellipse cx={0} cy={-30} rx={18} ry={9} fill={t.cheek} />
          </g>
        );
      default:
        return <path d="M-32,-66 Q0,-36 32,-66" {...s} />;
    }
  })();
  const arm = (to: [number, number], side: number) => {
    const d = `M${side * R * 0.78},${-R * 0.95} L${to[0]},${to[1]}`;
    return (
      <g>
        {t.outlineW > 0 && <path d={d} stroke={t.outline} strokeWidth={30 + t.outlineW * 2} strokeLinecap="round" />}
        <path d={d} stroke={t.blob} strokeWidth={30} strokeLinecap="round" />
      </g>
    );
  };
  const eye = (ex: number) => (
    <g>
      <ellipse cx={ex} cy={-R - 30} rx={27} ry={eyeRy} fill="#ffffff" stroke={t.eye} strokeWidth={4} />
      {eyeRy > 5 && <circle cx={ex + look[0]} cy={-R - 30 + look[1]} r={mood === 'scared' ? 9 : 13} fill={t.eye} />}
      {eyeRy > 5 && <circle cx={ex + look[0] + 5} cy={-R - 35 + look[1]} r={4.5} fill="#ffffff" />}
    </g>
  );
  const brows = (inner: number, outer: number) => (
    <g stroke={t.eye} strokeWidth={8} strokeLinecap="round">
      <line x1={-62} y1={-R - outer} x2={-24} y2={-R - inner} />
      <line x1={62} y1={-R - outer} x2={24} y2={-R - inner} />
    </g>
  );
  const jitter = shake;
  if (pose.silhouette) {
    const c = pose.silhouette;
    const armS = (to: [number, number], side: number) => <path d={`M${side * R * 0.78},${-R * 0.95} L${to[0]},${to[1]}`} stroke={c} strokeWidth={30} strokeLinecap="round" />;
    return (
      <g transform={`translate(${x} ${base}) rotate(${lean}) scale(${sx * scale} ${sy * scale})`}>
        {armS(armL, -1)}
        {armS(armR, 1)}
        <ellipse cx={0} cy={-R} rx={R} ry={R} fill={c} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x + jitter} ${base}) rotate(${lean}) scale(${sx * scale} ${sy * scale})`}>
      <g filter={sf(t)}>
        {arm(armL, -1)}
        {arm(armR, 1)}
        <ellipse cx={0} cy={-R} rx={R} ry={R} fill={t.blob} {...stroke(t)} />
        <ellipse cx={0} cy={-R * 0.45} rx={R * 0.8} ry={R * 0.42} fill={t.blobShade} opacity={0.45} />
        <ellipse cx={-42} cy={-R - 58} rx={30} ry={18} fill="#ffffff" opacity={0.35} transform={`rotate(-25 -42 ${-R - 58})`} />
      </g>
      {eye(-40)}
      {eye(40)}
      {(mood === 'sad' || mood === 'scared') && brows(80, 64)}
      {mood === 'determined' && brows(62, 72)}
      <ellipse cx={-70} cy={-R + 18} rx={18} ry={11} fill={t.cheek} opacity={0.55} />
      <ellipse cx={70} cy={-R + 18} rx={18} ry={11} fill={t.cheek} opacity={0.55} />
      <g transform={`translate(0 ${-R + 90})`}>{mouth}</g>
    </g>
  );
};

// ---------------- Хмарка ----------------
export type CloudFace = 'smile' | 'happy' | 'puff' | 'wink' | 'sleepy' | 'worried';
export const Cloud: React.FC<{theme: Theme; x: number; y: number; face?: CloudFace; color?: string; scale?: number; puff?: number; hug?: boolean}> = ({
  theme: t,
  x,
  y,
  face = 'smile',
  color,
  scale = 1,
  puff = 0,
}) => {
  const s = {stroke: t.eye, strokeWidth: 8, strokeLinecap: 'round' as const, fill: 'none'};
  const cheeks = 1 + puff * 0.18;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * cheeks} ${scale})`}>
      <Blobby
        theme={t}
        fill={color ?? t.cloud}
        circles={[
          [-120, 10, 70],
          [-50, -40, 92],
          [55, -45, 85],
          [125, 8, 66],
          [0, 25, 88],
          [-70, 40, 60],
          [70, 40, 60],
        ]}
      />
      <g {...s}>
        {face === 'happy' || face === 'sleepy' ? (
          <>
            <path d="M-52,0 Q-36,-16 -20,0" />
            <path d="M20,0 Q36,-16 52,0" />
          </>
        ) : face === 'wink' ? (
          <>
            <circle cx={-36} cy={-4} r={9} fill={t.eye} stroke="none" />
            <path d="M20,-2 Q36,-14 52,-2" />
          </>
        ) : (
          <>
            <circle cx={-36} cy={-4} r={9} fill={t.eye} stroke="none" />
            <circle cx={36} cy={-4} r={9} fill={t.eye} stroke="none" />
          </>
        )}
        {face === 'puff' ? (
          <ellipse cx={0} cy={34} rx={10} ry={12} fill={t.eye} stroke="none" />
        ) : face === 'worried' ? (
          <path d="M-20,36 Q0,24 20,36" />
        ) : (
          <path d="M-22,26 Q0,44 22,26" />
        )}
      </g>
      <ellipse cx={-64} cy={26} rx={15 + puff * 6} ry={9 + puff * 4} fill={t.cheek} opacity={0.45 + puff * 0.3} />
      <ellipse cx={64} cy={26} rx={15 + puff * 6} ry={9 + puff * 4} fill={t.cheek} opacity={0.45 + puff * 0.3} />
    </g>
  );
};

// ---------------- Дрібниці ----------------
export const Star: React.FC<{x: number; y: number; s: number; color: string; o?: number}> = ({x, y, s, color, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-30 Q6,-6 30,0 Q6,6 0,30 Q-6,6 -30,0 Q-6,-6 0,-30 Z" fill={color} opacity={o} />
);
export const Heart: React.FC<{x: number; y: number; s: number; color: string; o?: number}> = ({x, y, s, color, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,12 C-30,-8 -22,-34 0,-20 C22,-34 30,-8 0,12 Z" fill={color} opacity={o} />
);
export const Burst: React.FC<{f: number; at: number; x: number; y: number; color: string; n?: number; dist?: number}> = ({f, at, x, y, color, n = 8, dist = 220}) => {
  if (f < at || f > at + 30) return null;
  const d = lerp(f, [at, at + 22], [30, dist], Easing.out(Easing.cubic));
  const o = lerp(f, [at + 10, at + 28], [1, 0]);
  const s = lerp(f, [at, at + 8], [0.2, 1.1]);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.3;
        return <Star key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} s={s} color={color} o={o} />;
      })}
    </g>
  );
};
export const FloatHearts: React.FC<{f: number; at: number; x: number; y: number; color: string; spread?: number}> = ({f, at, x, y, color, spread = 175}) => (
  <g>
    {[-1, 1].map((k, i) => {
      const st = at + i * 4;
      if (f < st) return null;
      const p = (f - st) / 24;
      if (p > 1) return null;
      return <Heart key={i} x={x + k * spread + Math.sin(p * 6) * 12} y={y + 120 - p * 260} s={1.6} color={color} o={lerp(f, [st, st + 4], [0, 1]) * lerp(p, [0.7, 1], [1, 0])} />;
    })}
  </g>
);
export const Flowers: React.FC<{theme: Theme; items?: Array<[number, number, string]>}> = ({theme: t, items}) => (
  <g>
    {(items ?? [[90, 1600, t.heart], [1000, 1620, t.sparkle], [560, 1650, '#ffffff']]).map(([x, y, c], i) => (
      <g key={i} filter={sf(t)}>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 16} cy={y + Math.sin((a * Math.PI) / 180) * 16} r={13} fill={c} />
        ))}
        <circle cx={x} cy={y} r={11} fill={t.sparkle} />
      </g>
    ))}
  </g>
);

export const Ground: React.FC<{theme: Theme; tufts?: number[]; flowers?: boolean}> = ({theme: t, tufts = [120, 250, 520, 680, 980], flowers = true}) => (
  <g>
    <g filter={sf(t)}>
      <path d="M-20,1515 C320,1500 700,1545 1100,1508 L1100,1940 L-20,1940 Z" fill={t.ground} {...stroke(t)} />
      <path d="M-20,1720 C300,1700 760,1750 1100,1715 L1100,1940 L-20,1940 Z" fill={t.groundDark} opacity={0.6} />
    </g>
    {tufts.map((x) => (
      <path key={x} d={`M${x - 18},1540 L${x - 8},1508 L${x},1536 L${x + 9},1504 L${x + 18},1540`} fill="none" stroke={t.groundDark} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
    ))}
    {flowers && <Flowers theme={t} />}
  </g>
);
export const Hills: React.FC<{theme: Theme}> = ({theme: t}) => (
  <g filter={sf(t)}>
    <ellipse cx={180} cy={1560} rx={430} ry={250} fill={t.hill} />
    <ellipse cx={930} cy={1590} rx={460} ry={270} fill={t.hill} />
  </g>
);
export const Tree: React.FC<{theme: Theme; x?: number; crown?: string; branch?: boolean}> = ({theme: t, x = 830, crown, branch = true}) => {
  const dx = x - 830;
  return (
    <g transform={`translate(${dx} 0)`}>
      <g filter={sf(t)}>
        {branch && <path d="M820,905 Q720,870 598,822" stroke={t.trunk} strokeWidth={28} strokeLinecap="round" fill="none" />}
        <path d="M790,1530 Q808,1200 808,820 L862,820 Q862,1200 884,1530 Z" fill={t.trunk} />
      </g>
      <Blobby theme={t} fill={crown ?? t.leaf} circles={[[835, 610, 190], [690, 700, 135], [975, 700, 135], [835, 760, 150], [740, 560, 120], [940, 560, 115]]} />
      <g opacity={0.35}>
        <circle cx={760} cy={760} r={60} fill={t.leafDark} />
        <circle cx={930} cy={690} r={50} fill={t.leafDark} />
        <circle cx={850} cy={560} r={45} fill={t.leafDark} />
      </g>
    </g>
  );
};
export const Sun: React.FC<{theme: Theme; x: number; y: number; f: number; face?: boolean; scale?: number}> = ({theme: t, x, y, f, face = true, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g transform={`rotate(${f * 0.8})`} filter={sf(t)}>
      {Array.from({length: 10}, (_, i) => (
        <path key={i} transform={`rotate(${i * 36})`} d="M-16,-110 L0,-160 L16,-110 Z" fill="#f6c85f" />
      ))}
    </g>
    <g filter={sf(t)}>
      <circle r={95} fill="#f9d56e" />
    </g>
    {face && (
      <g stroke={t.eye} strokeWidth={7} strokeLinecap="round" fill="none">
        <path d="M-40,-10 Q-26,-24 -12,-10" />
        <path d="M12,-10 Q26,-24 40,-10" />
        <path d="M-22,22 Q0,40 22,22" />
      </g>
    )}
  </g>
);

// ---------------- Сцена, підписи, звук ----------------
export const paper = (over: Partial<Theme> = {}): Theme => ({...THEMES.paper, ...over});

export const Stage: React.FC<{theme: Theme; f: number; zoom?: number; pivot?: [number, number]; children: React.ReactNode; skyOverride?: React.ReactNode}> = ({theme, f, zoom = 1, pivot = [540, 1100], children, skyOverride}) => (
  <>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <Defs theme={theme} frame={f} />
      {skyOverride ?? <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />}
      <g transform={`translate(${pivot[0]} ${pivot[1]}) scale(${zoom}) translate(${-pivot[0]} ${-pivot[1]})`}>{children}</g>
    </svg>
    <Img src={staticFile('textures/paper-grain.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />
  </>
);

export type Cap = {from: number; to: number; text: string};
// На обкладинці підписи серії ховаються (замість них — назва).
export const CoverCtx = React.createContext(false);
export const Captions: React.FC<{theme: Theme; caps: Cap[]; f: number; total: number}> = ({theme, caps, f, total}) => {
  if (React.useContext(CoverCtx)) return null;
  const c = caps.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  return <Caption theme={theme} text={c.text} local={f - c.from} len={c.to >= total ? 9999 : c.to - c.from} />;
};

export type Sfx = [number, string, number];
// boost: [від, до] — на цьому відрізку музика голосніша (наприклад, танець)
export const Sound: React.FC<{sfx: Sfx[]; total: number; music?: string; musicVol?: number; boost?: [number, number]}> = ({sfx, total, music = 'music.wav', musicVol = 0.32, boost}) => (
  <>
    <Audio
      src={staticFile(`sfx/${music}`)}
      volume={(fr) =>
        interpolate(fr, [0, 10, total - 30, total], [0, musicVol, musicVol, 0], clampOpt) *
        (boost ? 1 + interpolate(fr, [boost[0], boost[0] + 10, boost[1] - 10, boost[1]], [0, 0.7, 0.7, 0], clampOpt) : 1)
      }
    />
    {sfx.map(([at, file, vol], i) => (
      <Sequence key={i} from={at} layout="none">
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
  </>
);

export const Frame: React.FC<{bg: string; children: React.ReactNode}> = ({bg, children}) => <AbsoluteFill style={{background: bg}}>{children}</AbsoluteFill>;
