// Візуальні стилі. Один і той самий сценарій малюється будь-яким стилем —
// змінюються лише кольори, обведення, фільтри, шрифт і «крок» анімації.

export type StyleId = 'clean' | 'pixel' | 'paper' | 'ink' | 'clay' | 'glass';

export type TextStyle = {
  font: string; // назва @font-face з src/fonts.ts
  size: number;
  color: string;
  bg: string;
  border: string;
  shadow: string;
  radius: number;
  rotate: number;
  upper: boolean;
  letterSpacing?: number;
};

export type Theme = {
  id: StyleId;
  label: string;
  sky: [string, string];
  hill: string;
  ground: string;
  groundDark: string;
  blob: string;
  blobShade: string;
  cheek: string;
  eye: string;
  trunk: string;
  leaf: string;
  leafDark: string;
  apple: string;
  cloud: string;
  rain: string;
  stem: string;
  sparkle: string;
  heart: string;
  outline: string;
  outlineW: number;
  step: number; // 1 = кожен кадр, 2 = «на двійках», 3 = «на трійках»
  sceneFilter?: string; // фільтр на всю сцену
  shapeFilter?: string; // фільтр на персонажів і предмети
  background: 'gradient' | 'paper' | 'ink' | 'clay' | 'glass';
  text: TextStyle;
};

const baseText: TextStyle = {
  font: 'FiraBlack',
  size: 92,
  color: '#ffffff',
  bg: '#2b2340',
  border: 'none',
  shadow: '0 10px 0 rgba(0,0,0,0.25)',
  radius: 36,
  rotate: 0,
  upper: false,
};

