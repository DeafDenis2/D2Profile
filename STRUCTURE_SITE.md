# Структура сайта DeafDenis2

Корень проекта: `D:\D2Profile-main`

```
D2Profile-main/
├── .github/
│   └── workflows/
│       ├── sample-viewers.yml
│       └── update-streams.yml
├── data/
│   ├── stats.json
│   ├── streams.json
│   └── viewer-samples.json
├── img/
│   ├── avatar.png
│   └── 666.png
├── scripts/
│   ├── sample-viewers.mjs
│   ├── twitch-api.mjs
│   └── update-data.mjs
├── calendar.js
├── CHANGELOG_DESIGN.md
├── index.html
├── README.md
├── README_SITE.md
└── style.css
```

---

## 1. `.github`

**название:** Конфигурация GitHub Actions (автоматизация сбора данных).

**структура:**

- `workflows/` — папка с workflow-файлами GitHub Actions.
  - `update-streams.yml` — workflow «Update stream calendar». Запуск по расписанию `7,37 * * * *` (каждые 30 минут) и вручную. Ставит Node.js 20, запускает `node scripts/update-data.mjs`, отдельным шагом получает число фолловеров через Twitch Helix API, затем коммитит изменения `data/streams.json` и `data/stats.json`. Использует секреты `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, `TWITCH_TOKEN`, `TWITCH_USER_ID`.
  - `sample-viewers.yml` — workflow «Sample Twitch viewers». Запуск каждые 5 минут (`*/5 * * * *`) и вручную. Запускает `node scripts/sample-viewers.mjs` и коммитит `data/viewer-samples.json`. Собирает замеры зрителей, пока идёт эфир.

---

## 2. `data`

**название:** JSON-данные сайта (календарь, статистика, замеры зрителей).

**структура:**

- `stats.json` — резервное число фолловеров.
  Содержимое: `{ "followers": 265 }`.
- `streams.json` — основной файл данных календаря и статистики.
  Содержит: `generatedAt`, `channel` (id `679035823`, login `deafdenis2`, displayName `DeafDenis2`), `stats` (followers, avgViewers, peak30, daysWithStreams, streams), `days` (объект с записями по датам). Сейчас `days` пустой, `stats` нулевые.
- `viewer-samples.json` — замеры зрителей во время эфиров.
  Содержит: `generatedAt` и массив `samples` (сейчас пустой). Каждый элемент — `{ ts, date, viewers }`.

---

## 3. `img`

**название:** Изображения сайта.

**структура:**

- `avatar.png` — аватар профиля. Используется в `.avatar img` как `img/avatar.png?v=2`.
- `666.png` — дополнительное изображение проекта (в текущей вёрстке напрямую не выводится).

---

## 4. `scripts`

**название:** Node.js-скрипты сбора данных (ES-модули, `.mjs`).

**структура:**

- `twitch-api.mjs` — общие функции Twitch API.
  Читает `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`; константы `USER_ID` (по умолчанию `679035823`), `TIMEZONE` (`Europe/Moscow`), `HISTORY_DAYS` (365). Экспортирует `requireCredentials()`, `getAppToken()`, `twitchGet()`, `dateKeyInTZ()`, `parseDurationMinutes()`.
- `update-data.mjs` — сбор VOD, фолловеров и статистики.
  Читает `data/viewer-samples.json`, запрашивает Twitch `/users`, `/channels/followers` (при ошибке — fallback на `api.ivr.fi`), постранично собирает архивные VOD `/videos` (до 20 страниц), группирует по дням, считает минуты/просмотры/средний онлайн/пик, записывает `data/streams.json`.
- `sample-viewers.mjs` — замеры зрителей.
  Проверяет `/streams`; если эфир идёт, сохраняет `viewer_count` в 5-минутные бакеты, обрезает историю по `HISTORY_DAYS`, сортирует и записывает `data/viewer-samples.json`.

---

## 5. `calendar.js`

**название:** Клиентский движок календаря и статистики (vanilla JS, IIFE, 719 строк).

**структура:**

- Конфигурация: `YEAR` (текущий год), `fallbackFollowers = 265`, `USE_DEMO_DATA = true`, интервал автообновления 5 минут.
- Подписи: месяцы в родительном падеже, короткие дни недели, короткие месяцы.
- Нормализация данных: `parseDurationString`, `durationSeconds`, `streamCount`, `peakViewers`, `averageViewers`, `normalizeDays`, `normalizeStreams`, `extract`.
- Демо-данные: `seededRandom`, `createDemoData`.
- Группировка и уровни интенсивности: `groupByDate`, `levelFor`.
- Форматирование: `formatNumber`, `plural`, `formatMinutes`, `formatTooltipDate`.
- Тултип: `hideTooltip`, `positionTooltip`, `showTooltip`.
- Отрисовка: `renderMonths`, `renderGrid`, `renderStats`, `render`.
- Загрузка и автообновление: `fetchJSON`, `dataSignature`, `loadData`; обновление каждые 5 минут и по `visibilitychange`.
- Публичные хуки: `window.__calendarRefresh`, `window.__calendarStats`.

---

## 6. `CHANGELOG_DESIGN.md`

**название:** Журнал изменений дизайна (522 строки).

**структура:**

11 разделов: затронутые файлы и версии стилей, источник ссылки Twitch, стиль ника, иконки Steam/Telegram, слои фона и сетка, лава-шарики (29 штук), единое 3D-стекло карточек, аватар в LIVE, 3D-кнопки и служебные элементы, итоги проверки, примечания.

---

## 7. `index.html`

**название:** Главная (и единственная) страница сайта — разметка + встроенные скрипты (536 строк).

**структура:**

- `<head>`: meta (charset, viewport, description, theme-color `#0b0518`), title, шрифты Google Fonts (`Manrope`, `Unbounded`), Font Awesome 6.5.2 (CDN), `style.css?v=16`.
- `<body>`:
  - `.bg-lava` — 29 декоративных шариков (13 `.orange`, 8 `.purple`, 8 `.dark`).
  - `main.page`:
    - `section.top-cards`:
      - `section.profile.card`:
        - `.profile-hero`: `.avatar-bg` (6 `lava-blob` + `lava-glass`), `.avatar` с `img/avatar.png?v=2`, `h1.name` «DeafDenis2», `p.bio` (печатающийся текст).
        - `.profile-bottom > .links`: ссылка «Мой канал» (Twitch), кнопка Steam, две кнопки Telegram, кнопка доната.
      - `section.twitch-support.card.reveal`: заголовок «Twitch Deaf», список `.streamers` из 12 стримеров (аватар, имя, мета, бейдж LIVE, фолловеры), индикатор `#status-loading`.
    - `section.card.calendar-card.reveal#stream-calendar`: заголовок, 5 `.cal-stat` (дни, стримы, пик, средний онлайн, фолловеры), `#cal-summary`, `#cal-body` с `#cal-months` и `#year-calendar`, тултип `#cal-tooltip`.
    - `div.blocks`:
      - `section.pc-block.reveal` — «Мой ПК», `.specs` из 5 пунктов (мышь, видеокарта, мат. плата, ОЗУ, процессор).
      - `section.cs2-block.reveal` — «Мои настройки CS2», `.specs` (код прицела + кнопка копирования, Sensitivity 1.25, `cl_use_opens_buy_menu` 1), блок скачивания Disk Analyzer.
  - Встроенные скрипты: печатающийся bio, загрузка статусов стримеров через `api.ivr.fi`, сортировка онлайн-стримеров вверх, `setLiveState` (рамка аватара LIVE), `IntersectionObserver` для появления секций, копирование кода прицела, открытие Steam через `steam://` с fallback на браузер.
  - `<script src="calendar.js"></script>` в конце документа.

