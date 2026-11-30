# C4 Level 3 — Component (Bot Backend)

Компоненты внутри единственного контейнера по трёхслойной архитектуре: presentation → application → adapters.

```mermaid
C4Component
title Component Diagram — Bot Backend

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")
System_Ext(frankfurter, "Frankfurter", "API курсов валют")
System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")

Container_Boundary(backend, "Bot Backend") {
    Boundary(presentation, "Presentation", "Module") {
        Component(http_app, "Http App", "Hono App", "Корневое HTTP-приложение: монтирует роуты и обрабатывает 404")
        Component(webhook_router, "Telegram Webhook Router", "Hono Router", "Проверяет секрет webhook, разбирает Update и направляет в use case")
    }

    Boundary(application, "Application", "Module") {
        Component(start_uc, "Start Message Use Case", "JavaScript Module", "Формирует приветствие и примеры команд")
        Component(convert_uc, "Convert Currency Use Case", "JavaScript Module", "Парсит /convert, считает сумму по курсу и отвечает")
        Component(weather_uc, "Get Weather Use Case", "JavaScript Module", "Парсит /weather, получает погоду и отвечает")
        Component(default_uc, "Default Help Use Case", "JavaScript Module", "Отвечает списком доступных команд")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(telegram_client, "Telegram API Client", "JavaScript Module", "Вызовы Bot API: sendMessage, setWebhook")
        Component(frankfurter_client, "Frankfurter API Client", "JavaScript Module", "Запрос курса одной валюты к другой")
        Component(weather_client, "Weather API Client", "JavaScript Module", "Запрос текущей погоды по городу")
    }
}

Rel(telegram, webhook_router, "POST /telegram/webhook", "HTTPS")
Rel(http_app, webhook_router, "монтирует /telegram")
Rel(webhook_router, start_uc, "команда /start")
Rel(webhook_router, convert_uc, "команда /convert")
Rel(webhook_router, weather_uc, "команда /weather")
Rel(webhook_router, default_uc, "прочие сообщения")

Rel(start_uc, telegram_client, "sendMessage")
Rel(convert_uc, frankfurter_client, "получить курс")
Rel(convert_uc, telegram_client, "sendMessage")
Rel(weather_uc, weather_client, "получить погоду")
Rel(weather_uc, telegram_client, "sendMessage")
Rel(default_uc, telegram_client, "sendMessage")

Rel(telegram_client, telegram, "Bot API", "HTTPS")
Rel(frankfurter_client, frankfurter, "GET /v2/rate", "HTTPS")
Rel(weather_client, weatherapi, "GET /v1/current.json", "HTTPS")
```
