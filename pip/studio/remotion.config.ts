import {Config} from '@remotion/cli/config';

// Відео: H.264, якісний JPEG для кадрів, перезапис готових файлів дозволено.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(18);
// Стандартний для телефонів формат: yuv420p, обмежений діапазон, BT.709.
// Без цього з JPEG-кадрів виходить yuvj420p, який Android-плеєри показують «плитками».
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
// Один потік: при паралельному рендері Chrome іноді видає кадри «плитками» (перевірено на стилі paper).
Config.setConcurrency(1);

// Якщо Remotion не може завантажити свій браузер (офлайн або обмежена мережа),
// вкажіть локальний Chrome через змінну середовища:
//   REMOTION_CHROME=/usr/bin/google-chrome npm run render:test
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
  Config.setChromeMode('chrome-for-testing');
}
