# Генерация картинок и видео (платная часть)

**Ничего из этого не запускается без разрешения Отабека.** До генерации весь конвейер работает бесплатно: сценарии, субтитры, озвучка (Gapiring / edge-tts), аниматик в Remotion.

## Порядок (на одну историю)

1. **Листы персонажей** (2–3 картинки на историю). Text-to-image по строке из `characters` + "character turnaround sheet, front, three-quarter, profile, full body, neutral grey background". Выбираем лучший, кладём в `assets/characters/<story>/<id>.png`.
2. **Keyframes** (12–14 картинок): `stories/<id>/prompts/images.jsonl`, у каждого кадра поле `refs` — листы персонажей, которые надо подать референсом. Результат: `stories/<id>/keyframes/shot-XX.png`. Уже на этом шаге аниматик в Remotion показывает реальные кадры.
3. **Видео** (12–14 клипов по 5 с): `stories/<id>/prompts/videos.jsonl`, image-to-video из keyframe. Сырой клип → `sh pipeline/scripts/fit_clip.sh raw.mp4 stories/<id>/clips/shot-XX.mp4 <секунды кадра>`.
4. `python3 pipeline/scripts/build_story.py <id>` → таймлайн видит клипы → рендер.

## Чем генерировать (подключено в этом проекте)

| Шаг | Инструмент | Комментарий |
|---|---|---|
| Картинки | ElevenLabs `creative_generate_image` / vidIQ `image_generate` / свой Midjourney, Flux | нужен image reference для постоянства лиц |
| Видео | vidIQ `generate_video` (Veo 3.1, Seedance 2, MiniMax H3, HappyWan), ElevenLabs `creative_generate_video` | только image-to-video от keyframe, 9:16, без звука модели |
| Озвучка UZ | Gapiring v2 Large m1 (бесплатно, на Mac) | запасной: edge-tts uz-UZ-SardorNeural |
| Озвучка RU/EN | edge-tts (бесплатно) или ElevenLabs | |
| SFX | своя библиотека `assets/sfx/<slug>.mp3` или vidIQ `sound_effect_search` | имя файла = название эффекта из сценария, пробелы → `-` |
| Музыка | `stories/<id>/music.mp3` | любой трек с лицензией |

Состояние на 10.12.2026: у vidIQ закончились кредиты, у ElevenLabs стартовый план исчерпан до ~8 января. Перед запуском нужна цена: генератор видео умеет `quoteOnly` (цена без запуска).

## Объём

5 историй × ~13 кадров = **65 keyframes + 65 видеоклипов** (+ ~12 листов персонажей). Разумно начать с одной истории (Темур) как пилота: 14 картинок + 14 клипов, оценить качество и цену, затем остальные.
