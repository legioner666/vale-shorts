import {continueRender, delayRender, staticFile} from 'remotion';

// Локальні шрифти з public/fonts (усі з підтримкою кирилиці, ліцензії в SOURCES.md).
const FONTS: Array<[string, string]> = [
  ['FiraBlack', 'fonts/FiraSans-Black.ttf'],
  ['ComicBold', 'fonts/ComicRelief-Bold.ttf'],
  ['LoraItalic', 'fonts/Lora-Italic-Variable.ttf'],
  ['Unifont', 'fonts/unifont.otf'],
];

let loaded = false;

export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('fonts');
  Promise.all(
    FONTS.map(([family, file]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, {
        weight: family === 'LoraItalic' ? '400 700' : 'normal',
        style: family === 'LoraItalic' ? 'italic' : 'normal',
      });
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
