import React from 'react';
import {Easing, Img, interpolate, random, spring, staticFile} from 'remotion';
import {Defs, GlassBackground} from './Defs';
import {FPS, T} from './story';
import {Theme} from './themes';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const lerp = (f: number, a: [number, number], b: [number, number], easing = io) =>
  interpolate(f, a, b, {...clamp, easing});

const GROUND = 1518;
const R = 115; // радіус Піпа
const PIP_X = 360;
const APPLE_HANG: [number, number] = [596, 884];
const SPROUT_MAX = 560;

// ---------- допоміжні фігури ----------

type Circle = [number, number, number];

// Хмарка з кіл з обведенням лише по зовнішньому контуру.
const Blobby: React.FC<{circles: Circle[]; fill: string; theme: Theme; filter?: string}> = ({
  circles,
  fill,
  theme,
  filter,
}) => (
  <g filter={filter ? `url(#${filter})` : undefined}>
    {theme.outlineW > 0 &&
      circles.map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={r + theme.outlineW} fill={theme.outline} />
      ))}
    {circles.map(([x, y, r], i) => (
      <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />
    ))}
  </g>
);

const stroke = (t: Theme) =>
  t.outlineW > 0 ? {stroke: t.outline, strokeWidth: t.outlineW, strokeLinejoin: 'round' as const} : {};

const sf = (t: Theme) => (t.shapeFilter ? `url(#${t.shapeFilter})` : undefined);

