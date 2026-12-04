import { jokeApiClient } from '../adapters/jokeApiClient.mjs'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getJokePresenter } from '../presentation/presenters/getJokePresenter.mjs'

export const getJokeUseCase = {
  async execute({ chatId, category, extraArguments = [] }) {
    if (extraArguments.length > 0) {
      await telegramApiClient.sendMessage(chatId, getJokePresenter.invalidRequest())
      return
    }

    try {
      const joke = await jokeApiClient.getJoke(category)

      await telegramApiClient.sendMessage(chatId, getJokePresenter.joke(joke))
    } catch (error) {
      if (error.code === 'categoryNotFound') {
        const categories = await getCategoriesOrNull()

        await telegramApiClient.sendMessage(chatId, getJokePresenter.categoryNotFound({ category, categories }))
        return
      }

      await telegramApiClient.sendMessage(chatId, getJokePresenter.jokeUnavailable())
    }
  },
}

// FR-2.6: категории, в которых нет безопасных шуток, в список для пользователя не попадают
const EXCLUDED_CATEGORIES = new Set(['dark'])

// Ошибка получения списка не должна ломать ответ «нет шуток»: отвечаем без списка
const getCategoriesOrNull = async () => {
  try {
    const categories = await jokeApiClient.getCategories()
    const shownCategories = categories.filter((category) => !EXCLUDED_CATEGORIES.has(category.toLowerCase()))

    return shownCategories.length > 0 ? shownCategories : null
  } catch {
    return null
  }
}
