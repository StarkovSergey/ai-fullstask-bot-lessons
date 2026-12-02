import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

export const startMessageUseCase = {
  async execute({ chatId, firstName }) {
    const greeting = firstName?.trim() ? `👋 Привет, ${firstName.trim()}!` : '👋 Привет!'
    const reply = `${greeting} Я умею конвертировать валюты и показывать погоду.
Попробуй, например:
/convert 100 USD EUR
/weather Минск`

    await telegramApiClient.sendMessage(chatId, reply)
  },
}