const Star: React.FC<{x: number; y: number; s: number; color: string; theme: Theme; o: number}> = ({
  x,
  y,
  s,
  color,
  theme,
  o,
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0,-30 Q6,-6 30,0 Q6,6 0,30 Q-6,6 -30,0 Q-6,-6 0,-30 Z"
    fill={color}
    opacity={o}
    {...(theme.outlineW > 0 ? {stroke: theme.outline, strokeWidth: 4 / Math.max(s, 0.2)} : {})}
  />
);

const Heart: React.FC<{x: number; y: number; s: number; color: string; theme: Theme; o: number}> = ({
  x,
  y,
  s,
  color,
  theme,
  o,
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0,12 C-30,-8 -22,-34 0,-20 C22,-34 30,-8 0,12 Z"
    fill={color}
    opacity={o}
    {...(theme.outlineW > 0 ? {stroke: theme.outline, strokeWidth: 4 / Math.max(s, 0.2)} : {})}
  />
);

// ---------- стан персонажів у кадрі ----------

const jumpOffset = (f: number, [a, b]: readonly [number, number], h: number) => {
  if (f < a || f > b) return 0;
  const t = (f - a) / (b - a);
  return h * 4 * t * (1 - t);
};

const squashAround = (f: number, at: number, amount: number, len = 6) => {
  const d = Math.abs(f - at);
  if (d > len) return 0;
  return amount * (1 - d / len);
};

export const sproutHeight = (f: number) =>
  f < T.grow[0]
    ? 0
    : spring({frame: f - T.grow[0], fps: FPS, config: {damping: 13, mass: 0.9}, durationInFrames: T.grow[1] - T.grow[0]}) *
      SPROUT_MAX;

type Mood = 'happy' | 'sad' | 'surprised' | 'wow' | 'determined' | 'joy';

const pipState = (f: number) => {
  const sprout = sproutHeight(f);
  const air = jumpOffset(f, T.jump1, 190) + jumpOffset(f, T.jump2, 240);
  const joyHop = f > T.joy ? Math.abs(Math.sin((f - T.joy) / 4.2)) * 34 : 0;
  const base = GROUND - sprout - air - joyHop;

  // сплющення перед стрибком і при приземленні
  let squash =
    squashAround(f, T.jump1[0] - 2, 0.2) +
    squashAround(f, T.jump1[1] + 1, 0.22) +
    squashAround(f, T.jump2[0] - 2, 0.2) +
    squashAround(f, T.jump2[1] + 1, 0.25);
  const inAir = air > 20;
  const stretch = inAir ? 0.1 : 0;
  const breathe = Math.sin(f / 7) * 0.02;
  const sy = 1 - squash + stretch + breathe;
  const sx = 1 + squash * 0.8 - stretch * 0.6 - breathe * 0.5;

  let mood: Mood = 'happy';
  let look: [number, number] = [8, -8];
  if (f >= T.sad[0] && f < T.sad[1]) {
    mood = 'sad';
    look = [0, 7];
  } else if (f >= T.sad[1] && f < T.grow[0]) {
    mood = 'surprised';
    look = [-2, -11];
  } else if (f >= T.grow[0] && f < T.reach[0]) {
    mood = 'wow';
    look = [6, -6];
  } else if (f >= T.reach[0] && f < T.grab[1]) {
    mood = 'determined';
    look = [11, -5];
  } else if (f >= T.grab[1]) {
    mood = 'joy';
    look = [0, -4];
  }
  const blinkAt = [44, 74, 236];
  const blink = blinkAt.some((b) => f >= b && f < b + 4);

  const lean = lerp(f, [T.reach[0], T.reach[0] + 6], [0, 10]) - lerp(f, [T.grab[0] + 4, T.grab[1]], [0, 10]);

  // руки
  let armL: [number, number] = [-R - 22, -40];
  let armR: [number, number] = [R + 22, -40];
  if (inAir) {
    armL = [-R - 50, -R * 1.75];
    armR = [R + 50, -R * 1.85];
  }
  if (f >= T.reach[0] && f < T.grab[0] + 4) {
    armR = [R + 80, -2 * R + 10];
  }
  if (f >= T.grab[0] + 4) {
    armL = [-58, -2 * R - 34];
    armR = [58, -2 * R - 34];
  }
  return {base, sx, sy, mood, look, blink, lean, armL, armR, sprout, air};
};

// ---------- Піп ----------

const Pip: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  const s = pipState(f);
  const t = theme;
  const eyeRy = s.blink ? 3 : s.mood === 'surprised' || s.mood === 'wow' ? 34 : 29;
  const mouth = (() => {
    switch (s.mood) {
      case 'sad':
        return <path d="M-30,-48 Q0,-72 30,-48" fill="none" stroke={t.eye} strokeWidth={9} strokeLinecap="round" />;
      case 'surprised':
        return <ellipse cx={0} cy={-58} rx={14} ry={18} fill={t.eye} />;
      case 'wow':
        return <ellipse cx={0} cy={-56} rx={20} ry={24} fill={t.eye} />;
      case 'determined':
        return <path d="M-26,-60 Q4,-44 28,-62" fill="none" stroke={t.eye} strokeWidth={9} strokeLinecap="round" />;
      case 'joy':
        return (
          <g>
            <path d="M-40,-66 Q0,-66 40,-66 Q36,-20 0,-20 Q-36,-20 -40,-66 Z" fill={t.eye} />
            <ellipse cx={0} cy={-30} rx={18} ry={9} fill={t.cheek} />
          </g>
        );
      default:
        return <path d="M-32,-66 Q0,-36 32,-66" fill="none" stroke={t.eye} strokeWidth={9} strokeLinecap="round" />;
    }
  })();

  const arm = (to: [number, number], side: number, key: string) => {
    const from: [number, number] = [side * R * 0.78, -R * 0.95];
    const d = `M${from[0]},${from[1]} L${to[0]},${to[1]}`;
    return (
      <g key={key}>
        {t.outlineW > 0 && <path d={d} stroke={t.outline} strokeWidth={30 + t.outlineW * 2} strokeLinecap="round" />}
        <path d={d} stroke={t.blob} strokeWidth={30} strokeLinecap="round" />
      </g>
    );
  };

  const eye = (x: number) => (
    <g>
      <ellipse cx={x} cy={-R - 30} rx={27} ry={eyeRy} fill="#ffffff" {...(t.outlineW > 0 ? {stroke: t.eye, strokeWidth: 5} : {stroke: t.eye, strokeWidth: 4})} />
      {!s.blink && <circle cx={x + s.look[0]} cy={-R - 30 + s.look[1]} r={13} fill={t.eye} />}
      {!s.blink && <circle cx={x + s.look[0] + 5} cy={-R - 35 + s.look[1]} r={4.5} fill="#ffffff" />}
    </g>
  );

  return (
    <g transform={`translate(${PIP_X} ${s.base}) rotate(${s.lean}) scale(${s.sx} ${s.sy})`}>
      <g filter={sf(t)}>
        {arm(s.armL, -1, 'l')}
        {arm(s.armR, 1, 'r')}
        <ellipse cx={0} cy={-R} rx={R} ry={R} fill={t.blob} {...stroke(t)} />
        <ellipse cx={0} cy={-R * 0.45} rx={R * 0.8} ry={R * 0.42} fill={t.blobShade} opacity={0.45} />
        <ellipse cx={-42} cy={-R - 58} rx={30} ry={18} fill="#ffffff" opacity={0.35} transform={`rotate(-25 -42 ${-R - 58})`} />
      </g>
      {/* обличчя: з центру тіла */}
      <g>
        {eye(-40)}
        {eye(40)}
        {s.mood === 'sad' && (
          <g stroke={t.eye} strokeWidth={8} strokeLinecap="round">
            <line x1={-62} y1={-R - 64} x2={-24} y2={-R - 80} />
            <line x1={62} y1={-R - 64} x2={24} y2={-R - 80} />
          </g>
        )}
        {s.mood === 'determined' && (
          <g stroke={t.eye} strokeWidth={8} strokeLinecap="round">
            <line x1={-62} y1={-R - 72} x2={-22} y2={-R - 62} />
            <line x1={62} y1={-R - 72} x2={22} y2={-R - 62} />
          </g>
        )}
        <ellipse cx={-70} cy={-R + 18} rx={18} ry={11} fill={t.cheek} opacity={0.55} />
        <ellipse cx={70} cy={-R + 18} rx={18} ry={11} fill={t.cheek} opacity={0.55} />
        <g transform={`translate(0 ${-R + 90})`}>{mouth}</g>
      </g>
    </g>
  );
};

// ---------- Хмарка-друг ----------

// Хмарка влітає, поливає, а коли паросток піднімає Піпа — відпливає вліво.
const cloudPos = (f: number): [number, number] => {
  const enter = f < T.cloudIn[0] ? 0 : spring({frame: f - T.cloudIn[0], fps: FPS, config: {damping: 14}});
  const away = lerp(f, [238, 258], [0, 1]);
  const x = interpolate(enter, [0, 1], [-320, 300]) - away * 205;
  const y = 640 + away * 60 + Math.sin(f / 9) * 10;
  return [x, y];
};

const Cloud: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  const p = cloudPos(f);
  const x = p[0];
  const y = p[1];
  if (x < -300) return null;
  const raining = f >= T.rain[0] && f < T.rain[1];
  const t = theme;
  return (
    <g transform={`translate(${x} ${y})`}>
      <Blobby
        theme={t}
        fill={t.cloud}
        filter={t.shapeFilter}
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
      {/* обличчя хмарки */}
      <g stroke={t.eye} strokeWidth={8} strokeLinecap="round" fill="none">
        {raining ? (
          <>
            <path d="M-52,0 Q-36,-16 -20,0" />
            <path d="M20,0 Q36,-16 52,0" />
          </>
        ) : (
          <>
            <circle cx={-36} cy={-4} r={9} fill={t.eye} stroke="none" />
            <circle cx={36} cy={-4} r={9} fill={t.eye} stroke="none" />
          </>
        )}
        <path d="M-22,26 Q0,44 22,26" />
      </g>
      <ellipse cx={-64} cy={26} rx={15} ry={9} fill={t.cheek} opacity={0.45} />
      <ellipse cx={64} cy={26} rx={15} ry={9} fill={t.cheek} opacity={0.45} />
    </g>
  );
};

