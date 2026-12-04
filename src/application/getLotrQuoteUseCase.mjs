import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { theOneApiClient } from '../adapters/theOneApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getLotrQuotePresenter } from '../presentation/presenters/getLotrQuotePresenter.mjs'

export const getLotrQuoteUseCase = {
  async execute({ chatId }) {
    try {
      const quote = await theOneApiClient.getRandomQuote()

      await telegramApiClient.sendMessage(chatId, getLotrQuotePresenter.quote(quote))
    } catch {
      await telegramApiClient.sendMessage(chatId, getLotrQuotePresenter.quoteUnavailable())
    }
  },
}
