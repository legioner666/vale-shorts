// Перевірка готового відео перед відправкою: формат для телефонів, розмір, fps, тривалість, звук.
// Також переносить індекс (moov) на початок файлу, щоб відео одразу грало в месенджерах і браузері.
// Запуск: node scripts/check-video.mjs output/файл.mp4 [очікувана_тривалість_с]
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const file = process.argv[2];
const expected = Number(process.argv[3] ?? 0);
if (!file || !fs.existsSync(file)) {
  console.error('✗ файл не знайдено:', file);
  process.exit(1);
}

const probe = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).toString(),
);
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const dur = Number(probe.format.duration);
const [num, den] = v.r_frame_rate.split('/').map(Number);

const checks = [
  ['кодек H.264', v.codec_name === 'h264', v.codec_name],
  ['піксельний формат yuv420p', v.pix_fmt === 'yuv420p', v.pix_fmt],
  ['обмежений діапазон (tv)', v.color_range === 'tv', v.color_range],
  ['розмір 1080×1920', v.width === 1080 && v.height === 1920, `${v.width}×${v.height}`],
  ['30 fps', num / den === 30, v.r_frame_rate],
  ['є звук AAC', a?.codec_name === 'aac', a?.codec_name ?? 'немає'],
  ['тривалість', !expected || Math.abs(dur - expected) < 0.1, dur.toFixed(2) + ' с'],
];

let ok = true;
for (const [name, pass, val] of checks) {
  console.log(`${pass ? '✓' : '✗'} ${name}: ${val}`);
  if (!pass) ok = false;
}

// повне декодування без помилок
try {
  const err = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'null', '-'], {stdio: ['ignore', 'pipe', 'pipe']}).toString();
  console.log(err.trim() ? `✗ помилки декодування: ${err.trim()}` : '✓ декодується без помилок');
  if (err.trim()) ok = false;
} catch (e) {
  console.log('✗ не декодується');
  ok = false;
}

// кожен кадр: пошук «плиток» (зламаний рендер Chrome)
try {
  console.log(execFileSync('python3', ['-I', new URL('./check-tiles.py', import.meta.url).pathname, file]).toString().trim());
} catch (e) {
  console.log((e.stdout ?? '').toString().trim() || '✗ перевірка кадрів не запустилась (потрібні python3 і opencv-python)');
  ok = false;
}

// faststart: індекс на початок (без перекодування)
const tmp = file.replace(/\.mp4$/, '.faststart.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-c', 'copy', '-movflags', '+faststart', tmp]);
fs.renameSync(tmp, file);
console.log('✓ faststart');

if (!ok) {
  console.error('ВІДЕО НЕ ПРОЙШЛО ПЕРЕВІРКУ — не відправляти.');
  process.exit(1);
}
console.log('ВІДЕО ГОТОВЕ.');
