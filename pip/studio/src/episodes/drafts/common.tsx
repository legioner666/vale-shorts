// Спільне для чернеток 2026-12-16: кімната (стіна, вікно, підлога).
import React from 'react';
import {Ground} from '../../lib/kit';
import {Theme} from '../../themes';
import {paper} from '../../lib/kit';

export const roomTheme = paper({sky: ['#f1dcc0', '#fbf1de'], hill: '#efdcbc', ground: '#c99b6d', groundDark: '#b08257'});

export const Room: React.FC<{theme: Theme; windowX?: number}> = ({theme: t, windowX = 700}) => (
  <g>
    <g filter="url(#paper)">
      <rect x={windowX} y={560} width={280} height={340} rx={14} fill="#bfe0ec" />
      <rect x={windowX} y={560} width={280} height={340} rx={14} fill="none" stroke="#fbf7ef" strokeWidth={22} />
      <line x1={windowX + 140} y1={560} x2={windowX + 140} y2={900} stroke="#fbf7ef" strokeWidth={14} />
      <line x1={windowX} y1={730} x2={windowX + 280} y2={730} stroke="#fbf7ef" strokeWidth={14} />
      <rect x={-20} y={1452} width={1120} height={40} fill="#e6cfa6" />
    </g>
    <Ground theme={t} tufts={[]} flowers={false} />
  </g>
);
