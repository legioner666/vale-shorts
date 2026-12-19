// Пакує готовий ролик у чергу публікації (контракт: vale-shorts/pip/README.md).
// Запуск:
//   node scripts/package.mjs --key pip-001 --video output/pip-001.mp4 --cover output/pip-001.png \
//        --meta episodes/pip-001.json --out ../vale-shorts/pip/queue
// Пакет: <out>/<key>/video.mp4, cover.jpg, meta.json. Пакет створюється лише якщо відео пройшло перевірку.
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const arg = (k) => {
  const a = process.argv.find((x) => x.startsWith(`--${k}=`)) ?? process.argv[process.argv.indexOf(`--${k}`) + 1];
  return a?.startsWith(`--${k}=`) ? a.split('=').slice(1).join('=') : a;
};
const key = arg('key');
const video = arg('video');
const cover = arg('cover');
const metaFile = arg('meta');
const outRoot = arg('out');
if (!/^pip-\d{3}$/.test(key ?? '')) throw new Error('--key має бути pip-NNN');
for (const f of [video, cover, metaFile]) if (!f || !fs.existsSync(f)) throw new Error(`немає файлу: ${f}`);

const ep = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
if (!ep.description && ep.hook) ep.description = ep.hook; // повний опис дописує scripts/refresh-meta.py
for (const k of ['title', 'description', 'tags']) if (!ep[k]) throw new Error(`у ${metaFile} немає поля ${k}`);
if (ep.title.length > 100) throw new Error(`title довший за 100 символів (${ep.title.length})`);
if (ep.tags.join(',').length > 450) throw new Error('теги задовгі (ліміт YouTube ~500 символів)');

// 1) повна перевірка відео (формат для телефонів, кожен кадр, звук, тривалість)
const expected = Number(ep.duration_s ?? 0);
const checkOut = execFileSync('node', [new URL('./check-video.mjs', import.meta.url).pathname, video, String(expected || '')], {
  encoding: 'utf8',
});
if (!checkOut.includes('ВІДЕО ГОТОВЕ')) throw new Error('відео не пройшло перевірку');

const dir = path.join(outRoot, key);
fs.mkdirSync(dir, {recursive: true});
fs.copyFileSync(video, path.join(dir, 'video.mp4'));

// 2) обкладинка: JPG 1080×1920 до 2 МБ (вимога YouTube до прев'ю)
let q = 3;
do {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', cover, '-vf', 'scale=1080:1920', '-q:v', String(q), path.join(dir, 'cover.jpg')]);
  q += 2;
} while (fs.statSync(path.join(dir, 'cover.jpg')).size > 2 * 1024 * 1024 && q < 20);

// 3) meta.json
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-of', 'json', path.join(dir, 'video.mp4')]).toString());
const meta = {
  schema: 'pip-queue/1',
  key,
  status: ep.status ?? 'checked', // checked | ready | test | hold
  series: 'Pip & Cloud',
  episode: ep.episode ?? null,
  title: ep.title,
  description: ep.description,
  tags: ep.tags,
  language: ep.language ?? 'en',
  categoryId: ep.categoryId ?? '1', // Film & Animation
  // рішення власника (14.12: так) — з епізоду або з pip/settings.json; null → публікатор блокує
  madeForKids: ep.madeForKids ?? (() => { try { return JSON.parse(fs.readFileSync(path.join(outRoot, '..', 'settings.json'), 'utf8')).madeForKids ?? null; } catch { return null; } })(),
  containsSyntheticMedia: ep.containsSyntheticMedia ?? false,
  publishAfter: ep.publishAfter ?? null,
  files: {
    video: {name: 'video.mp4', sha256: sha(path.join(dir, 'video.mp4')), duration_s: Number(Number(probe.format.duration).toFixed(2)), width: 1080, height: 1920},
    cover: {name: 'cover.jpg', sha256: sha(path.join(dir, 'cover.jpg')), bytes: fs.statSync(path.join(dir, 'cover.jpg')).size},
  },
  checks: checkOut.trim().split('\n').filter((l) => l.startsWith('✓')),
  producedBy: 'claude',
  producedAt: new Date().toISOString(),
  source: 'pip/studio (Remotion)',
};
fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');
console.log(`✓ пакет ${dir}: video.mp4 (${meta.files.video.duration_s} с), cover.jpg (${(meta.files.cover.bytes / 1024).toFixed(0)} КБ), meta.json [${meta.status}]`);
