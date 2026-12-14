import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from './story';
import {Theme} from './themes';

// Великий читабельний текст у верхній безпечній зоні (поза інтерфейсом Shorts/TikTok).
export const Caption: React.FC<{
  theme: Theme;
  text: string;
  local: number; // кадр від початку цього підпису
  len: number; // тривалість підпису в кадрах
  top?: number;
  size?: number;
  animate?: boolean;
}> = ({theme, text, local, len, top = 260, size, animate = true}) => {
  const ts = theme.text;
  const f = Math.floor(local / theme.step) * theme.step;
  const inK = animate ? spring({frame: f, fps: FPS, config: {damping: 11, mass: 0.6}}) : 1;
  const outK = animate ? interpolate(f, [len - 6, len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const isLast = !animate || len >= 9999;
  const scale = interpolate(inK, [0, 1], [0.6, 1]) * (isLast ? 1 : interpolate(outK, [0, 1], [0.85, 1]));
  const opacity = Math.min(inK * 1.5, 1) * (isLast ? 1 : outK);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          padding: ts.bg === 'transparent' ? '0 20px' : '26px 44px 30px',
          background: ts.bg,
          border: ts.border,
          borderRadius: ts.radius,
          boxShadow: ts.shadow,
          color: ts.color,
          fontFamily: ts.font,
          fontWeight: ts.font === 'LoraItalic' ? 700 : 'normal',
          fontStyle: ts.font === 'LoraItalic' ? 'italic' : 'normal',
          fontSize: size ?? ts.size,
          lineHeight: 1.08,
          textAlign: 'center',
          textTransform: ts.upper ? 'uppercase' : 'none',
          letterSpacing: ts.letterSpacing ?? 0,
          transform: `rotate(${ts.rotate}deg) scale(${scale})`,
          textShadow: theme.id === 'ink' ? '0 0 18px #f3ead7, 0 0 6px #f3ead7' : undefined,
          WebkitFontSmoothing: theme.id === 'pixel' ? 'none' : 'antialiased',
        }}
      >
        {text}
      </div>
    </div>
  );
};
