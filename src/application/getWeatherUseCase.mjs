import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { weatherApiClient } from '../adapters/weatherApiClient.mjs'

const FORMAT_HINT = `Формат: /weather <город>
Например: /weather Минск`

export const getWeatherUseCase = {
  async execute({ chatId, city }) {
    if (!city?.trim()) {
      await telegramApiClient.sendMessage(chatId, `🤔 Не указан город.\n${FORMAT_HINT}`)
      return
    }

    try {
      const { location, current } = await weatherApiClient.getCurrentWeather(city)
      const reply = `🌤 ${location.name}, ${location.country} (${location.localtime})
${current.condition.text}, ${current.temp_c}°C (ощущается как ${current.feelslike_c}°C)
Ветер ${current.wind_kph} км/ч, влажность ${current.humidity}%`

      await telegramApiClient.sendMessage(chatId, reply)
    } catch (error) {
      if (error.code === 'cityNotFound') {
        await telegramApiClient.sendMessage(chatId, `❌ Не нашёл город «${city}».\n${FORMAT_HINT}`)
        return
      }

      await telegramApiClient.sendMessage(chatId, '⚠️ Сервис погоды сейчас недоступен, попробуй позже.')
    }
  },
}
