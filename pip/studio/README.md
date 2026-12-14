# Shorts Studio (Remotion)

Короткі анімаційні ролики без озвучки: прості персонажі, текст на екрані, процедурні звуки.

## Вимоги
- Node.js 18+ (перевірено на 22), npm, FFmpeg
- Python 3 з `opencv-python` (для покадрової перевірки: `pip install opencv-python-headless numpy`)
- ПК або ноутбук із Windows, macOS чи Linux. На Android/Termux рендер Remotion не працює (немає підтримуваного Chrome для ARM-Android).

## Запуск
```bash
npm install
npm run sfx            # згенерувати звуки у public/sfx
npm run studio         # Remotion Studio → http://localhost:3000
npm run render:test    # output/test-clip.mp4 (стиль paper за замовчуванням)
npm run cover:test     # output/test-cover.png
npm run styles         # кадри 5 стилів → output/styles/
npm run check -- output/файл.mp4 10   # перевірка відео перед публікацією
```
Якщо Remotion не може завантажити свій браузер, вкажіть локальний Chrome:
`REMOTION_CHROME=/шлях/до/chrome npm run render:test` (Windows PowerShell: `$env:REMOTION_CHROME="C:\...\chrome.exe"; npm run render:test`).

## Параметри ролика
`style`: clean | pixel | paper | ink | clay | glass, `lang`: en | uk, `sound`: true | false
```bash
npx remotion render TestClip output/test-uk-clay.mp4 --props='{"style":"clay","lang":"uk","sound":true}'
```

## Структура
- `CHANNEL.md` — правила каналу · `SOURCES.md` — джерела й ліцензії
- `src/Scene.tsx` — персонажі та сцена · `src/themes.ts` — стилі · `src/story.ts` — таймінги, тексти, звуки
- `src/Caption.tsx` — підписи · `src/Root.tsx` — композиції · `src/Defs.tsx` — SVG-фільтри стилів
- `scripts/` — генератор звуків і рендер стилів · `public/` — шрифти та звуки · `output/` — готові файли

## Перевірка перед публікацією
`npm run render:test` після рендеру сам запускає `scripts/check-video.mjs`, який перевіряє:
формат для телефонів (H.264, yuv420p, обмежений діапазон), розмір, fps, тривалість, наявність звуку,
повне декодування й **кожен кадр на «плитки»** (зламаний рендер Chrome). Відео з помилками не можна відправляти.

Рендер іде в один потік (`remotion.config.ts`): паралельний рендер Chrome ламав кадри паперового стилю.
10-секундний ролик у стилі paper рендериться приблизно 2–2,5 хв.
