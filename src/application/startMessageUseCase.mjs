import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { startPresenter } from '../presentation/presenters/startPresenter.mjs'

export const startMessageUseCase = {
  async execute({ chatId, firstName }) {
    await telegramApiClient.sendMessage(chatId, startPresenter.greeting({ firstName }))
  },
}
