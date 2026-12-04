export const config = {
  TELEGRAM_TOKEN: process.env.TELEGRAM_TOKEN,
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET,
  WEATHER_API_KEY: process.env.WEATHER_API_KEY,
  THE_ONE_API_TOKEN: process.env.THE_ONE_API_TOKEN,
  PUBLIC_URL: process.env.PUBLIC_URL,
}

const missing = Object.entries(config)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => key)

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
}