const Rain: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  if (f < T.rain[0] || f >= T.rain[1]) return null;
  const fade = lerp(f, [T.rain[0], T.rain[0] + 6], [0, 1]) * lerp(f, [T.rain[1] - 8, T.rain[1]], [1, 0]);
  const drops = Array.from({length: 18}, (_, i) => {
    const x = cloudPos(f)[0] - 110 + random(`rx${i}`) * 220;
    const speed = 30 + random(`rs${i}`) * 10;
    const off = random(`ro${i}`) * 800;
    const y = 720 + ((f * speed + off) % 790);
    return (
      <ellipse key={i} cx={x} cy={y} rx={8} ry={18} fill={theme.rain} {...(theme.outlineW > 0 && theme.id !== 'ink' ? {stroke: theme.outline, strokeWidth: 3} : {})} />
    );
  });
  return <g opacity={fade}>{drops}</g>;
};

// ---------- Дерево і яблуко ----------

const Tree: React.FC<{theme: Theme}> = ({theme}) => {
  const t = theme;
  const branch = 'M820,905 Q720,870 598,822';
  return (
    <g>
      <g filter={sf(t)}>
        {t.outlineW > 0 && <path d={branch} stroke={t.outline} strokeWidth={28 + t.outlineW * 2} strokeLinecap="round" fill="none" />}
        <path d={branch} stroke={t.trunk} strokeWidth={28} strokeLinecap="round" fill="none" />
        <path d="M790,1530 Q808,1200 808,820 L862,820 Q862,1200 884,1530 Z" fill={t.trunk} {...stroke(t)} />
      </g>
      <Blobby
        theme={t}
        fill={t.leaf}
        filter={t.shapeFilter}
        circles={[
          [835, 610, 190],
          [690, 700, 135],
          [975, 700, 135],
          [835, 760, 150],
          [740, 560, 120],
          [940, 560, 115],
        ]}
      />
      <g opacity={0.35}>
        <circle cx={760} cy={760} r={60} fill={t.leafDark} />
        <circle cx={930} cy={690} r={50} fill={t.leafDark} />
        <circle cx={850} cy={560} r={45} fill={t.leafDark} />
      </g>
    </g>
  );
};

