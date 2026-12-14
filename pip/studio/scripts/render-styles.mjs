// Рендерить кадри-прев'ю для всіх стилів (один бандл на всі кадри) і збирає контактний аркуш.
// Запуск: npm run styles   [REMOTION_CHROME=/шлях/до/chrome]
// Аргументи (необов'язково): --styles=pixel,paper --frames=120,292 --lang=uk --out=output/styles
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=')[1];
const styles = arg('styles', 'pixel,paper,ink,clay,glass').split(',');
const frames = arg('frames', '120,292').split(',').map(Number);
const lang = arg('lang', 'en');
const out = path.resolve(arg('out', 'output/styles'));
fs.mkdirSync(out, {recursive: true});

const browserExecutable = process.env.REMOTION_CHROME || null;
const chromeMode = browserExecutable ? 'chrome-for-testing' : 'headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});

for (const style of styles) {
  for (const at of frames) {
    const inputProps = {style, lang, at};
    const composition = await selectComposition({serveUrl, id: 'StyleFrame', inputProps, browserExecutable, chromeMode});
    const file = path.join(out, `${style}-${String(at).padStart(3, '0')}.png`);
    await renderStill({composition, serveUrl, output: file, inputProps, browserExecutable, chromeMode, overwrite: true});
    console.log('✓', path.relative(process.cwd(), file));
  }
}

// Контактний аркуш: рядок на кожен кадр, стилі по горизонталі.
if (styles.length > 1) {
  for (const at of frames) {
    const inputs = styles.flatMap((s) => ['-i', path.join(out, `${s}-${String(at).padStart(3, '0')}.png`)]);
    const scaled = styles.map((_, i) => `[${i}:v]scale=432:768[v${i}]`).join(';');
    const stack = styles.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${styles.length}`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `${scaled};${stack}`, path.join(out, `sheet-${at}.png`)]);
    console.log('✓ sheet', at);
  }
}
