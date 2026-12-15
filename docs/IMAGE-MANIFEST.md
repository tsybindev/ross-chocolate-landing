# Манифест изображений

Подготовлено для лендинга «Семейная мастерская Росс»: 9 наборов, адаптивные WebP-версии и JPG fallback.

**Итого:** 9 наборов → **45 файлов**, общий вес папки `assets/images/` — **6380.0 КБ (6.23 МБ)**:
WebP — 3018.1 КБ (2.95 МБ, 27 файлов), JPG fallback — 3361.8 КБ (3.28 МБ, 18 файлов).

OG-обложка в эту папку не входит (её делает другой агент). Исходники в `img/` не изменялись.

## Параметры обработки

- Инструмент: Python + Pillow 12.3.0, ресемплинг `Image.LANCZOS`.
- Пропорции сохранены, без кропа и без апскейла: для портретного `sladkij-syurpriz` (1169×1280) максимальная версия — 1169 px по ширине, а не 1280.
- **WebP:** `quality=80`, `method=6`; ширины 480, 800, 1280 px (для `sladkij-syurpriz` — 480, 800, 1169 px).
- **JPG fallback:** `quality=82`, `optimize=True`, `progressive=True`, субдискретизация 4:2:0 (по умолчанию Pillow); ширины 800 и 1280 px (для `sladkij-syurpriz` — 800 и 1169 px).
- **Цвет и метаданные:** все исходники — RGB JPEG без ICC-профиля и без EXIF-ориентации, поэтому считаются sRGB; EXIF/ICC в результаты не переносились (EXIF отсутствует во всех 45 файлах).
- **Имена:** `{id}-{ширина}.webp` и `{id}-{ширина}.jpg` в `assets/images/`.

## Файлы по наборам

| ID | Исходник | Исходный размер | Созданные файлы (ширина×высота, КБ) | Сумма по набору, КБ |
|---|---|---|---|---:|
| `shary-5` | `img/_1_430.jpg` | 1280×720 | `shary-5-480.webp` — 480×270, 41.5<br>`shary-5-800.webp` — 800×450, 91.2<br>`shary-5-1280.webp` — 1280×720, 166.7<br>`shary-5-800.jpg` — 800×450, 105.6<br>`shary-5-1280.jpg` — 1280×720, 216.9 | 621.7 |
| `bolshoy-set` | `img/_2_1150.jpg` | 1280×960 | `bolshoy-set-480.webp` — 480×360, 60.0<br>`bolshoy-set-800.webp` — 800×600, 132.4<br>`bolshoy-set-1280.webp` — 1280×960, 239.5<br>`bolshoy-set-800.jpg` — 800×600, 150.5<br>`bolshoy-set-1280.jpg` — 1280×960, 307.6 | 890.1 |
| `schastya-v-novom` | `img/_3_330.jpg` | 1280×720 | `schastya-v-novom-480.webp` — 480×270, 32.1<br>`schastya-v-novom-800.webp` — 800×450, 70.5<br>`schastya-v-novom-1280.webp` — 1280×720, 134.3<br>`schastya-v-novom-800.jpg` — 800×450, 92.2<br>`schastya-v-novom-1280.jpg` — 1280×720, 187.8 | 516.9 |
| `novogodnyaya-skazka` | `img/_4_670.jpg` | 1280×960 | `novogodnyaya-skazka-480.webp` — 480×360, 53.5<br>`novogodnyaya-skazka-800.webp` — 800×600, 114.7<br>`novogodnyaya-skazka-1280.webp` — 1280×960, 202.0<br>`novogodnyaya-skazka-800.jpg` — 800×600, 135.4<br>`novogodnyaya-skazka-1280.jpg` — 1280×960, 273.0 | 778.5 |
| `teplyj-vecher` | `img/_5_470.jpg` | 1280×960 | `teplyj-vecher-480.webp` — 480×360, 43.6<br>`teplyj-vecher-800.webp` — 800×600, 92.6<br>`teplyj-vecher-1280.webp` — 1280×960, 162.1<br>`teplyj-vecher-800.jpg` — 800×600, 115.0<br>`teplyj-vecher-1280.jpg` — 1280×960, 232.1 | 645.4 |
| `granatovoe-serdce` | `img/_6_810.jpg` | 1280×960 | `granatovoe-serdce-480.webp` — 480×360, 45.0<br>`granatovoe-serdce-800.webp` — 800×600, 95.8<br>`granatovoe-serdce-1280.webp` — 1280×960, 171.0<br>`granatovoe-serdce-800.jpg` — 800×600, 119.1<br>`granatovoe-serdce-1280.jpg` — 1280×960, 240.9 | 671.9 |
| `sladkoe-priznanie` | `img/_7_490.jpg` | 1280×720 | `sladkoe-priznanie-480.webp` — 480×270, 49.0<br>`sladkoe-priznanie-800.webp` — 800×450, 113.8<br>`sladkoe-priznanie-1280.webp` — 1280×720, 218.4<br>`sladkoe-priznanie-800.jpg` — 800×450, 123.6<br>`sladkoe-priznanie-1280.jpg` — 1280×720, 253.6 | 758.4 |
| `sladkij-syurpriz` | `img/_8_360.jpg` | 1169×1280 | `sladkij-syurpriz-480.webp` — 480×526, 62.1<br>`sladkij-syurpriz-800.webp` — 800×876, 126.1<br>`sladkij-syurpriz-1169.webp` — 1169×1280, 200.1<br>`sladkij-syurpriz-800.jpg` — 800×876, 166.0<br>`sladkij-syurpriz-1169.jpg` — 1169×1280, 290.8 | 845.1 |
| `prazdnichnyj-set` | `img/_9_910.jpg` | 1280×960 | `prazdnichnyj-set-480.webp` — 480×360, 45.6<br>`prazdnichnyj-set-800.webp` — 800×600, 93.2<br>`prazdnichnyj-set-1280.webp` — 1280×960, 161.3<br>`prazdnichnyj-set-800.jpg` — 800×600, 117.5<br>`prazdnichnyj-set-1280.jpg` — 1280×960, 234.2 | 651.9 |

