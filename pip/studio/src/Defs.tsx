import React from 'react';
import {random} from 'remotion';
import {Theme} from './themes';

// SVG-фільтри для стилів. `frame` потрібен для «кипіння» ліній туші.
export const Defs: React.FC<{theme: Theme; frame: number}> = ({theme, frame}) => {
  const boilSeed = Math.floor(frame / 4) % 7;
  return (
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={theme.sky[0]} />
        <stop offset="1" stopColor={theme.sky[1]} />
      </linearGradient>

      {/* Піксель-арт: блоки 12×12 px */}
      <filter id="pixelate" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse">
        <feFlood x="5" y="5" width="2" height="2" />
        <feComposite width="12" height="12" />
        <feTile result="tile" />
        <feComposite in="SourceGraphic" in2="tile" operator="in" />
        <feMorphology operator="dilate" radius="5" />
      </filter>

      {/* Туш: тремтіння лінії, що змінюється кожні 4 кадри */}
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed={boilSeed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      {/* Папір: нерівний край + тінь від шару */}
      <filter id="paper" x="-15%" y="-15%" width="130%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feDropShadow in="d" dx="6" dy="10" stdDeviation="6" floodColor="#000" floodOpacity="0.35" />
      </filter>

      {/* Пластилін: об'єм, блиск, відбитки пальців */}
      <filter id="clay" x="-15%" y="-15%" width="130%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="blur" />
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="noise" />
        <feComposite in="blur" in2="noise" operator="arithmetic" k2="1" k3="0.18" result="height" />
        <feDiffuseLighting in="height" surfaceScale="7" diffuseConstant="1" lightingColor="#ffffff" result="diff">
          <feDistantLight azimuth="235" elevation="55" />
        </feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="diff" operator="arithmetic" k1="1.25" result="lit" />
        <feSpecularLighting in="height" surfaceScale="7" specularConstant="0.55" specularExponent="24" lightingColor="#ffffff" result="spec">
          <feDistantLight azimuth="235" elevation="55" />
        </feSpecularLighting>
        <feComposite in="lit" in2="spec" operator="arithmetic" k2="1" k3="0.8" result="shiny" />
        <feComposite in="shiny" in2="SourceAlpha" operator="in" result="body" />
        <feDropShadow in="body" dx="0" dy="12" stdDeviation="9" floodColor="#4a2a10" floodOpacity="0.35" />
      </filter>

      {/* Вітраж: світло крізь скло, нерівна товщина скла */}
      <filter id="glass" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="22" result="b" />
        <feColorMatrix in="b" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="arithmetic" k1="0.6" k2="0.65" result="lit" />
        <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="11" result="n" />
        <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="ng" />
        <feComposite in="lit" in2="ng" operator="arithmetic" k1="0.45" k2="0.78" result="mott" />
        <feComposite in="mott" in2="SourceAlpha" operator="in" />
      </filter>

      {/* Зерно паперу / фактура */}
      <filter id="grain" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="5" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  -0.9 0 0 0 0.5" />
      </filter>
      <filter id="fibers" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="3" seed="9" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0 0.3  -0.8 0 0 0 0.4" />
      </filter>

      <radialGradient id="glassLight" cx="0.5" cy="0.25" r="0.75">
        <stop offset="0" stopColor="#fff6d0" stopOpacity="0.45" />
        <stop offset="1" stopColor="#fff6d0" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
};

// Мозаїка вітража для фону: детерміновані трикутники.
export const GlassBackground: React.FC<{theme: Theme}> = ({theme}) => {
  const cols = 7;
  const rows = 12;
  const cw = 1080 / (cols - 1);
  const ch = 1920 / (rows - 1);
  const pts: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const edgeX = c === 0 || c === cols - 1;
      const edgeY = r === 0 || r === rows - 1;
      const jx = edgeX ? 0 : (random(`gx${r}-${c}`) - 0.5) * cw * 0.6;
      const jy = edgeY ? 0 : (random(`gy${r}-${c}`) - 0.5) * ch * 0.6;
      pts.push([c * cw + jx, r * ch + jy]);
    }
  }
  const skyCols = ['#1d3f8f', '#24508f', '#2a5fb0', '#2a7fb8', '#3b8fd0', '#1f4aa0'];
  const groundCols = ['#2f9e44', '#1b6b2e', '#3fae5a', '#24803a'];
  const tris: React.ReactNode[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = pts[r * cols + c];
      const b = pts[r * cols + c + 1];
      const d = pts[(r + 1) * cols + c];
      const e = pts[(r + 1) * cols + c + 1];
      const flip = random(`gf${r}-${c}`) > 0.5;
      const pairs = flip ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      pairs.forEach((tri, i) => {
        const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const pal = cy > 1500 ? groundCols : skyCols;
        const col = pal[Math.floor(random(`gc${r}-${c}-${i}`) * pal.length)];
        tris.push(
          <polygon
            key={`${r}-${c}-${i}`}
            points={tri.map((p) => p.join(',')).join(' ')}
            fill={col}
            stroke={theme.outline}
            strokeWidth={10}
            strokeLinejoin="round"
          />,
        );
      });
    }
  }
  return (
    <g filter="url(#glass)">
      {tris}
    </g>
  );
};
