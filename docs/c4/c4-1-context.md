# C4 Level 1 — System Context

Telegram-бот: конвертация валют и погода.

```mermaid
C4Context
title System Context — Telegram-бот (валюты и погода)

Person(user, "Пользователь", "Пишет боту в личку или в группе")

System(bot, "Telegram-бот", "Принимает команды, конвертирует валюты и показывает погоду")

System_Ext(telegram, "Telegram", "Доставляет сообщения между пользователем и ботом")
System_Ext(frankfurter, "Frankfurter", "Отдаёт актуальные курсы валют")
System_Ext(weatherapi, "WeatherAPI.com", "Отдаёт текущую погоду по городу")

Rel(user, telegram, "Отправляет сообщения и команды")
Rel(telegram, bot, "Webhook с апдейтами", "HTTPS")
Rel(bot, telegram, "Отправляет ответы", "HTTPS / Bot API")
Rel(bot, frankfurter, "Запрашивает курс", "HTTPS")
Rel(bot, weatherapi, "Запрашивает погоду", "HTTPS")
```