## Сводка по группам файлов

| Группа | Файлов | Вес, КБ | Вес, МБ |
|---|---:|---:|---:|
| WebP 480 px | 9 | 432.5 | 0.42 |
| WebP 800 px | 9 | 930.4 | 0.91 |
| WebP 1280/1169 px | 9 | 1655.3 | 1.62 |
| **WebP, всего** | **27** | **3018.1** | **2.95** |
| JPG 800 px | 9 | 1124.8 | 1.10 |
| JPG 1280/1169 px | 9 | 2237.0 | 2.18 |
| **JPG, всего** | **18** | **3361.8** | **3.28** |
| **Всего** | **45** | **6380.0** | **6.23** |

Что реально скачивает современный браузер (WebP):

- одна карточка — один файл 480 или 800 px: **32.1–132.4 КБ**;
- весь каталог из 9 карточек на десктопе (800w) — **930.4 КБ**;
- featured-карточка или модалка (1280w) — **134.3–239.5 КБ**;
- JPG fallback скачивается только браузерами без поддержки WebP (через `<picture><source type="image/webp">`).

## Рекомендуемые `srcset` / `sizes`

Ниже ориентиры под указанные ширины карточек; если в CSS брейкпоинты/ширины другие — поправьте `sizes` под них, `srcset` менять не нужно. Для `sladkij-syurpriz` в `srcset` вместо `1280w` используется `1169w` (файл `sladkij-syurpriz-1169.webp` / `.jpg`), во всех остальных наборах — `1280w`.

### Карточка каталога (360–420 CSS px на десктопе)

```html
<picture>
  <source
    type="image/webp"
    srcset="assets/images/bolshoy-set-480.webp 480w,
            assets/images/bolshoy-set-800.webp 800w,
            assets/images/bolshoy-set-1280.webp 1280w"
    sizes="(max-width: 600px) 92vw, (max-width: 900px) 46vw, (max-width: 1280px) 31vw, 400px">
  <img
    src="assets/images/bolshoy-set-800.jpg"
    srcset="assets/images/bolshoy-set-800.jpg 800w,
            assets/images/bolshoy-set-1280.jpg 1280w"
    sizes="(max-width: 600px) 92vw, (max-width: 900px) 46vw, (max-width: 1280px) 31vw, 400px"
    width="800" height="600"
    alt="Набор «Большой сет»"
    loading="lazy" decoding="async">
</picture>
```

- `sizes`: на мобильном (≤600 px) карточка ~92vw (≈360 px при 390 px) → браузер берёт 480w при 1x и 800w при 2x; на десктопе 400 CSS px → 800w при 2x.
- `srcset` WebP: `{id}-480.webp 480w, {id}-800.webp 800w, {id}-1280.webp 1280w` (для `sladkij-syurpriz`: `...-1169.webp 1169w`).
- Для первых 1–2 карточек (в первом экране/сразу под ним) можно не ставить `loading="lazy"`.

### Featured-карточка / крупный блок (700–760 CSS px)

- `srcset`: 480w, 800w, 1280w (1169w для портретного).
- `sizes="(max-width: 820px) 92vw, 740px"` — при 1x браузер возьмёт 800w, при 2x — 1280w (1169w для портретного).
- Если блок уже 700 px, можно `sizes="(max-width: 760px) 92vw, 700px"`.

### Модальное окно «Подробнее» (~900 CSS px)

