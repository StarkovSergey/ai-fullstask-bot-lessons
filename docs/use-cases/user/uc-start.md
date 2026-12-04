# Сценарий — Приветствие при старте

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Первый запуск

    user->>+system: Отправляет /start

    alt В профиле есть имя
        system-->>user: "👋 Привет, Аня! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и цитаты из «Властелина колец».<br/>Попробуй, например:<br/>/convert 100 USD EUR<br/>/weather Минск<br/>/joke programming<br/>/dog<br/>/lotr"
    else Имени в профиле нет
        system-->>user: "👋 Привет! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и цитаты из «Властелина колец».<br/>Попробуй, например:<br/>/convert 100 USD EUR<br/>/weather Минск<br/>/joke programming<br/>/dog<br/>/lotr"
    end

    deactivate system

    Note right of system: Регистр команды не важен:<br/>/START работает так же, как /start.<br/>В группе допустимо /start@имя_бота.
```
