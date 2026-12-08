# Публикация D2Profile на GitHub Pages

Короткая инструкция: что уже готово и что нужно нажать в GitHub.

## Что уже подготовлено

- Сайт — чистая статика (`index.html`, `style.css`, `calendar.js`, `data/`, `img/`), сервер не нужен.
- `.github/workflows/update-streams.yml` каждые 30 минут собирает VOD и статистику.
- `.github/workflows/sample-viewers.yml` каждые 5 минут сохраняет зрителей, пока идёт эфир.
- Токены в файлах не хранятся — только в GitHub Secrets.
- Добавлен `.nojekyll`, чтобы GitHub Pages не обрабатывал файлы через Jekyll.
- Исправлен сбор фолловеров: `scripts/update-data.mjs` сам пишет `data/stats.json`
  (Helix по app token фолловеров не отдаёт, поэтому используется fallback `api.ivr.fi`).

## Шаг 1. Опубликовать репозиторий

1. Откройте **GitHub Desktop**.
2. **File → Add local repository…**
3. Укажите папку, куда распакован проект.
4. Нажмите **Publish repository**.
5. Имя репозитория, например `D2Profile`.
6. Снимите галочку **Keep this code private** — на бесплатном GitHub Pages
   сайт из приватного репозитория не публикуется.
7. **Publish repository**.

После этого репозиторий появится на GitHub.

## Шаг 2. Добавить секреты Twitch

В репозитории: **Settings → Secrets and variables → Actions → New repository secret**.

Добавьте:

| Имя | Значение |
|---|---|
| `TWITCH_CLIENT_ID` | Client ID приложения Twitch |
| `TWITCH_CLIENT_SECRET` | Client Secret приложения Twitch |
| `TWITCH_USER_ID` | `679035823` (необязательно, стоит по умолчанию) |

Если приложения ещё нет: <https://dev.twitch.tv/console/apps> → **Register Your Application**,
Category `Website`, OAuth Redirect URL `http://localhost`. Скопируйте Client ID и Secret.

**Не используйте** ключ потока (`live_...`) — это другой ключ, он даёт доступ к эфиру.

## Шаг 3. Разрешить Actions запись

**Settings → Actions → General → Workflow permissions**:

- выберите **Read and write permissions**;
- сохраните.

Без этого workflow не сможет коммитить обновлённые `data/*.json`.

## Шаг 4. Запустить сбор данных

**Actions → Update stream calendar → Run workflow → Run workflow** (ветка `main`).

Подождите 1–2 минуты. В репозитории должны обновиться:

- `data/streams.json` — календарь и статистика;
- `data/stats.json` — число фолловеров.

Если workflow упал — откройте лог: чаще всего это неверные `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET`.

## Шаг 5. Включить GitHub Pages

**Settings → Pages → Build and deployment**:

- **Source**: `Deploy from a branch`;
- **Branch**: `main`, папка `/ (root)`;
- **Save**.

Через 1–2 минуты сайт будет доступен по адресу:

```text
https://<твой-логин>.github.io/D2Profile/
```

Точный адрес GitHub покажет в разделе **Pages** после сохранения.

## Как обновлять сайт дальше

- **Дизайн и текст**: правите файлы → в GitHub Desktop делаете commit → **Push origin**.
  GitHub Pages пересобирает сайт автоматически.
- **Данные календаря**: обновляются сами через Actions, деплой не нужен.
- **Проверка данных**: `data/streams.json` и `data/stats.json` в репозитории.

## Если календарь показывает демо-данные

В `calendar.js` стоит `USE_DEMO_DATA = true`. Демо включается **только пока в
`data/streams.json` нет реальных записей**. После первого успешного запуска workflow
сайт сам переключится на реальные данные — менять код не нужно. Пока демо включено,
под календарём видна плашка «Демо-данные для примера».

## Ограничение

Twitch не отдаёт историческую статистику зрителей. «Средний онлайн» и «пик» начнут
заполняться только с момента запуска сбора. Старые дни получат просмотры и длительность
из VOD, но без среднего онлайна.

Если VOD нет вообще (Twitch их не хранит или они удалены), длительность и число эфиров
восстанавливаются по `data/viewer-samples.json`: workflow `Sample Twitch viewers`
пишет замер зрителей каждые 5 минут, пока идёт эфир. Пауза больше 30 минут считается
новым стримом, поэтому длительность получается приблизительной (плюс-минус интервал
запуска Actions).
