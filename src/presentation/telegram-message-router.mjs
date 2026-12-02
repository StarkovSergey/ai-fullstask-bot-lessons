import { convertCurrencyUseCase } from '../application/convertCurrencyUseCase.mjs'
import { defaultHelpUseCase } from '../application/defaultHelpUseCase.mjs'
import { getWeatherUseCase } from '../application/getWeatherUseCase.mjs'
import { startMessageUseCase } from '../application/startMessageUseCase.mjs'

export const telegramMessageRouter = {
  async handleUpdate(update) {
    const message = update.message

    if (!message) {
      return
    }

    const chatId = message.chat?.id

    if (chatId === undefined || chatId === null) {
      return
    }

    const text = typeof message.text === 'string' ? message.text.trim() : ''
    const [rawCommand = '', ...args] = text.split(/\s+/)
    const command = rawCommand.split('@')[0].toLowerCase()

    switch (command) {
      case '/start':
        await startMessageUseCase.execute({ chatId, firstName: message.from?.first_name })
        break
      case '/convert': {
        const [amount, fromCurrency, toCurrency] = args
        await convertCurrencyUseCase.execute({ chatId, amount, fromCurrency, toCurrency })
        break
      }
      case '/weather':
        await getWeatherUseCase.execute({ chatId, city: args.join(' ') })
        break
      default:
        await defaultHelpUseCase.execute({ chatId })
    }
  },
}
