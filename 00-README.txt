D2Profile — публикация сайта на GitHub Pages
============================================

Внутри — готовый статический сайт (профиль + календарь стримов).
Токенов и паролей в файлах нет: они добавляются только в настройках GitHub.

Что понадобится
---------------
- Аккаунт GitHub.
- GitHub Desktop: https://desktop.github.com/ (проще всего).
- Приложение Twitch для API: https://dev.twitch.tv/console/apps
  Category: Website, OAuth Redirect URL: http://localhost
  Оттуда нужны Client ID и Client Secret.
  ВАЖНО: ключ потока (live_...) не нужен и никуда вставлять его нельзя.


Шаг 1. Опубликовать папку
------------------------
1. Распакуй архив.
2. Открой GitHub Desktop и войди в свой GitHub.
3. File → Add local repository → выбери распакованную папку.
   Если GitHub Desktop предложит создать репозиторий — согласись.
4. Нажми Publish repository.
   - Name: D2Profile (или любое другое имя)
   - Сними галочку "Keep this code private" (для бесплатного GitHub Pages
     репозиторий должен быть публичным)
   - Publish repository.


Шаг 2. Добавить секреты Twitch
------------------------------
В репозитории на github.com:
Settings → Secrets and variables → Actions → New repository secret

Добавь:
  TWITCH_CLIENT_ID      = Client ID приложения Twitch
  TWITCH_CLIENT_SECRET  = Client Secret приложения Twitch
  TWITCH_USER_ID        = 679035823   (необязательно)


Шаг 3. Разрешить Actions запись
-------------------------------
Settings → Actions → General → Workflow permissions
  → Read and write permissions → Save


Шаг 4. Запустить сбор данных
----------------------------
Actions → Update stream calendar → Run workflow → Run workflow (ветка main)

Подожди 1–2 минуты. Обновятся data/streams.json и data/stats.json.
Если workflow упал — проверь, что Client ID и Client Secret верные.


Шаг 5. Включить GitHub Pages
----------------------------
Settings → Pages → Build and deployment
  Source: Deploy from a branch
  Branch: main, папка / (root)
  Save

Через 1–2 минуты сайт откроется по адресу:
  https://<твой-логин>.github.io/D2Profile/

Точный адрес GitHub покажет в разделе Pages.


Что дальше
----------
- Пока workflow ни разу не отработал, календарь показывает демо-данные.
  После первого успешного запуска сайт сам переключится на реальные.
- Дизайн и текст: правишь файлы → commit + push в GitHub Desktop →
  GitHub Pages пересобирает сайт автоматически.
- Данные календаря обновляются сами через Actions, деплой не нужен.
- Статистика зрителей начнёт заполняться только с момента запуска сбора:
  Twitch не отдаёт историю зрителей.

Подробная инструкция — в файле DEPLOY_GITHUB.md.
