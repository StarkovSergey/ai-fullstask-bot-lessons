# AGENT.md — архитектурный подход проекта

Документ для агентов и разработчиков. При развитии бота и связанных модулей придерживайся описанных ниже решений, принятых в ходе работы над проектом.

## Общий принцип

Используем **трёхслойную архитектуру** (3-layered architecture) и **Separation of Concerns**.

Это **не** Clean Architecture / Hexagonal в полном виде:

- без выделенных entities;
- пока без портов и явных интерфейсов (это цель следующего этапа, см. [«Переходный этап»](#переходный-этап-к-инверсии-зависимостей));
- без отдельного domain-слоя;
- без лишних абстракций «на вырост».

Достаточно трёх слоёв с понятной ответственностью и простыми объектами.

## Слои

| Слой | Папка | Роль | Пример |
|------|--------|------|--------|
| **Presentation** | `presentation/` | Входная точка взаимодействия с внешним миром на уровне «сервера»: polling, HTTP, webhook, CLI. Достаёт входные данные, маршрутизирует команды, вызывает use case. **Формирует все пользовательские тексты** (presenters). | `telegramWebhookRouter`, `telegramMessageRouter`, `convertCurrencyPresenter` |
| **Application** | `application/` | Бизнес-сценарии (use cases). Валидируют вход, вызывают adapters, решают, **какой** ответ отправить, и отправляют его через adapter. Сами текстов не пишут. | `convertCurrencyUseCase` |
| **Adapters** | `adapters/` | Доступ к внешним системам и инфраструктуре (Telegram Bot API, Frankfurter, WeatherAPI, БД, файлы и т.п.). | `telegramApiClient`, `frankfurterApiClient` |

Текущая структура кода (`src/`):

```text
src/
  index.mjs                            # composition root — только сборка и старт
    presentation/
      http-app.mjs                       # корневое Hono-приложение: GET /health, монтирует роуты
      telegram-webhook-router.mjs        # HTTP: секрет webhook, подтверждение запроса
      telegram-message-router.mjs        # разбор Update, switch по команде, вызов use case
      presenters/
        convertCurrencyPresenter.mjs     # тексты и форматирование для одного use case
    application/
      convertCurrencyUseCase.mjs
    adapters/
      telegramApiClient.mjs
      frankfurterApiClient.mjs
```

Учебная эталонная структура (см. `03-3-layered-architecture/`):

```text
03-3-layered-architecture/
  index.mjs                         # composition root — только сборка и старт
  presentation/
    telegramPollingServer.mjs
  application/
    echoMessageUseCase.mjs
  adapters/
    telegramApiClient.mjs
```

## Объекты-слои

Предпочтительный стиль — **один экспортируемый объект на файл** с методами, а не классы и не россыпь свободных функций без нужды.

### `telegramApiClient` (adapter)

- Знает URL и детали Telegram Bot API.
- Методы вроде `getUpdates(offset)`, `sendMessage(chatId, text)`.
- Не содержит бизнес-формулировок ответов бота.
- Токен берёт из `token.mjs` (секреты не коммитить; см. `.gitignore`).

### use case, например `convertCurrencyUseCase` (application)

- Метод `execute({ chatId, ...именованные параметры })` — например `{ chatId, amount, fromCurrency, toCurrency }` или `{ chatId, city }`.
- Принимает **именованные параметры**, а не склеенную строку команды: разбирать текст сообщения на токены — дело presentation.
- Валидирует значения (формат суммы, коды валют, пустой город) — это часть сценария.
- Решает, **какой** случай произошёл (успех, неверный запрос, неизвестная валюта, сервис недоступен), и выбирает соответствующее сообщение у presenter.
- Для отправки сообщения вызывает adapter (`telegramApiClient.sendMessage`) сам: на один запрос можно отправить несколько сообщений, в том числе другим пользователям.
- **Не пишет тексты ответов и не форматирует числа** — это делает presenter.
- Не знает про `setInterval`, offset, формат сырого Update из Telegram и HTTP.

### `*Presenter` (presentation)

- Один объект на use case в `presentation/presenters/`, имя файла = имя объекта (`convertCurrencyPresenter.mjs`).
- Методы возвращают строку: `converted(...)`, `invalidRequest()`, `unknownCurrency(currency)`, `ratesUnavailable()`.
- Хранит тексты, подсказки формата, эмодзи и форматирование чисел (`Intl.NumberFormat`).
- Ничего не отправляет и не обращается к adapters.

### `telegramMessageRouter` (presentation)

- Метод `handleUpdate(update)`: достаёт `chatId` и текст, нормализует команду (регистр, суффикс `@имя_бота`, лишние пробелы), `switch` по команде.
- Раскладывает аргументы по именованным параметрам и вызывает use case.
- Сообщение без текста (стикер, фото) и неизвестная команда → use case подсказки по умолчанию.
- Update без `message` игнорирует без ответа.

### `httpApp` (presentation)

- Корневое Hono-приложение: монтирует роуты и обрабатывает 404.
- `GET /health` — liveness без секретов и без обращений к внешним сервисам; отвечает `200` и `{"status":"ok"}`.

### `telegramWebhookRouter` (presentation)

- Только HTTP: проверка секрета `X-Telegram-Bot-Api-Secret-Token` (при несовпадении — 401), передача Update в `telegramMessageRouter`.
- Для валидного запроса **всегда** отвечает `200`, даже если use case упал, иначе Telegram будет присылать то же сообщение повторно.

### `telegramPollingServer` (presentation)

- Хранит и обновляет `offset`.
- На каждом тике: `getUpdates` → обработка апдейтов → вызов use case.
- Игнорирует апдейты без текста (или иначе фильтрует вход на границе).
- `start(intervalMs)` запускает цикл; `index.mjs` только вызывает `start()`.

## Направление зависимостей

```text
presentation  →  application  →  adapters
presentation  →  adapters        # допустимо для чтения входа (getUpdates)
index.mjs     →  presentation    # composition root
```

- Application **не** должен знать про polling/`setInterval`, HTTP и формат сырого Update.
- Adapter **не** должен знать про use case и формулировки ответов.
- Use case **не** содержит тексты ответов: они в presenters (presentation).
- Presentation **не** содержит бизнес-логику (валидацию, расчёты, обращения к внешним API) — только разбор входа, маршрутизацию и presenters.

**Временное исключение:** use case импортирует presenter из `presentation/presenters/` (`application → presentation`). Это нарушение сознательное, см. следующий раздел.

При добавлении фич сохраняй остальное направление. Не тащи Telegram-детали в application и не размазывай сценарий по adapter.

## Переходный этап к инверсии зависимостей

Сейчас use cases импортируют presenters напрямую. Это **промежуточный шаг**: цель — инверсия зависимостей, где use cases зависят от портов (интерфейсов), а presenters, Telegram-клиент и API-клиенты становятся их реализациями (инфраструктура, «всё — адаптеры»).

Правила на время перехода:

- Импортировать из `presentation/` в `application/` можно **только presenters**. Любые другие зависимости `application → presentation` недопустимы.
- Presenter не должен зависеть от use cases и adapters, чтобы его можно было позже подставить через порт.
- Методы presenter (`converted`, `invalidRequest` и т.п.) — будущий контракт порта; меняй их осознанно.
- Не «исправляй» это нарушение по ходу посторонних задач и не вводи порты/DI-контейнер без отдельного решения. Переход делается отдельной задачей сразу для всех use cases, чтобы стиль оставался единым.
- Связи `use case → presenter` на C4-диаграммах помечены как «временная зависимость»; при смене подхода обнови диаграммы.

## Separation of Concerns — практические правила

1. **Новый способ получения апдейтов** (webhook вместо polling) → новый объект в `presentation/`, application и adapters по возможности не ломать.
2. **Новый сценарий бота** → новый use case в `application/` + новый presenter в `presentation/presenters/` + новая ветка `switch` в `telegramMessageRouter`. Существующие сценарии при этом не переписываются.
3. **Новый внешний API / хранилище** → новый client в `adapters/`.
4. **Не плодить слои** (domain, ports, repositories), пока реальной сложности нет; порты вводятся на отдельном этапе (см. выше).
5. **Один файл — одна главная ответственность**, имя файла = имя объекта.
6. **Тексты ответов и форматирование** — только в presenter. Менять формулировки не должно требовать правки use case.
7. **Разбор команды** (токенизация, `@имя_бота`, регистр) — в presentation. Use case получает именованные параметры.

## Ошибки adapters внешних API

- Adapter бросает ошибку с полем `code` (`serviceUnavailable`, `unknownCurrency`, `cityNotFound` и т.п.): по нему use case выбирает ответ.
- В ошибку кладётся полезный контекст: `status` HTTP-ответа и `responseData` (разобранное тело), для сетевого сбоя — `cause`.
- **Не** клади в ошибку URL запроса, если в нём секрет (например, ключ WeatherAPI в query-параметре `key`).
- Коды ошибок внешних API выноси в именованные константы (например, `LOCATION_NOT_FOUND_ERROR_CODE = 1006`), не оставляй magic numbers.

## Telegram Bot API — договорённости проекта

- Long polling через `getUpdates`; webhook и `getUpdates` взаимоисключающи.
- Чтобы не получать старые апдейты повторно, всегда продвигать `offset = update_id + 1` после обработки.
- `getUpdates` за один запрос отдаёт ограниченную пачку (по умолчанию до 100); апдейты старше ~24 часов на стороне Telegram не хранятся.
- Отправка ответов — через `sendMessage` в adapter; вызывает его use case.
- Текущий основной режим — **webhook** (`POST /telegram/webhook`, `setWebhook` при старте). Polling остаётся в учебных папках `01-…`–`03-…`.
- Webhook защищён секретным токеном; запросы без него отклоняются и ответов пользователю не порождают.
- Ответ Telegram на валидный webhook — всегда `200` (см. `telegramWebhookRouter`).

## Секреты и конфигурация

- Токен бота, секрет webhook и ключ WeatherAPI (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`) — в `token.mjs` в корне репозитория.
- В репозитории хранится только шаблон `token.example.mjs` с заглушками.
- `token.mjs`, `.env` и аналоги — в `.gitignore`.
- В коде уроков/слоёв импортировать секреты, не хардкодить в новых местах.
- Секреты не показываются пользователю, не пишутся в логи и не попадают в тексты ошибок.

## Документация и C4

- Спецификации — `docs/specs/`, сценарии — `docs/use-cases/`, диаграммы C4 — `docs/c4/` (Mermaid в `.md`).
- Контейнерная диаграмма (`c4-2-container.md`) описывает прод. Deployment-диаграммы: `docs/c4/c4-deployment-local.md` (локально, `pnpm dev` + `cloudflared`) и `docs/c4/c4-deployment-prod.md` (Render, `render.yaml`).
- Уровень 3 по контейнеру — `docs/c4/telegram-bot/c4-3-component.md`, плюс по одной диаграмме на use case: `c4-3-component-<use-case>.md`.
- При изменении слоёв, компонентов или связей сначала обнови C4, затем код. Для работы с C4 используй локальный skill `c4-from-docs`.
- Все пользовательские ответы бота — на русском, в точности как в спецификациях.

## Эволюция проекта

Папки `01-…`, `02-…`, `03-…` — учебные шаги. **Актуальный целевой стиль** для нового кода — как в `03-3-layered-architecture/`.

При развитии:

- сначала клади изменение в правильный слой;
- `index.mjs` оставляй тонким composition root;
- усложняй архитектуру (интерфейсы, domain, DI-контейнер) только когда трёх слоёв явно не хватает.

## Краткий чеклист перед коммитом фичи

- [ ] Логика сценария и валидация — в `application/`
- [ ] Тексты ответов и форматирование — в `presentation/presenters/`, не в use case
- [ ] Вызовы Telegram (или другого API) — в `adapters/`
- [ ] Polling / HTTP / webhook / разбор команды — в `presentation/`
- [ ] Use case получает именованные параметры, а не строку команды
- [ ] Из `presentation/` в `application/` импортируются только presenters (переходный этап)
- [ ] Нет entities/ports «на будущее» без необходимости
- [ ] C4-диаграммы соответствуют изменениям
- [ ] Секреты не попали в git, в ошибках и логах их нет
