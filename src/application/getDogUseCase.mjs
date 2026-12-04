import { dogApiClient } from '../adapters/dogApiClient.mjs'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getDogPresenter } from '../presentation/presenters/getDogPresenter.mjs'

export const getDogUseCase = {
  async execute({ chatId }) {
    let photoUrl

    try {
      photoUrl = await dogApiClient.getRandomPhotoUrl()
    } catch {
      await telegramApiClient.sendMessage(chatId, getDogPresenter.dogUnavailable())
      return
    }

    try {
      await telegramApiClient.sendPhoto(chatId, photoUrl)
    } catch {
      await telegramApiClient.sendMessage(chatId, getDogPresenter.photoSendFailed())
    }
  },
}