---

## 8. `README.md`

**название:** Заметки по настройке сбора данных.

**структура:**

Предупреждение об отзыве stream key; пошаговая настройка Twitch-приложения и GitHub Secrets; включение прав Actions; описание расписания workflow; необязательные переменные `TIMEZONE`, `HISTORY_DAYS`; ограничение по исторической статистике зрителей; локальный просмотр.

---

## 9. `README_SITE.md`

**название:** Полная документация сайта (325 строк).

**структура:**

9 разделов: назначение, реализованные функции (профиль, стримеры, календарь, ПК, CS2, общие функции), стек, запуск локально, структура файлов, как обновляются данные, как менять контент, ссылки проекта, ограничения.

---

## 10. `style.css`

**название:** Все стили сайта (1813 строк).

**структура (по секциям):**

- CSS-переменные палитры (`--accent`, `--violet`, радиусы, `--shadow-card`, шрифты, easing).
- Сброс и базовые стили (`*`, `html`, `body`, `.page`).
- Слои фона: `body::before` (градиент, z −3), `body::after` (сетка, z −1).
- Скроллбары, выделение текста, `:focus-visible`.
- Общая поверхность карточек (3D-стекло) и её hover.
- Верхние карточки (`.top-cards`).
- Профиль (`.profile`, `.profile-hero`, `.avatar`, `.avatar-bg`, lava-слои аватара, ник, bio, версия).
- Кнопки, ссылки, иконки, донат, скачивание.
- Заголовки секций, hover заголовков и иконок.
- Twitch-стримеры (`.streamers`, `.streamer`, `.stream-avatar`, LIVE-состояние, бейджи).
- Календарь стримов (`.calendar-card`, статистика, сетка, тултип).
- Информационные блоки ПК/CS2/скачивание (`.specs`, `.cs2-code`, `.copy-btn`).
- 3D-слайдеры (`input[type="range"]`).
- Лава-фон (`.bg-lava`, 29 шариков, keyframes `lava-drift-a…h`).
- Анимация появления `reveal`.
- Адаптивность (медиазапросы, включая `max-width: 560px` с `blur(32px)`).
- `prefers-reduced-motion`.
```
