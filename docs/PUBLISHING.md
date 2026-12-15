# Публикация лендинга

Репозиторий: <https://github.com/tsybindev/ross-chocolate-landing> (сейчас приватный).
Сайт полностью статический: для публикации не нужны сборка, Node.js или серверный код.

## Что отдавать на хостинг

Минимальный набор файлов и папок:

```text
index.html
css/
js/
assets/
.nojekyll          (нужен только для GitHub Pages, чтобы не подключался Jekyll)
robots.txt
sitemap.xml
```

Папки `img/` (исходники фото), `docs/`, `content/`, `src/`, `node_modules/`, `.tmp/`, `package.json` для работы сайта не нужны. Их можно не загружать на хостинг, но в репозитории они полезны для поддержки проекта.

## Вариант 1. GitHub Pages (проще всего)

На бесплатном тарифе GitHub Pages работает только для публичных репозиториев (для приватных — на платных тарифах/в организации).

1. Сделать репозиторий публичным: **Settings → General → Danger Zone → Change repository visibility → Make public** (или оставить приватным, если тариф позволяет Pages).
2. **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**;
   - Branch: **main**, folder: **/ (root)**;
   - Save.
3. Через 1–2 минуты сайт откроется по адресу:
   `https://tsybindev.github.io/ross-chocolate-landing/`
4. Проверить, что в настройках Pages не включён Jekyll (файл `.nojekyll` уже лежит в корне).

**Важно:** мета-теги `canonical`, `og:url`, `og:image`, `twitter:image`, а также `robots.txt` и `sitemap.xml` уже настроены на ожидаемый адрес `https://tsybindev.github.io/ross-chocolate-landing/`. Если репозиторий переименовать или подключить свой домен, замените этот базовый адрес в `index.html`, `robots.txt` и `sitemap.xml`.

## Вариант 2. Cloudflare Pages / Netlify / Vercel (приватный репозиторий)

Эти сервисы умеют подключать приватные репозитории GitHub.

- **Build command:** нет (пусто).
- **Output directory:** `.` (корень репозитория) или папка, куда скопированы файлы из списка выше.
- **Framework preset:** None / Other.

После подключения репозитория каждый пуш в `main` будет автоматически обновлять сайт.

## Вариант 3. Свой хостинг / VPS

Скопировать `index.html`, `css/`, `js/`, `assets/` в корень сайта (например, `/var/www/ross-chocolate/`). Никаких rewrite-правил не требуется: это одна HTML-страница с якорями.

## После публикации: что проверить и обновить

1. **Адрес сайта.** Для ожидаемого адреса GitHub Pages (`https://tsybindev.github.io/ross-chocolate-landing/`) абсолютные URL для соцсетей и поисковиков уже прописаны в `index.html`:
   ```html
   <link rel="canonical" href="https://tsybindev.github.io/ross-chocolate-landing/">
   <meta property="og:url" content="https://tsybindev.github.io/ross-chocolate-landing/">
   <meta property="og:image" content="https://tsybindev.github.io/ross-chocolate-landing/assets/og-cover.jpg">
   <meta name="twitter:image" content="https://tsybindev.github.io/ross-chocolate-landing/assets/og-cover.jpg">
   ```
   Если сайт будет на другом домене или репозиторий переименуют, замените этот базовый URL в `index.html`, `robots.txt` и `sitemap.xml`.
2. **Проверить превью ссылки** в Telegram и ВКонтакте (обложка `assets/og-cover.jpg`, 1200×630).
3. **Telegram.** Когда появится ссылка на канал/чат, вставьте её в `js/main.js`:
   ```js
   var LINKS = {
     vk: 'https://vk.ru/club243371037',
     telegram: 'https://t.me/...'
   };
   ```
   Ссылка «Мы в Telegram» автоматически появится в подвале рядом с ВКонтакте. При желании её можно добавить и в другие CTA.
4. **Сообщество ВКонтакте.** Сейчас все кнопки ведут на <https://vk.ru/club243371037>. Если адрес сообщества изменится, замените его в `index.html` (поиск по `club243371037`) и в `LINKS.vk` в `js/main.js`.
5. **Проверить сайт с телефона** и поделиться ссылкой с друзьями/заказчиками.

## Если меняли 3D-сцену

Исходник — `src/hero-scene.js`, собранный файл — `js/hero-scene.js` (он и подключается на сайте).

```bash
npm install
npm run build:hero
```

После пересборки закоммитить оба файла и запушить. Для обычного обновления цен/текстов сборка не нужна.

## Быстрая проверка перед публикацией

- [ ] `python3 -m http.server 4173` → http://127.0.0.1:4173 открывается без ошибок в консоли.
- [ ] На телефоне и компьютере работают меню, фильтры, карточки «Подробнее», FAQ и кнопки «Заказать в VK».
- [ ] Все 9 наборов на месте, цены совпадают с `content/sets.json`.
- [ ] Ссылки ВКонтакте открываются, ведут в нужное сообщество.
- [ ] Если адрес сайта отличается от `https://tsybindev.github.io/ross-chocolate-landing/`, обновлены `canonical`, `og:url`, `og:image`, `twitter:image`, `robots.txt`, `sitemap.xml`.
- [ ] Проверено превью ссылки в мессенджерах.
