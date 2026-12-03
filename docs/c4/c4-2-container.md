# C4 Level 2 — Container

Один деплоируемый backend: Node.js + Hono, webhook от Telegram. Диаграмма показывает **продакшен** (Render); где и как контейнер запускается — на deployment-диаграммах:

- [Продакшен (Render)](c4-deployment-prod.md)
- [Локальная разработка](c4-deployment-local.md)

```mermaid
C4Container
title Container Diagram — Telegram-бот (валюты и погода)

Person(user, "Пользователь", "Пишет боту в личку или в группе")

System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")
System_Ext(frankfurter, "Frankfurter", "API курсов валют")
System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")

System_Boundary(system, "Telegram-бот") {
    Container(backend, "Bot Backend", "Node.js, Hono", "Принимает webhook, маршрутизирует команды, вызывает внешние API и отвечает пользователю")
}

Rel(user, telegram, "Пишет сообщения и команды")
Rel(telegram, backend, "POST /telegram/webhook", "HTTPS")
Rel(backend, telegram, "sendMessage, setWebhook", "HTTPS / Bot API")
Rel(backend, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(backend, weatherapi, "GET /v1/current.json", "HTTPS")
```
