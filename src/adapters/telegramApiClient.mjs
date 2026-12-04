import { config } from '../config.mjs'

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${config.TELEGRAM_TOKEN}`,

  async getUpdates(offset) {
    const url = new URL(this.baseUrl + '/getUpdates')
    if (offset) url.searchParams.set('offset', offset)

    const response = await fetch(url)
    const data = await response.json()
    return data.result ?? []
  },

  async sendMessage(chatId, text) {
    const response = await fetch(this.baseUrl + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendMessage failed with status ${response.status}`)
    }
  },

  async sendPhoto(chatId, photoUrl) {
    const response = await fetch(this.baseUrl + '/sendPhoto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendPhoto failed with status ${response.status}`)
    }
  },

  async setWebhook(webhookUrl) {
    const response = await fetch(this.baseUrl + '/setWebhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: config.WEBHOOK_SECRET,
      }),
    })

    return response.json()
  },
}
