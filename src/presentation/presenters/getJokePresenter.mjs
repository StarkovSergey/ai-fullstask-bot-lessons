const FORMAT_HINT = `Формат: /joke или /joke <категория>
Например: /joke programming`

export const getJokePresenter = {
  joke(joke) {
    if (joke.type === 'twopart') {
      return `😄 ${joke.setup}\n\n${joke.delivery}`
    }

    return `😄 ${joke.joke}`
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`
  },

  categoryNotFound({ category, categories }) {
    const categoriesLine = categories?.length ? `Категории сервиса: ${categories.join(', ')}\n` : ''

    return `❌ Не нашёл шуток в категории «${category}».\n${categoriesLine}${FORMAT_HINT}`
  },

  jokeUnavailable() {
    return '⚠️ Сервис шуток сейчас недоступен, попробуй позже.'
  },
}
