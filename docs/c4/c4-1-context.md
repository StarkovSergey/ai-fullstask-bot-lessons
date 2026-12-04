# C4 Level 1 — System Context

Telegram-бот: конвертация валют, погода, шутки и фото собак.

```mermaid
C4Context
title System Context — Telegram-бот (валюты, погода, шутки, фото собак)

Person(user, "Пользователь", "Пишет боту в личку или в группе")
System_Ext(telegram, "Telegram", "Доставляет сообщения между пользователем и ботом")
System(bot, "Telegram-бот", "Принимает команды, конвертирует валюты, показывает погоду, присылает шутки и фото собак")

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "Отдаёт актуальные курсы валют")
    System_Ext(weatherapi, "WeatherAPI.com", "Отдаёт текущую погоду по городу")
    System_Ext(jokeapi, "JokeAPI", "Отдаёт случайную безопасную шутку, при желании из категории")
    System_Ext(dogceo, "Dog CEO", "Отдаёт адрес случайного фото собаки")
}

UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")

Rel(user, telegram, "Отправляет сообщения и команды")
Rel(telegram, bot, "Webhook с апдейтами", "HTTPS")
Rel(bot, telegram, "Отправляет ответы", "HTTPS / Bot API")
Rel(bot, frankfurter, "Запрашивает курс", "HTTPS")
Rel(bot, weatherapi, "Запрашивает погоду", "HTTPS")
Rel(bot, jokeapi, "Запрашивает шутку", "HTTPS")
Rel(bot, dogceo, "Запрашивает фото собаки", "HTTPS")
```
