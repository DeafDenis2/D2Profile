# Журнал изменений дизайна — сайт DeafDenis2

Дата: 04.12.2026
Проект: `D:\D2Profile-main`
Статус: изменения применены локально (проект не является git-репозиторием, коммитов нет).

Документ фиксирует все правки оформления, которые вносились в ходе доработки дизайна:
ник, иконки, фон, лава-шарики, 3D-стекло карточек, аватар в состоянии LIVE, а также
3D-стили кнопок и служебных элементов.

---

## 1. Затронутые файлы

| Файл | Что менялось |
|---|---|
| `index.html` | Разметка `.bg-lava` (количество шариков), удаление `.profile-glass`, версия стилей `style.css?v=16`, функция `setLiveState` для рамки аватара |
| `style.css` | Палитра, фон и слои, шарики, общая карточка-стекло, ник, иконки, кнопки, слайдер, аватар LIVE |
| `data/streams.json` | Не менялся — использовался как подтверждение логина Twitch `deafdenis2` |
| `scripts/update-data.mjs` | Не менялся — резервный логин `deafdenis2` |
| `README_SITE.md` | Не менялся — содержит ссылку `https://www.twitch.tv/deafdenis2` |

Текущая подключаемая версия стилей: **`style.css?v=16`**.
История версий: `v13 → v14 → v15 → v16`.

---

## 2. Источник ссылки на Twitch (зафиксировано)

Ссылка `https://www.twitch.tv/deafdenis2` **не придумана и не взята из открытых источников**.
Она уже присутствовала в проекте:

- `index.html` — ссылка в карточке профиля (кнопка «Мой канал»);
- `data/streams.json` — логин канала `deafdenis2`;
- `scripts/update-data.mjs` — резервный логин `deafdenis2`;
- `README_SITE.md` — раздел «Ссылки проекта».

Вывод: URL был частью исходных данных сайта.

---

## 3. Ник (`.name` / `h1.name`)

Файл: `style.css`.

Что сделано:

- базовый яркий насыщенный оранжевый `#ff6a00`;
- вертикальный градиент с лавандовым бликом `#c9a8ff`;
- многослойные 3D-тени (светлая кромка сверху, тёмные срезы снизу);
- анимация блика `shine` (4s linear infinite);
- на hover блик отключается, цвет становится тёмно-фиолетовым `#3d1a78`,
  вокруг появляется светло-фиолетовая дымка.

```css
.name {
    margin-bottom: 8px;
    font-family: var(--font-display);
    font-size: clamp(23px, 2.4vw, 29px);
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: 0.02em;
    color: #ff6a00;
    background: linear-gradient(
        to bottom,
        #ffd9b3 0%,
        #ff6a00 22%,
        #ff9a3c 40%,
        #c9a8ff 58%,
        #ff6a00 78%,
        #ff8a2b 100%
    );
    background-size: 100% 220%;
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow:
        0 1px 0 rgba(255, 240, 220, 0.45),
        0 -1px 0 rgba(130, 40, 0, 0.5),
        0 2px 0 rgba(110, 32, 0, 0.55),
        0 4px 0 rgba(60, 16, 0, 0.4),
        0 6px 0 rgba(40, 10, 0, 0.28),
        0 9px 18px rgba(10, 4, 20, 0.7);
    animation: shine 4s linear infinite;
}

h1.name {
    transition: text-shadow 0.3s ease, transform 0.3s ease;
}

h1.name:hover {
    animation: none;
    color: #3d1a78;
    background-image: none;
    -webkit-text-fill-color: #3d1a78;
    text-shadow:
        0 1px 0 rgba(230, 215, 255, 0.45),
        0 3px 0 rgba(30, 8, 60, 0.6),
        0 6px 12px rgba(10, 2, 30, 0.55),
        0 0 10px rgba(196, 167, 255, 0.9),
        0 0 24px rgba(168, 120, 255, 0.65),
        0 0 46px rgba(139, 92, 246, 0.4);
}
```

---

## 4. Иконки Steam и Telegram

Файл: `style.css`.

Поведение:

- по умолчанию иконка лавандовая `#f2edff` с лавандовым `drop-shadow`;
- при наведении на кнопку иконка становится оранжевой (`--orange-bright`)
  с оранжевым `drop-shadow`;
- добавлен `-webkit-text-fill-color`, иначе он перебивал `color` и иконка
  оставалась лавандовой.

