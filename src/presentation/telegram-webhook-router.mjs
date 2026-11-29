import { Hono } from 'hono'
import { WEBHOOK_SECRET } from '../../token.mjs'
import { echoMessageUseCase } from '../application/echoMessageUseCase.mjs'

export const telegramWebhookRouter = new Hono()

telegramWebhookRouter.post('/webhook', async (c) => {
  const secret = c.req.header('X-Telegram-Bot-Api-Secret-Token')

  if (secret !== WEBHOOK_SECRET) {
    return c.text('Unauthorized', 401)
  }

  const update = await c.req.json()

  await echoMessageUseCase.execute({
    chatId: update.message.chat.id,
    text: update.message.text,
  })

  return c.json({})
})
