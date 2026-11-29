import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

export const echoMessageUseCase = {
  replyDelayMs: 5000,

  async execute({ chatId, text }) {
    const reply = `хаха, я за тобой повторяю: ${text}`
    await new Promise((resolve) => setTimeout(resolve, this.replyDelayMs))
    await telegramApiClient.sendMessage(chatId, reply)
  },
}
