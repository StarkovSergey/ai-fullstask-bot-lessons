# C4 Level 1 — System Context

Telegram-бот: конвертация валют, погода, шутки, фото собак и цитаты из «Властелина колец».

```mermaid
C4Context
title System Context — Telegram-бот (валюты, погода, шутки, фото собак, цитаты)

Person(user, "Пользователь", "Пишет боту в личку или в группе")
System_Ext(telegram, "Telegram", "Доставляет сообщения между пользователем и ботом")
System(bot, "Telegram-бот", "Принимает команды, конвертирует валюты, показывает погоду, присылает шутки, фото собак и цитаты из фильма")

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "Отдаёт актуальные курсы валют")
    System_Ext(weatherapi, "WeatherAPI.com", "Отдаёт текущую погоду по городу")
    System_Ext(jokeapi, "JokeAPI", "Отдаёт случайную безопасную шутку, при желании из категории")
    System_Ext(dogceo, "Dog CEO", "Отдаёт адрес случайного фото собаки")
    System_Ext(theoneapi, "The One API", "Отдаёт случайную цитату из «Властелина колец», доступ по токену")
}

UpdateLayoutConfig($c4ShapeInRow="5", $c4BoundaryInRow="1")

Rel(user, telegram, "Отправляет сообщения и команды")
Rel(telegram, bot, "Webhook с апдейтами", "HTTPS")
Rel(bot, telegram, "Отправляет ответы", "HTTPS / Bot API")
Rel(bot, frankfurter, "Запрашивает курс", "HTTPS")
Rel(bot, weatherapi, "Запрашивает погоду", "HTTPS")
Rel(bot, jokeapi, "Запрашивает шутку", "HTTPS")
Rel(bot, dogceo, "Запрашивает фото собаки", "HTTPS")
Rel(bot, theoneapi, "Запрашивает цитату", "HTTPS")
```