```css
.profile .button.steam .icon,
.profile .button.telegram .icon {
    color: #f2edff;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 7px rgba(196, 167, 255, 0.7));
    transition: transform 0.25s ease, filter 0.25s ease, color 0.25s ease;
}

.profile .button.steam:hover .icon,
.profile .button.telegram:hover .icon {
    transform: scale(1.1);
    color: var(--orange-bright);
    -webkit-text-fill-color: var(--orange-bright);
    filter:
        drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5))
        drop-shadow(0 0 9px rgba(237, 117, 72, 0.85))
        drop-shadow(0 0 18px rgba(237, 117, 72, 0.45));
}
```

Иконка Twitch в блоке «Мой канал» (`.channel-link i`) по умолчанию оранжевая.

---

## 5. Фон: слои и сетка

Файл: `style.css`.

Порядок слоёв (снизу вверх):

1. `body::before` — базовый градиент, `z-index: -3`;
2. `.bg-lava` — лава-шарики, `z-index: -2`;
3. `body::after` — тонкая тёмная сетка, `z-index: -1`;
4. контент — выше всех.

Базовый градиент и сетка **не менялись** по палитре. Сетка тонкая, с радиальной
маской, чтобы плавно растворяться по краям.

```css
/* Базовая подложка: слой -3 */
body::before {
    content: "";
    position: fixed;
    inset: -10%;
    z-index: -3;
    pointer-events: none;
    background:
        radial-gradient(42vw 42vw at 12% -6%, rgba(237, 117, 72, 0.2), transparent 62%),
        radial-gradient(46vw 46vw at 88% 0%, rgba(120, 66, 220, 0.32), transparent 64%),
        radial-gradient(50vw 40vw at 50% 108%, rgba(145, 42, 25, 0.26), transparent 66%),
        var(--bg);
}

/* Тонкая тёмная сетка: слой -1 */
body::after {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-image:
        linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
    background-size: 46px 46px;
    -webkit-mask-image: radial-gradient(ellipse 82% 64% at 50% 20%, #000 20%, transparent 78%);
    mask-image: radial-gradient(ellipse 82% 64% at 50% 20%, #000 20%, transparent 78%);
}
```

---

## 6. Лава-шарики (`.bg-lava`)

Файл: `index.html` + `style.css`.

Итоговое состояние:

- всего **29** шариков: **13** `.orange`, **8** `.purple`, **8** `.dark`;
- `opacity: 0.35` (поднято с 0.1 → 0.28 → 0.35);
- `filter: blur(40px)` (на мобильных ≤ 560px — `blur(32px)`);
- `pointer-events: none` — клики не перехватываются;
- `z-index: -2`, `overflow: hidden`;
- анимации `lava-drift-a…h`, длительность 3.1–5s, размах 10–15vw;
- координаты 24 базовых шариков сдвинуты на ~10–15% ближе к центру;
- 5 дополнительных оранжевых шариков добавлены в центральные зоны.

### 6.1 HTML разметка (29 шариков)

```html
<div class="bg-lava" aria-hidden="true">
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <span class="blob purple"></span>
    <span class="blob orange"></span>
    <span class="blob dark"></span>
    <!-- Дополнительные оранжевые шарики ближе к центру -->
    <span class="blob orange"></span>
    <span class="blob orange"></span>
    <span class="blob orange"></span>
    <span class="blob orange"></span>
    <span class="blob orange"></span>
</div>
```

### 6.2 CSS — контейнер и цвета

```css
.bg-lava {
    position: fixed;
    inset: 0;
    z-index: -2;
    overflow: hidden;
    pointer-events: none;
}

.bg-lava .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(40px);
    opacity: 0.35;
    will-change: transform;
}

.bg-lava .blob.purple { background: #8b5cf6; }
.bg-lava .blob.orange { background: #ed7548; }
.bg-lava .blob.dark   { background: #1a0b2e; }

@media (max-width: 560px) {
    .bg-lava .blob {
        filter: blur(32px);
    }
}
```

### 6.3 CSS — координаты 24 базовых шариков

