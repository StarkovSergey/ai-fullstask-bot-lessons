import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

const HELP_MESSAGE = `Рад буду помочь, выбери команду:
/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR
/weather <город> — погода сейчас, например /weather Минск`

export const defaultHelpUseCase = {
  async execute({ chatId }) {
    await telegramApiClient.sendMessage(chatId, HELP_MESSAGE)
  },
}
