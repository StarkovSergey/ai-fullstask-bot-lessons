import { serve } from '@hono/node-server'
import { httpApp } from './presentation/http-app.mjs'
import { telegramApiClient } from './adapters/telegramApiClient.mjs'
import { config } from './config.mjs'

const PORT = 3000

serve({ fetch: httpApp.fetch, port: PORT }, async () => {
  console.log(`Server listening on http://localhost:${PORT}`)

  const webhookUrl = `${config.PUBLIC_URL}/telegram/webhook`
  const result = await telegramApiClient.setWebhook(webhookUrl)

  console.log('setWebhook:', result)
})
