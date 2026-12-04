# Сценарий — Подсказка при непонятном сообщении

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Непонятный запрос

    user->>+system: Пишет что-то вне известных команд<br/>(обычный текст, /foo, стикер, фото)
    system-->>-user: "Рад буду помочь, выбери команду:<br/>/start — приветствие<br/>/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR<br/>/weather <город> — погода сейчас, например /weather Минск<br/>/joke [категория] — шутка, например /joke programming<br/>/dog — случайное фото собаки<br/>/lotr — случайная цитата из «Властелина колец»"

    Note right of system: Любое сообщение, которое не является<br/>/start, /convert, /weather, /joke, /dog или /lotr,<br/>получает этот ответ со списком команд.
```