export const THEMES: Record<StyleId, Theme> = {
  clean: {
    id: 'clean',
    label: 'Чистий вектор (тестовий)',
    sky: ['#8fd3ff', '#e6f6ff'],
    hill: '#a6e3a1',
    ground: '#6cc070',
    groundDark: '#4f9e57',
    blob: '#ff9f43',
    blobShade: '#ee7f1f',
    cheek: '#ff6b6b',
    eye: '#2b2340',
    trunk: '#8a5a3b',
    leaf: '#3fae5a',
    leafDark: '#2e8b47',
    apple: '#e63946',
    cloud: '#ffffff',
    rain: '#4aa3ff',
    stem: '#5cc15f',
    sparkle: '#ffd166',
    heart: '#ff5d8f',
    outline: '#2b2340',
    outlineW: 7,
    step: 1,
    background: 'gradient',
    text: baseText,
  },
  pixel: {
    id: 'pixel',
    label: 'Піксель-арт',
    sky: ['#3b5dc9', '#41a6f6'],
    hill: '#38b764',
    ground: '#257179',
    groundDark: '#29366f',
    blob: '#ef7d57',
    blobShade: '#b13e53',
    cheek: '#b13e53',
    eye: '#1a1c2c',
    trunk: '#5d275d',
    leaf: '#38b764',
    leafDark: '#257179',
    apple: '#b13e53',
    cloud: '#f4f4f4',
    rain: '#73eff7',
    stem: '#a7f070',
    sparkle: '#ffcd75',
    heart: '#ef7d57',
    outline: '#1a1c2c',
    outlineW: 12,
    step: 3,
    sceneFilter: 'pixelate',
    background: 'gradient',
    text: {
      ...baseText,
      font: 'Unifont',
      size: 96,
      color: '#ffcd75',
      bg: '#1a1c2c',
      border: '8px solid #f4f4f4',
      shadow: '12px 12px 0 #000000',
      radius: 0,
      upper: true,
    },
  },
  paper: {
    id: 'paper',
    label: 'Паперова аплікація',
    sky: ['#9fc9d8', '#cfe5ea'],
    hill: '#b7cf8f',
    ground: '#8fb26b',
    groundDark: '#6f9450',
    blob: '#f2a65a',
    blobShade: '#d9843a',
    cheek: '#e76f6f',
    eye: '#3a2e2a',
    trunk: '#9b6b4a',
    leaf: '#6aa84f',
    leafDark: '#4f8a3a',
    apple: '#d1495b',
    cloud: '#fbf7ef',
    rain: '#6aa7c9',
    stem: '#7cbf5a',
    sparkle: '#f6c85f',
    heart: '#e56b8a',
    outline: 'none',
    outlineW: 0,
    step: 2,
    shapeFilter: 'paper',
    background: 'paper',
    text: {
      ...baseText,
      font: 'ComicBold',
      size: 96,
      color: '#3a2e2a',
      bg: '#fbf7ef',
      shadow: '8px 12px 10px rgba(0,0,0,0.30)',
      radius: 6,
      rotate: -2.5,
    },
  },
  ink: {
    id: 'ink',
    label: 'Туш і малюнок від руки',
    sky: ['#f3ead7', '#f3ead7'],
    hill: '#e5dcc3',
    ground: '#e9dfc6',
    groundDark: '#d8ccaf',
    blob: '#f6c99b',
    blobShade: '#ecb07a',
    cheek: '#e9a1a1',
    eye: '#161616',
    trunk: '#cdb79a',
    leaf: '#b9d3a8',
    leafDark: '#9fbf8c',
    apple: '#e58e8e',
    cloud: '#fbf8f0',
    rain: '#161616',
    stem: '#b9d3a8',
    sparkle: '#161616',
    heart: '#e58e8e',
    outline: '#161616',
    outlineW: 6,
    step: 2,
    sceneFilter: 'boil',
    background: 'ink',
    text: {
      ...baseText,
      font: 'LoraItalic',
      size: 104,
      color: '#161616',
      bg: 'transparent',
      shadow: 'none',
      radius: 0,
    },
  },
  clay: {
    id: 'clay',
    label: 'Пластилінова анімація',
    sky: ['#ffd6a5', '#ffeccf'],
    hill: '#9bd18b',
    ground: '#7bbf6a',
    groundDark: '#5c9f4e',
    blob: '#ff8a5b',
    blobShade: '#e56a3c',
    cheek: '#ff5d73',
    eye: '#2d1e2f',
    trunk: '#a86b45',
    leaf: '#4fbf6a',
    leafDark: '#3a9a52',
    apple: '#ff3b4f',
    cloud: '#ffffff',
    rain: '#58b4ff',
    stem: '#6fd36a',
    sparkle: '#ffd23f',
    heart: '#ff4f8b',
    outline: 'none',
    outlineW: 0,
    step: 2,
    shapeFilter: 'clay',
    background: 'clay',
    text: {
      ...baseText,
      font: 'FiraBlack',
      size: 100,
      color: '#ffffff',
      bg: '#ff8a5b',
      shadow: 'inset 0 -14px 0 rgba(0,0,0,0.18), 0 14px 0 #c8532b',
      radius: 60,
    },
  },
  glass: {
    id: 'glass',
    label: 'Вітраж',
    sky: ['#1d3f8f', '#2a7fb8'],
    hill: '#1f8f6b',
    ground: '#2f9e44',
    groundDark: '#1b6b2e',
    blob: '#ff9f1c',
    blobShade: '#e07a00',
    cheek: '#e63946',
    eye: '#121212',
    trunk: '#7a3e1d',
    leaf: '#2fbf71',
    leafDark: '#168a4f',
    apple: '#d7263d',
    cloud: '#e8f4ff',
    rain: '#9ad1ff',
    stem: '#55d66b',
    sparkle: '#ffd23f',
    heart: '#ff4d6d',
    outline: '#121212',
    outlineW: 14,
    step: 1,
    shapeFilter: 'glass',
    background: 'glass',
    text: {
      ...baseText,
      font: 'FiraBlack',
      size: 96,
      color: '#ffd23f',
      bg: '#121212',
      border: '10px solid #b08d3c',
      shadow: '0 0 40px rgba(255,210,63,0.45)',
      radius: 18,
      upper: true,
    },
  },
};

export const STYLE_ORDER: StyleId[] = ['pixel', 'paper', 'ink', 'clay', 'glass'];
