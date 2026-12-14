// Сценарій тестового ролика «Піп і яблуко» — таймінги в кадрах (30 fps, 300 кадрів = 10 с).

export const FPS = 30;
export const DURATION = 300;
export const W = 1080;
export const H = 1920;

export type Lang = 'en' | 'uk';

export const CAPTIONS: Record<Lang, Array<{from: number; to: number; text: string}>> = {
  en: [
    {from: 0, to: 90, text: 'Pip wants the apple'},
    {from: 90, to: 180, text: 'Jump! Still too high…'},
    {from: 180, to: 262, text: 'A friend can help'},
    {from: 262, to: 300, text: "Together it's easier!"},
  ],
  uk: [
    {from: 0, to: 90, text: 'Піп хоче яблуко'},
    {from: 90, to: 180, text: 'Стриб! Зависоко…'},
    {from: 180, to: 262, text: 'Друг допоможе'},
    {from: 262, to: 300, text: 'Разом — легше!'},
  ],
};

export const COVER_TITLE: Record<Lang, [string, string]> = {
  en: ['Pip & the Apple', 'a tiny story'],
  uk: ['Піп і яблуко', 'маленька історія'],
};

// Ключові моменти
export const T = {
  jump1: [98, 118] as const,
  jump2: [132, 154] as const,
  sad: [156, 196] as const,
  cloudIn: [180, 204] as const,
  rain: [204, 248] as const,
  grow: [226, 262] as const,
  reach: [262, 272] as const,
  grab: [270, 282] as const,
  joy: 282,
};

// Звуки: [кадр, файл, гучність]
export const SFX: Array<[number, string, number]> = [
  [2, 'pop.wav', 0.6],
  [90, 'pop.wav', 0.6],
  [96, 'boing.wav', 0.8],
  [117, 'thud.wav', 0.7],
  [130, 'boing.wav', 0.8],
  [153, 'thud.wav', 0.7],
  [158, 'sad.wav', 0.55],
  [180, 'whoosh.wav', 0.7],
  [182, 'pop.wav', 0.5],
  [204, 'rain.wav', 0.6],
  [226, 'grow.wav', 0.7],
  [262, 'pop.wav', 0.6],
  [270, 'pluck.wav', 0.8],
  [274, 'chime.wav', 0.7],
];
