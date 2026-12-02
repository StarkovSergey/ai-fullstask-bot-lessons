import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { weatherApiClient } from '../adapters/weatherApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getWeatherPresenter } from '../presentation/presenters/getWeatherPresenter.mjs'

export const getWeatherUseCase = {
  async execute({ chatId, city }) {
    if (!city?.trim()) {
      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityNotSpecified())
      return
    }

    try {
      const weather = await weatherApiClient.getCurrentWeather(city)

      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weather(weather))
    } catch (error) {
      if (error.code === 'cityNotFound') {
        await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityNotFound(city))
        return
      }

      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weatherUnavailable())
    }
  },
}