const Apple: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  const t = theme;
  const s = pipState(f);
  const held: [number, number] = [PIP_X, s.base - 2 * R * s.sy - 46];
  const k = f < T.grab[0] ? 0 : spring({frame: f - T.grab[0], fps: FPS, config: {damping: 12}, durationInFrames: T.grab[1] - T.grab[0]});
  const sway = f < T.grab[0] ? Math.sin(f / 11) * 5 : 0;
  const x = interpolate(k, [0, 1], [APPLE_HANG[0], held[0]]);
  const y = interpolate(k, [0, 1], [APPLE_HANG[1], held[1]]) - Math.sin(k * Math.PI) * 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway} 0 -60)`}>
      {f < T.grab[0] && <line x1={2} y1={-62} x2={0} y2={-44} stroke={t.trunk} strokeWidth={8} strokeLinecap="round" />}
      <g filter={sf(t)}>
        <path d="M0,-34 C-30,-56 -56,-30 -50,4 C-44,40 -16,52 0,42 C16,52 44,40 50,4 C56,-30 30,-56 0,-34 Z" fill={t.apple} {...stroke(t)} />
        <ellipse cx={18} cy={-46} rx={20} ry={10} fill={t.leaf} transform="rotate(-25 18 -46)" {...(t.outlineW > 0 ? {stroke: t.outline, strokeWidth: Math.min(t.outlineW, 6)} : {})} />
        <ellipse cx={-22} cy={-12} rx={10} ry={16} fill="#ffffff" opacity={0.4} transform="rotate(20 -22 -12)" />
      </g>
    </g>
  );
};

// ---------- Паросток ----------

const Sprout: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  const h = sproutHeight(f);
  if (h < 2) return null;
  const t = theme;
  const top = GROUND - h;
  return (
    <g filter={sf(t)}>
      <rect x={PIP_X - 24} y={top} width={48} height={h + 10} rx={20} fill={t.stem} {...stroke(t)} />
      {h > 200 && (
        <>
          <ellipse cx={PIP_X - 70} cy={top + h * 0.55} rx={60} ry={24} fill={t.leaf} transform={`rotate(-25 ${PIP_X - 70} ${top + h * 0.55})`} {...stroke(t)} />
          <ellipse cx={PIP_X + 70} cy={top + h * 0.35} rx={60} ry={24} fill={t.leaf} transform={`rotate(25 ${PIP_X + 70} ${top + h * 0.35})`} {...stroke(t)} />
        </>
      )}
      <ellipse cx={PIP_X - 62} cy={top + 6} rx={78} ry={22} fill={t.leafDark} transform={`rotate(-10 ${PIP_X - 62} ${top + 6})`} {...stroke(t)} />
      <ellipse cx={PIP_X + 62} cy={top + 6} rx={78} ry={22} fill={t.leaf} transform={`rotate(10 ${PIP_X + 62} ${top + 6})`} {...stroke(t)} />
    </g>
  );
};

// ---------- Фон ----------

const Background: React.FC<{theme: Theme}> = ({theme}) => {
  const t = theme;
  if (t.background === 'glass') return <GlassBackground theme={t} />;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
      <g filter={t.background === 'paper' || t.background === 'clay' ? sf(t) : undefined}>
        <ellipse cx={180} cy={1560} rx={430} ry={250} fill={t.hill} {...stroke(t)} />
        <ellipse cx={930} cy={1590} rx={460} ry={270} fill={t.hill} {...stroke(t)} />
      </g>
    </g>
  );
};

const Ground: React.FC<{theme: Theme}> = ({theme}) => {
  const t = theme;
  const tufts = [120, 250, 520, 680, 980];
  return (
    <g>
      <g filter={t.background === 'paper' || t.background === 'clay' ? sf(t) : undefined}>
        <path d="M-20,1515 C320,1500 700,1545 1100,1508 L1100,1940 L-20,1940 Z" fill={t.ground} {...stroke(t)} />
        <path d="M-20,1720 C300,1700 760,1750 1100,1715 L1100,1940 L-20,1940 Z" fill={t.groundDark} opacity={0.6} />
      </g>
      {tufts.map((x) => (
        <path key={x} d={`M${x - 18},1540 L${x - 8},1508 L${x},1536 L${x + 9},1504 L${x + 18},1540`} fill="none" stroke={t.outlineW > 0 ? t.outline : t.groundDark} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {[
        [90, 1600, t.heart],
        [1000, 1620, t.sparkle],
        [560, 1650, '#ffffff'],
      ].map(([x, y, c], i) => (
        <g key={i} filter={sf(t)}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 16} cy={(y as number) + Math.sin((a * Math.PI) / 180) * 16} r={13} fill={c as string} {...(t.outlineW > 0 ? {stroke: t.outline, strokeWidth: 3} : {})} />
          ))}
          <circle cx={x as number} cy={y as number} r={11} fill={t.sparkle} />
        </g>
      ))}
    </g>
  );
};

const Effects: React.FC<{theme: Theme; f: number}> = ({theme, f}) => {
  if (f < T.grab[1] - 8) return null;
  const s = pipState(f);
  const cx = PIP_X;
  const cy = s.base - 2 * R - 46;
  const t0 = T.grab[1] - 8;
  const d = lerp(f, [t0, t0 + 22], [30, 230], Easing.out(Easing.cubic));
  const o = lerp(f, [t0 + 10, t0 + 26], [1, 0]);
  const stars = Array.from({length: 8}, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    return <Star key={i} x={cx + Math.cos(a) * d} y={cy + Math.sin(a) * d} s={lerp(f, [t0, t0 + 8], [0.2, 1.1])} color={theme.sparkle} theme={theme} o={o} />;
  });
  const hearts = [-1, 1].map((k, i) => {
    const st = T.joy + i * 4;
    if (f < st) return null;
    const p = (f - st) / 24;
    return (
      <Heart key={i} x={cx + k * 175 + Math.sin(p * 6) * 12} y={cy + 120 - p * 260} s={1.6} color={theme.heart} theme={theme} o={lerp(f, [st, st + 4], [0, 1]) * lerp(p, [0.7, 1], [1, 0])} />
    );
  });
  return (
    <g>
      {stars}
      {hearts}
    </g>
  );
};

// ---------- Уся сцена ----------

export const Scene: React.FC<{theme: Theme; frame: number}> = ({theme, frame}) => {
  const f = Math.floor(frame / theme.step) * theme.step;
  const s = pipState(f);
  const zoom = interpolate(f, [0, 300], [1, 1.04], clamp);
  const shadowR = 100 * (1 - Math.min(s.air, 300) / 400);
  return (
    <>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <Defs theme={theme} frame={f} />
      <g filter={theme.sceneFilter ? `url(#${theme.sceneFilter})` : undefined}>
        <g transform={`translate(540 1100) scale(${zoom}) translate(-540 -1100)`}>
          <Background theme={theme} />
          <Tree theme={theme} />
          <Ground theme={theme} />
          {s.sprout < 5 && <ellipse cx={PIP_X} cy={GROUND + 6} rx={shadowR} ry={shadowR * 0.18} fill="#000" opacity={0.18} />}
          <Rain theme={theme} f={f} />
          <Sprout theme={theme} f={f} />
          <Apple theme={theme} f={f} />
          <Pip theme={theme} f={f} />
          <Cloud theme={theme} f={f} />
          <Effects theme={theme} f={f} />
        </g>
        {theme.background === 'glass' && <rect x={0} y={0} width={1080} height={1920} fill="url(#glassLight)" />}
      </g>
    </svg>
    {/* Фактура — готова картинка (scripts/make-textures.py), а не фільтр у кожному кадрі */}
    {(theme.background === 'paper' || theme.background === 'ink' || theme.background === 'clay') && (
      <Img src={staticFile('textures/paper-grain.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: theme.background === 'paper' ? 1 : 0.6}} />
    )}
    </>
  );
};
