import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { defaultHelpPresenter } from '../presentation/presenters/defaultHelpPresenter.mjs'

export const defaultHelpUseCase = {
  async execute({ chatId }) {
    await telegramApiClient.sendMessage(chatId, defaultHelpPresenter.help())
  },
}
