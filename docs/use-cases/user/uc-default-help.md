# Сценарий — Подсказка при непонятном сообщении

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Непонятный запрос

    user->>+system: Пишет что-то вне известных команд<br/>(обычный текст, /foo, стикер, фото)
    system-->>-user: "Рад буду помочь, выбери команду:<br/>/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR<br/>/weather <город> — погода сейчас, например /weather Минск"

    Note right of system: Любое сообщение, которое не является<br/>/start, /convert или /weather,<br/>получает этот ответ со списком команд.
```