```css
.bg-lava .blob:nth-child(1)  { top: 10%; left: 12%; width: 9vw;  height: 9vw;  animation: lava-drift-a 4s   ease-in-out infinite alternate; animation-delay: -0.5s; }
.bg-lava .blob:nth-child(2)  { top: 8%;  left: 27%; width: 8vw;  height: 8vw;  animation: lava-drift-b 3.6s ease-in-out infinite alternate; animation-delay: -1.2s; }
.bg-lava .blob:nth-child(3)  { top: 11%; left: 39%; width: 10vw; height: 10vw; animation: lava-drift-c 4.6s ease-in-out infinite alternate; animation-delay: -2s; }
.bg-lava .blob:nth-child(4)  { top: 9%;  left: 51%; width: 9vw;  height: 9vw;  animation: lava-drift-d 3.8s ease-in-out infinite alternate; animation-delay: -0.8s; }
.bg-lava .blob:nth-child(5)  { top: 11%; left: 63%; width: 8vw;  height: 8vw;  animation: lava-drift-e 4.2s ease-in-out infinite alternate; animation-delay: -1.6s; }
.bg-lava .blob:nth-child(6)  { top: 8%;  left: 75%; width: 10vw; height: 10vw; animation: lava-drift-f 3.4s ease-in-out infinite alternate; animation-delay: -2.4s; }

.bg-lava .blob:nth-child(7)  { top: 31%; left: 13%; width: 10vw; height: 10vw; animation: lava-drift-g 4.8s ease-in-out infinite alternate; animation-delay: -0.3s; }
.bg-lava .blob:nth-child(8)  { top: 29%; left: 28%; width: 8vw;  height: 8vw;  animation: lava-drift-h 3.5s ease-in-out infinite alternate; animation-delay: -1.9s; }
.bg-lava .blob:nth-child(9)  { top: 32%; left: 42%; width: 9vw;  height: 9vw;  animation: lava-drift-a 4.4s ease-in-out infinite alternate; animation-delay: -2.7s; }
.bg-lava .blob:nth-child(10) { top: 30%; left: 55%; width: 11vw; height: 11vw; animation: lava-drift-b 3.9s ease-in-out infinite alternate; animation-delay: -1.1s; }
.bg-lava .blob:nth-child(11) { top: 32%; left: 68%; width: 8vw;  height: 8vw;  animation: lava-drift-c 5s   ease-in-out infinite alternate; animation-delay: -0.7s; }
.bg-lava .blob:nth-child(12) { top: 29%; left: 78%; width: 9vw;  height: 9vw;  animation: lava-drift-d 3.3s ease-in-out infinite alternate; animation-delay: -2.2s; }

.bg-lava .blob:nth-child(13) { top: 51%; left: 12%; width: 8vw;  height: 8vw;  animation: lava-drift-e 4.1s ease-in-out infinite alternate; animation-delay: -1.4s; }
.bg-lava .blob:nth-child(14) { top: 49%; left: 27%; width: 10vw; height: 10vw; animation: lava-drift-f 3.7s ease-in-out infinite alternate; animation-delay: -0.9s; }
.bg-lava .blob:nth-child(15) { top: 52%; left: 41%; width: 9vw;  height: 9vw;  animation: lava-drift-g 4.7s ease-in-out infinite alternate; animation-delay: -2.6s; }
.bg-lava .blob:nth-child(16) { top: 50%; left: 54%; width: 10vw; height: 10vw; animation: lava-drift-h 3.2s ease-in-out infinite alternate; animation-delay: -1.7s; }
.bg-lava .blob:nth-child(17) { top: 52%; left: 65%; width: 8vw;  height: 8vw;  animation: lava-drift-a 4.5s ease-in-out infinite alternate; animation-delay: -3.1s; }
.bg-lava .blob:nth-child(18) { top: 49%; left: 78%; width: 9vw;  height: 9vw;  animation: lava-drift-b 3.4s ease-in-out infinite alternate; animation-delay: -1.5s; }

.bg-lava .blob:nth-child(19) { top: 69%; left: 13%; width: 9vw;  height: 9vw;  animation: lava-drift-c 4.3s ease-in-out infinite alternate; animation-delay: -2.9s; }
.bg-lava .blob:nth-child(20) { top: 67%; left: 28%; width: 8vw;  height: 8vw;  animation: lava-drift-d 3.6s ease-in-out infinite alternate; animation-delay: -0.4s; }
.bg-lava .blob:nth-child(21) { top: 70%; left: 41%; width: 10vw; height: 10vw; animation: lava-drift-e 4.9s ease-in-out infinite alternate; animation-delay: -2.1s; }
.bg-lava .blob:nth-child(22) { top: 68%; left: 54%; width: 9vw;  height: 9vw;  animation: lava-drift-f 3.8s ease-in-out infinite alternate; animation-delay: -1.3s; }
.bg-lava .blob:nth-child(23) { top: 70%; left: 65%; width: 8vw;  height: 8vw;  animation: lava-drift-g 4.2s ease-in-out infinite alternate; animation-delay: -2.5s; }
.bg-lava .blob:nth-child(24) { top: 67%; left: 78%; width: 10vw; height: 10vw; animation: lava-drift-h 3.1s ease-in-out infinite alternate; animation-delay: -0.6s; }
```

