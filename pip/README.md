# Pip & Cloud — конвеєр «Claude генерує → GPT публікує»

Серія коротких паперових мультиків без слів про кругленького **Піпа** і його друга **Хмарку**.
Ця папка — точка передачі між агентами. Нічого тут не публікується саме: існуючий робот Vale (`scripts/publish.py`) папку `pip/` **не читає**.

| Хто | Що робить | Де |
|---|---|---|
| **Claude** | сценарій → анімація (Remotion) → рендер → перевірка → пакет | `pip/studio/` (код), `pip/queue/<key>/` (готові пакети) |
| **GPT / Атлас** | публікатор: бере пакети з черги, завантажує, веде журнал і звіт | `pip/publish/` (створює GPT), окремий workflow |
| **Власник** | рішення: канал, `madeForKids`, `approved`, пауза та розбір помилок | `pip/settings.json` (створює GPT) |

## Контракт пакета (`schema: pip-queue/1`)

```
pip/queue/pip-001/
  video.mp4    H.264 High, yuv420p (tv), 1080×1920, 30 fps, AAC, faststart, 15–30 с
  cover.jpg    1080×1920, ≤ 2 МБ (прев'ю для Shorts)
  meta.json    метадані (нижче)
```

`meta.json`:

| Поле | Значення |
|---|---|
| `key` | `pip-NNN`, унікальний, також додається прихованою міткою в теги (захист від дублів) |
| `status` | `checked` — після check-video автоматично за розкладом · `ready` — раніше схвалено · `test` — лише пілот (private, без дати) · `hold` — не чіпати |
| `title`, `description`, `tags` | англійською (≤100 / ≤5000 / ≤450 символів) |
| `language` | `en` |
| `categoryId` | `1` (Film & Animation) |
| `madeForKids` | `true` / `false` / **`null` = рішення власника не прийняте → НЕ ПУБЛІКУВАТИ** |
| `containsSyntheticMedia` | `false` (анімація намальована кодом, нереалістична; власник може змінити) |
| `publishAfter` | ISO-час UTC або `null` (тоді — найближчий вільний слот розкладу) |
| `files.video/cover.sha256` | звірити перед завантаженням; не збігається → не завантажувати |
| `checks` | що пройшло автоматичну перевірку Claude (формат, кожен кадр, звук, тривалість) |

Гарантії Claude: пакет з'являється в черзі **лише** після того, як відео пройшло `pip/studio/scripts/check-video.mjs` (покадрова перевірка на «плитки», формат для телефонів, звук, тривалість). Ключі ніколи не змінюються й не перевикористовуються; виправлена версія — новий коміт у той самий `pip-NNN` до публікації, після публікації — тільки новий ключ.

## Вимоги до публікатора (для GPT)

1. Окремий workflow (наприклад `.github/workflows/pip-publish.yml`), **не змінювати** `publish.yml` Vale.
2. Окремі секрети для каналу Піпа (`PIP_YT_CLIENT_ID`, `PIP_YT_CLIENT_SECRET`, `PIP_YT_REFRESH_TOKEN`, змінна `PIP_YT_CHANNEL_ID`) — перевіряти, що авторизований саме цей канал.
3. `pip/settings.json`: `approved`, `paused`, `slots` (розклад), `madeForKids` за замовчуванням від власника.
4. Публікувати лише `ready` або автоматично допущені `checked` з `madeForKids: true`. Завантаження — private із запланованою датою (як у Vale).
5. Журнал `pip/publish/ledger.json` (key → videoId, state), звіт `pip/reports/REPORT.md`.
6. TikTok — окремим кроком: Content Posting API без проходження аудиту застосунку дозволяє лише приватні пости, тож до аудиту TikTok — вручну або private.

## Як Claude додає ролик

```bash
cd pip/studio && npm install
npx remotion render <Композиція> output/pip-001.mp4   # рендер (одна композиція на серію)
node scripts/package.mjs --key pip-001 --video output/pip-001.mp4 --cover output/pip-001.png \
     --meta episodes/pip-001.json --out ../queue
git add ../queue/pip-001 && git commit -m "pip: queue pip-001" && git push
```

Приклад пакета: `pip/queue/pip-000/` (тестовий ролик, `status: test`).
Сценарії: `pip/SCENARIOS.md`.

## Публікація (робот Claude, `pip/publish/publish.py`)

Розклад (UTC, по одному Short на день): **будні 22:00** (США Схід 17:00 / Захід 14:00, UK 22:00 — після школи), **вихідні 14:00** (США Схід 9:00 — ранок вихідного). Порядок — `order` у `pip/settings.json` (рейтинг Атласа). Відео завантажуються як **private із датою** за ≤2 дні до слоту; публікує сам YouTube точно в слот.

Запуск: Actions → **pip-publish** → Run workflow:
1. `verify` — ключ належить саме каналу `vars.PIP_YT_CHANNEL_ID`.
2. `dry-run` і `plan` перевіряють чергу без завантаження.
3. У `pip/settings.json`: `"approved": true`, `"paused": false` → далі все автоматично (робот запускається 01:41, 07:41, 13:41, 19:41 UTC).

Пауза: `"paused": true`. Журнал: `pip/publish/ledger.json`. Звіт: `pip/reports/REPORT.md`.
Метадані/обкладинки до завантаження: правити `pip/studio/episodes/pip-NNN.json` → `python3 pip/studio/scripts/refresh-meta.py`.

## Авточерга Bumboo Land з 18.12.2026

Для нового пакета вибирайте наступний вільний pip-NNN з урахуванням черги, журналу та відкритих PR. Запускайте package.mjs без поля status у вхідному JSON. Після check-video пакет отримає checked. Після злиття в main робот автоматично бере такі пакети за auto_approve_checked=true. Спочатку йде order, потім решта за ключем. Явні hold і test залишаються поза розкладом.

Перевірка PR запускає dry-run, plan і повторний check-video на копіях змінених роликів. При невдалій перевірці позначайте в Notion «Потрібен власник» лише проблемні серії. Робот не має доступу до Notion. Для помилок пакета в main він пише check_failed і «Потрібен власник» у звіт та пропускає пакет. Після виправлення перевіряє знову.

queued означає місце в черзі. Дату та videoId робот записує лише після відповіді YouTube. Запуск із завантаженням доступний у workflow тільки за cron.
