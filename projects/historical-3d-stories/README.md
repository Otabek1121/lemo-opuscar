# Historical 3D Stories: конвейер исторических 3D Shorts

Повторяемый конвейер: **история → факты → сценарий (UZ/RU/EN) → раскадровка → промпты → keyframes → видео → озвучка → Remotion → FFmpeg → MP4 9:16**.
Стиль канала: премиальный кинематографичный стилизованный 3D исторический документальный ([style/STYLE_BIBLE.md](style/STYLE_BIBLE.md)).

Один файл на историю — `stories/<id>/story.json`. Всё остальное (сценарий, субтитры, промпты, таймлайн для монтажа) генерируется из него скриптом, поэтому правка текста в одном месте обновляет всё сразу.

## Структура

```
historical-3d-stories/
├── README.md                 ← этот файл
├── GENERATION.md             ← платная генерация картинок/видео (только с разрешения)
├── research/STORIES_10.md    ← 10 историй, оценка, почему выбраны 5
├── style/
│   ├── STYLE_BIBLE.md        ← визуальный стиль, постоянство персонажей, звук, субтитры
│   └── style.json            ← префиксы/негатив для промптов (читает build_story.py)
├── stories/<id>/
│   ├── story.json            ← ИСТОЧНИК: факты, источники, персонажи, кадры, VO ×3, SFX
│   ├── SCRIPT.md             ← (генерируется) полный сценарий по 10 пунктам
│   ├── subs/{uz,ru,en}.srt   ← (генерируется) субтитры
│   ├── prompts/images.jsonl  ← (генерируется) промпт keyframe на каждый кадр
│   ├── prompts/videos.jsonl  ← (генерируется) промпт image-to-video на каждый кадр
│   ├── timeline_{lang}.json  ← (генерируется) таймлайн для Remotion
│   ├── keyframes/shot-XX.png ← результаты генерации картинок
│   ├── clips/shot-XX.mp4     ← результаты генерации видео (после fit_clip.sh)
│   ├── voice/{lang}/shot-XX.wav ← озвучка
│   └── music.mp3             ← музыка (по желанию)
├── assets/
│   ├── characters/<story>/<id>.png ← листы персонажей (референсы)
│   └── sfx/<slug>.mp3        ← библиотека звуков; имя = название из сценария
├── pipeline/
│   ├── scripts/build_story.py ← story.json → SCRIPT.md, srt, промпты, таймлайны
│   ├── scripts/tts.py         ← озвучка кадров (Gapiring m1 / edge-tts)
│   ├── scripts/fit_clip.sh    ← подгонка сгенерированного клипа под кадр
│   ├── scripts/post.sh        ← финальный FFmpeg: −14 LUFS, H.264, faststart
│   ├── scripts/storyboard.py  ← HTML-раскадровка всех историй для просмотра
│   └── remotion/              ← монтаж: клипы + голос + SFX + музыка + субтитры
└── out/                       ← готовые MP4
```

## Установка (Mac)

```bash
cd ~/Desktop/lemo-opuscar/projects/historical-3d-stories
brew install ffmpeg            # если ещё нет
pip3 install edge-tts          # озвучка RU/EN и запасная UZ
cd pipeline/remotion && npm install && cd ../..
```
Узбекский голос Gapiring m1 берётся из студии `~/Desktop/uzbek-vois` (пакет `uzdub`). Если она лежит в другом месте: `export UZDUB_DIR=/путь/к/uzbek-vois`.

## Запуск: одна история от начала до MP4

```bash
# 1. Пересобрать сценарий, субтитры, промпты, таймлайны (после любой правки story.json)
python3 pipeline/scripts/build_story.py 01-temur-tomb

# 2. Озвучка (бесплатно). UZ: Gapiring m1, RU/EN: edge-tts
python3 pipeline/scripts/tts.py 01-temur-tomb uz
python3 pipeline/scripts/build_story.py 01-temur-tomb      # тайминг и субтитры по реальному голосу

# 3. Аниматик (без генерации): карточки раскадровки + голос + субтитры
cd pipeline/remotion
npm run studio                          # превью в браузере
npm run render -- 01-temur-tomb uz      # → out/01-temur-tomb_uz.mp4

# 4. Генерация картинок и видео — см. GENERATION.md (платно, только после ОК)
#    keyframes/shot-XX.png и clips/shot-XX.mp4 → снова build_story.py → render

# 5. Финальный проход FFmpeg
cd ../..
sh pipeline/scripts/post.sh out/01-temur-tomb_uz.mp4   # → out/01-temur-tomb_uz_final.mp4
```

Если Remotion не находит Chrome: `REMOTION_CHROME=/путь/к/chrome npm run render -- ...`.

## Фильм целиком кодом (бесплатно, без ИИ-генерации)

Для истории 01 готов полный 3D-фильм, сделанный кодом: Three.js внутри Remotion (`pipeline/remotion/src/films/`).
`kit.tsx` содержит общие детали: камеру, фигурки персонажей, купол Гур-Эмир, свет, пыль и текстуры. В `temur/shots.tsx` лежат 14 кадров.
Музыку и звуки генерирует `pipeline/scripts/score.py` (только numpy, без сэмплов).

Одна команда на Mac (голос Gapiring m1, тайминг, музыка, рендер, финальный FFmpeg):
```bash
sh pipeline/scripts/make_film.sh 01-temur-tomb uz     # → out/01-temur-tomb_uz_final.mp4
```
Превью и правка кадров: `cd pipeline/remotion && npm run studio`, композиция `Film-temur-uz`.
Быстрые кадры для проверки: `node stills.mjs Film-temur-uz uz 0.4` (в `/tmp/stills`).

## Как сделать новую историю

1. Скопируй любую папку `stories/<id>/`, переименуй, оставь только `story.json`.
2. Заполни: `facts` (только проверенное), `sources`, `youtube_evidence`, `characters` (внешность — один раз и подробно), `locations`, `shots` (12–14 кадров, по 2–4 c; в каждом `vo` на uz/ru/en, `framing`, `camera`, `action`, `motion`, `sfx`).
3. Первый кадр = хук: шокирующий факт + самый сильный визуал истории.
4. Добавь id в `pipeline/remotion/src/stories.ts`.
5. `python3 pipeline/scripts/build_story.py <id>` и проверь длительность (цель 40–60 c; скрипт печатает её по языкам).

## Правила канала

- Факты только из источников; легенды называем легендами (см. `fact_framing` в каждой истории).
- Никаких титров, авторов и водяных знаков в видео. Лицензия Gapiring (CC BY 4.0) требует указать «Ovoz: Gapiring by Gapi» — пишем это в описании ролика, не в кадре.
- Не копируем персонажей и сцены чужих каналов.
- Статичные картинки допустимы только в аниматике для согласования; в финале каждый кадр — анимированный клип.

## Пять готовых историй

| id | Название (UZ) | UZ | RU | EN |
|---|---|---|---|---|
| 01-temur-tomb | Temur maqbarasi la'nati | ≈59 c | ≈52 c | ≈55 c |
| 02-yamaguchi | Ikki atom bombasidan omon qolgan odam | ≈56 c | ≈51 c | ≈51 c |
| 03-koepcke | Osmondan qulagan qiz | ≈52 c | ≈46 c | ≈50 c |
| 04-jessop | Cho'kmas xonim | ≈53 c | ≈49 c | ≈48 c |
| 05-gage | Boshidan temir o'tgan odam | ≈52 c | ≈44 c | ≈44 c |

Длительности по оценке до озвучки; после `tts.py` скрипт пересчитает их по реальному голосу.