- `srcset`: `{id}-800.webp 800w, {id}-1280.webp 1280w` (1169w для портретного); 480w можно не включать.
- `sizes="(max-width: 960px) 94vw, 900px"` — при 1x берётся 1280w (800w меньше 900 px), при 2x — максимум 1280w (≈1.42x для 900 CSS px; исходники больше не позволяют).
- Для модалки имеет смысл добавить `loading="lazy"` на `<img>` до открытия или подгружать `src` при открытии; при открытии не забыть `decoding="async"`.

### Hero-фото (если используется)

- `sizes="100vw"`, `srcset`: `{id}-480.webp 480w, {id}-800.webp 800w, {id}-1280.webp 1280w` (1169w для портретного).
- `loading="eager" fetchpriority="high" decoding="async"` для hero-изображения (если это LCP-элемент); для остальных — `loading="lazy"`.
- Учтите: максимум — 1280 px по ширине; на экранах шире ~1280 CSS px при DPR 1 изображение будет слегка растянуто, для `object-fit: cover` это некритично. JPG fallback для hero: `srcset` из `-800.jpg` и `-1280.jpg`.

### Fallback без WebP

Если используется `<picture>` с `<source type="image/webp">`, JPG нужен только как `<img src>`/`srcset` для браузеров без WebP:

```html
<img src="assets/images/bolshoy-set-800.jpg"
     srcset="assets/images/bolshoy-set-800.jpg 800w, assets/images/bolshoy-set-1280.jpg 1280w"
     sizes="(max-width: 600px) 92vw, (max-width: 900px) 46vw, (max-width: 1280px) 31vw, 400px"
     width="800" height="600" alt="Набор «Большой сет»" loading="lazy" decoding="async">
```

Для `sladkij-syurpriz` в `srcset` указывайте `sladkij-syurpriz-800.jpg 800w, sladkij-syurpriz-1169.jpg 1169w`.

## Внутренние размеры для `width`/`height` и `aspect-ratio`

| ID | Пропорции | Атрибуты `width`×`height` (по 800-версии) | `aspect-ratio` в CSS |
|---|---|---|---|
| `shary-5`, `schastya-v-novom`, `sladkoe-priznanie` | 16:9 | 800×450 | `16 / 9` |
| `bolshoy-set`, `novogodnyaya-skazka`, `teplyj-vecher`, `granatovoe-serdce`, `prazdnichnyj-set` | 4:3 | 800×600 | `4 / 3` |
| `sladkij-syurpriz` | портрет 1169:1280 (≈0.913) | 800×876 | `1169 / 1280` |

Атрибуты `width`/`height` задают только соотношение сторон (при `width: 100%; height: auto` в CSS) и предотвращают сдвиг вёрстки (CLS).

## Отклонения от задания и вес папки

- **Ориентир «до ~2.5–3 МБ» не достигнут: папка весит 6.23 МБ (6380.0 КБ).** Причина: 45 файлов на 9 наборов; только JPG fallback (800 + 1280 px, `quality=82`) весит 3.28 МБ (3361.8 КБ), а WebP `quality=80` — 2.95 МБ (3018.1 КБ). Исходники в `img/` суммарно весят ~2.5 МБ, поэтому 5 производных файлов на каждый набор при сохранении качества физически не укладываются в 3 МБ.
- **WebP `quality` снижен с 82 до 80** (в разрешённом диапазоне 80–84) — это дало ~-0.22 МБ без заметной потери качества. **Ширина 1280 сохранена** (не заменена на 1100): нужна для hero, модалки и Retina-экранов, а экономия от замены (~0.42 МБ) всё равно не приближает папку к 3 МБ.
- Все 45 запрошенных файлов созданы, ничего не удалено; `1280`-версии для портретного набора отсутствуют осознанно — вместо них `1169` (без апскейла).

Посчитанные варианты уменьшения (если нужно ближе к ориентиру; ничего из этого пока не применено):

| Вариант | Вес папки | Что теряем |
|---|---:|---|
| Текущий (WebP q80, 1280 сохранены, JPG q82) | 6.23 МБ (6380.0 КБ) | — |
| WebP 1280 → 1100 (качество q80) | 5.81 МБ (5946.1 КБ) | максимальная версия WebP 1100 px вместо 1280 |
| Убрать JPG 1280/1169 (оставить JPG 800) | 4.05 МБ (4142.9 КБ) | нет 1280 JPG для модалки/hero в браузерах без WebP |
| WebP 1280 → 1100 + убрать JPG 1280/1169 | 3.62 МБ (3709.1 КБ) | оба ограничения выше |
| Только WebP 480/800 + JPG 800 (без max-версий) | 2.43 МБ (2487.6 КБ) | нет 1280 для модалки/hero/Retina |

Рекомендация: оставить текущий комплект — в реальной загрузке современный браузер получает только WebP-версии (одна карточка 32–132 КБ, весь каталог 930 КБ), а JPG fallback лежит мёртвым грузом для устаревших браузеров. Если размер папки критичен, самый безопасный шаг — убрать JPG 1280/1169 (минус 2.19 МБ, до 4.05 МБ).
