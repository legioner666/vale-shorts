// Кадри серії для перегляду до повного рендеру + аркуш.
// node scripts/frames.mjs Pip002 30,100,200 [out=/tmp/frames]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [id, list, outArg] = process.argv.slice(2);
const out = path.resolve(outArg ?? 'output/frames');
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.REMOTION_CHROME || null;
const chromeMode = browserExecutable ? 'chrome-for-testing' : 'headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromeMode});
const files = [];
for (const fr of list.split(',').map(Number)) {
  const file = path.join(out, `${id}-${String(fr).padStart(3, '0')}.png`);
  await renderStill({composition, serveUrl, output: file, frame: fr, browserExecutable, chromeMode, overwrite: true});
  files.push(file);
}
const inputs = files.flatMap((f) => ['-i', f]);
const sc = files.map((_, i) => `[${i}:v]scale=270:480[v${i}]`).join(';');
const filter = files.length > 1 ? `${sc};${files.map((_, i) => `[v${i}]`).join('')}hstack=inputs=${files.length}` : '[0:v]scale=270:480';
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filter, path.join(out, `${id}-sheet.png`)]);
console.log('✓', path.join(out, `${id}-sheet.png`));
