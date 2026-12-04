const ANY_CATEGORY = 'Any'
const NO_MATCHING_JOKE_ERROR_CODE = 106
const REQUEST_TIMEOUT_MS = 5000

const createApiError = (code, details = {}) => Object.assign(new Error(code), { code, ...details })

export const jokeApiClient = {
  baseUrl: 'https://v2.jokeapi.dev',

  async getJoke(category) {
    // Безопасный режим — флаг без значения: JokeAPI игнорирует `?safe-mode=`, поэтому searchParams не подходит
    const url = new URL(`/joke/${encodeURIComponent(category || ANY_CATEGORY)}?safe-mode`, this.baseUrl)

    let response

    try {
      response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    } catch (cause) {
      throw createApiError('serviceUnavailable', { cause })
    }

    const data = await response.json().catch(() => null)

    if (data?.error === true) {
      // Неизвестная категория и категория без безопасных шуток — один и тот же ответ сервиса
      if (data.code === NO_MATCHING_JOKE_ERROR_CODE) {
        throw createApiError('categoryNotFound', { status: response.status, responseData: data })
      }

      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    if (!response.ok) {
      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    if (data?.type === 'single' && typeof data.joke === 'string' && data.joke.trim()) {
      return { type: 'single', joke: data.joke }
    }

    if (
      data?.type === 'twopart' &&
      typeof data.setup === 'string' &&
      data.setup.trim() &&
      typeof data.delivery === 'string' &&
      data.delivery.trim()
    ) {
      return { type: 'twopart', setup: data.setup, delivery: data.delivery }
    }

    throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
  },

  async getCategories() {
    let response

    try {
      response = await fetch(new URL('/categories', this.baseUrl), {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError('serviceUnavailable', { cause })
    }

    const data = await response.json().catch(() => null)
    const categories = data?.categories

    if (
      !response.ok ||
      data?.error === true ||
      !Array.isArray(categories) ||
      categories.length === 0 ||
      !categories.every((category) => typeof category === 'string' && category.trim())
    ) {
      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    return categories
  },
}