### 6.4 CSS — 5 дополнительных оранжевых шариков

```css
.bg-lava .blob:nth-child(25) { top: 12%; left: 31%; width: 7vw; height: 7vw; animation: lava-drift-a 3.7s ease-in-out infinite alternate; animation-delay: -1.8s; }
.bg-lava .blob:nth-child(26) { top: 35%; left: 44%; width: 6vw; height: 6vw; animation: lava-drift-c 4.4s ease-in-out infinite alternate; animation-delay: -3.2s; }
.bg-lava .blob:nth-child(27) { top: 58%; left: 62%; width: 7vw; height: 7vw; animation: lava-drift-e 3.9s ease-in-out infinite alternate; animation-delay: -0.9s; }
.bg-lava .blob:nth-child(28) { top: 68%; left: 28%; width: 6vw; height: 6vw; animation: lava-drift-g 4.6s ease-in-out infinite alternate; animation-delay: -2.7s; }
.bg-lava .blob:nth-child(29) { top: 18%; left: 65%; width: 7vw; height: 7vw; animation: lava-drift-b 3.3s ease-in-out infinite alternate; animation-delay: -1.3s; }
```

---

## 7. Единое 3D-стекло для всех карточек

Файл: `style.css`.

Задача: светлые 3D-блики сверху и по бокам должны быть у **всех** карточек,
чтобы дизайн был единым.

Охваченные селекторы:

- `.profile` — карточка профиля;
- `.twitch-support` — блок Twitch-стримеров;
- `.calendar-card` — календарь;
- `.pc-block` — блок «Мой ПК»;
- `.cs2-block` — блок «Мои настройки CS2».

Что сделано:

- отдельная стеклянная панель `.profile-glass` вокруг аватара/ника/текста
  **удалена** из HTML и CSS;
- эффект перенесён на сами карточки;
- сохранены скругления `border-radius: var(--radius-lg)` (22px);
- низ карточки без рамки (`border-bottom: none`);
- внутренние тени + `var(--shadow-card)`;
- hover раньше обнулял блики через общий `border-color` — теперь он меняет
  верхнюю и боковые границы, не стирая стекло.

```css
.profile,
.twitch-support,
.calendar-card,
.pc-block,
.cs2-block {
    position: relative;
    border-top: 1px solid rgba(255, 255, 255, 0.4);
    border-left: 1px solid rgba(255, 255, 255, 0.15);
    border-right: 1px solid rgba(255, 255, 255, 0.15);
    border-bottom: none;
    border-radius: var(--radius-lg);
    background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0) 42%),
        linear-gradient(155deg, var(--surface-2), var(--surface));
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.3),
        inset 1px 0 0 rgba(255, 255, 255, 0.1),
        inset -1px 0 0 rgba(255, 255, 255, 0.1),
        var(--shadow-card);
    transition:
        border-color 0.3s var(--ease),
        box-shadow 0.3s var(--ease);
}

.profile:hover,
.twitch-support:hover,
.calendar-card:hover,
.pc-block:hover,
.cs2-block:hover {
    border-top-color: rgba(255, 255, 255, 0.5);
    border-left-color: rgba(237, 117, 72, 0.3);
    border-right-color: rgba(237, 117, 72, 0.3);
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.38),
        inset 1px 0 0 rgba(255, 255, 255, 0.12),
        inset -1px 0 0 rgba(255, 255, 255, 0.12),
        var(--shadow-card);
}
```

После унификации из `.profile` убраны дублирующие border/box-shadow —
там остались только layout и анимация появления:

```css
.profile {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 26px 26px 26px;
    text-align: center;
    animation: fadeUp 0.7s var(--ease) both;
}
```

---

## 8. Аватар стримера в состоянии LIVE

Файлы: `index.html` (JS), `style.css`.

