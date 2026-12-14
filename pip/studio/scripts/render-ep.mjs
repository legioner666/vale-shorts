// Рендер серії + обкладинки + повна перевірка.  node scripts/render-ep.mjs Pip002 pip-002 20 560
// (останній аргумент — кадр для обкладинки; --cover-only — лише обкладинка)
import {execFileSync} from 'node:child_process';
const [id, key, dur, coverFrame] = process.argv.slice(2);
const run = (args) => execFileSync('npx', ['remotion', ...args], {stdio: ['ignore', 'ignore', 'inherit']});
if (!process.argv.includes('--cover-only')) run(['render', 'src/index.ts', id, `output/${key}.mp4`]);
run(['still', 'src/index.ts', `${id}Cover`, `output/${key}.png`, `--frame=${coverFrame}`]);
execFileSync('node', ['scripts/check-video.mjs', `output/${key}.mp4`, dur], {stdio: 'inherit'});
