# Telegram-бот

Бот на Node.js + Hono, работает через webhook. Архитектура — 3 слоя (`presentation → application → adapters`), подробности в [AGENTS.md](AGENTS.md).

- 🤖 Бот: https://t.me/maranwe_bot
- 🌐 Бэкенд (Render): https://ai-fullstask-bot-lessons.onrender.com
- ❤️ Health: `GET /health` → `200 {"status":"ok"}`

## Команды

| Команда                      | Что делает                   | Внешний API |
| ---------------------------- | ---------------------------- | ----------- |
| `/start`                     | приветствие                  | —           |
| `/weather <город>`           | погода                       | WeatherAPI  |
| `/convert <сумма> <из> <в>`  | конвертация валют            | Frankfurter |
| `/joke`, `/joke <категория>` | шутка (single и twopart)     | JokeAPI     |
| `/dog`                       | фото собаки                  | Dog CEO     |
| `/cat [текст]` ⭐            | фото кота (с текстом)        | CATAAS      |
| `/lotr` ⭐                   | цитата из «Властелина колец» | The One API |

⭐ — собственные доработки: `/cat` (картинка кота, опционально с надписью) и `/lotr` (случайная цитата). Спецификации: [`docs/specs/05-lotr.md`](docs/specs/05-lotr.md), [`docs/specs/06-cat.md`](docs/specs/06-cat.md).

## Запуск

```bash
pnpm install
cp .env.example .env   # заполнить значения
pnpm dev               # локально; для webhook: pnpm tunnel
```

## Документация

- Спецификации — [`docs/specs/`](docs/specs)
- Диаграммы сценариев (успех / отказ сервиса) — [`docs/use-cases/`](docs/use-cases)
- C4 (context, container, component, deployment local/prod) — [`docs/c4/`](docs/c4)

## Ручная проверка

| Сценарий                                  | Ожидаемо                       | Статус |
| ----------------------------------------- | ------------------------------ | ------ |
| `/start`                                  | приветствие                    | ✅     |
| `/weather Москва`                         | погода                         | ✅     |
| `/weather` без города / неизвестный город | понятное сообщение             | ✅     |
| `/convert 100 USD EUR`                    | результат                      | ✅     |
| `/convert` с неверными данными            | подсказка формата              | ✅     |
| `/joke` (single и twopart)                | шутка                          | ✅     |
| `/joke programming`                       | шутка из категории             | ✅     |
| `/joke unknown`                           | сообщение о неверной категории | ✅     |
| `/dog`                                    | фото, а не ссылка              | ✅     |
| `/cat`, `/lotr` ⭐                        | картинка / цитата              | ✅     |
| Неверный URL JokeAPI                      | сообщение «сервис недоступен»  | ✅     |
| Неверный URL Dog CEO                      | сообщение «сервис недоступен»  | ✅     |
| Неизвестная команда / стикер              | подсказка со списком команд    | ✅     |

### Скриншот диалога

`/joke`, `/joke programming`, `/dog` и ответы бота:

![/joke](docs/screens/joke.png)

![/joke programming](docs/screens/joke-programming.png)

![/dog](docs/screens/dog.png)