Что сделано:

- функция `setLiveState(el, badge, isLive, avatar)` теперь переключает класс
  `online` не только на строке стримера, но и на аватаре;
- в CSS добавлено состояние `.stream-avatar.online` (плюс fallback через `:has()`);
- в LIVE у аватара оранжевая рамка и мягкое оранжевое свечение;
- в офлайне рамка/свечение снимаются.

```js
function setLiveState(el, badge, isLive, avatar) {
    el.classList.remove("online", "offline");
    el.classList.add(isLive ? "online" : "offline");

    if (avatar) {
        avatar.classList.toggle("online", isLive);
    }

    if (!badge) return;

    badge.hidden = !isLive;
    badge.style.display = isLive ? "inline-block" : "none";
    badge.setAttribute("aria-hidden", isLive ? "false" : "true");
}
```

```css
.stream-avatar.online,
.streamer:has(.stream-status.online) .stream-avatar {
    border: 2px solid var(--orange-bright);
    box-shadow:
        0 0 0 3px rgba(237, 117, 72, 0.18),
        0 0 14px rgba(237, 117, 72, 0.7);
}
```

---

## 9. 3D-стили кнопок и служебных элементов

Файл: `style.css`.

Дополнительно объём получили:

- кнопки профиля (`.button`) — верхний светлый блик, нижний тёмный срез,
  внешняя тень, подъём на hover;
- донат и скачивание (`.button.donation`, `.button.download`) — оранжевый
  градиент + многослойные inset-тени и свечение;
- кнопка копирования (`.copy-btn`) — объёмная оранжевая кнопка с бликом;
- строки характеристик (`.specs li`) — inset свет/тень и мягкая внешняя тень;
- код прицела (`.cs2-code`) — вдавленное поле (inset-тени);
- слайдер (`input[type="range"]`) — объёмный трек и «выпуклая» ручка.

Ключевые фрагменты:

```css
.button:hover {
    transform: translateY(-2px);
    border-color: rgba(237, 117, 72, 0.45);
    background: rgba(237, 117, 72, 0.1);
    box-shadow:
        inset 0 2px 0 rgba(255, 255, 255, 0.34),
        inset 0 -2px 0 rgba(0, 0, 0, 0.35),
        inset 0 0 20px rgba(255, 255, 255, 0.05),
        0 2px 0 rgba(0, 0, 0, 0.35),
        0 12px 26px rgba(5, 2, 14, 0.45);
}

.specs li {
    padding: 10px 12px;
    border: 1px solid var(--line-soft);
    border-radius: 12px;
    background: rgba(11, 5, 24, 0.38);
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        inset 0 -1px 0 rgba(0, 0, 0, 0.3),
        0 3px 8px rgba(0, 0, 0, 0.22);
}

.cs2-code {
    box-shadow:
        inset 0 2px 6px rgba(0, 0, 0, 0.55),
        inset 0 -1px 0 rgba(255, 255, 255, 0.06);
}

input[type="range"] {
    background: linear-gradient(180deg, #2a1651, #140930);
    box-shadow:
        inset 0 2px 5px rgba(0, 0, 0, 0.7),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08),
        0 1px 0 rgba(255, 255, 255, 0.08);
}
```

---

## 10. Итоги проверки

Проверено в браузере на `http://127.0.0.1:8848/index.html` (подключён `style.css?v=16`):

- все 5 карточек имеют верхнюю границу `rgba(255, 255, 255, 0.4)`,
  боковые `rgba(255, 255, 255, 0.15)`, `border-bottom-width: 0px`;
- радиус карточек сохранён — `22px`;
- внутренние светлые блики присутствуют;
- `.profile-glass` в DOM отсутствует;
- верхние карточки (`.profile` и `.twitch-support`) остались одинаковой высоты
  (top и bottom совпадают);
- шариков 29, распределение цветов 8 / 13 / 8, `opacity: 0.35`, `blur(40px)`;
- `.bg-lava` имеет `pointer-events: none`;
- горизонтального переполнения нет;
- ошибок в консоли нет.

---

## 11. Примечания

- Проект не под git — изменения хранятся только в файлах рабочей папки.
- Кэш стилей сбрасывается через параметр версии в `index.html`
  (`style.css?v=16`). При следующих правках CSS нужно поднимать `v`.
- `calendar.js` не затрагивался, автообновление календаря не регрессировало.
