const REQUEST_TIMEOUT_MS = 5000
const TEXT_REJECTED_STATUS = 400

const createApiError = (code, details = {}) => Object.assign(new Error(code), { code, ...details })

export const cataasApiClient = {
  baseUrl: 'https://cataas.com',

  // Случайный котик без надписи: GET /cat?json=true
  async getRandomCatPhotoUrl() {
    return this.requestPhotoUrl('/cat')
  },

  // Случайный котик с надписью: GET /cat/says/<текст>?json=true
  async getCatWithTextPhotoUrl(text) {
    // Текст пользователя кодируем целиком: «/», «?», «#» не должны менять путь и параметры запроса
    return this.requestPhotoUrl(`/cat/says/${encodeURIComponent(text)}`)
  },

  async requestPhotoUrl(path) {
    const url = new URL(path, this.baseUrl)
    url.searchParams.set('json', 'true')

    let response

    try {
      response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    } catch (cause) {
      throw createApiError('serviceUnavailable', { cause })
    }

    const data = await response.json().catch(() => null)

    // Сервис отвечает 400, если закодированный текст не поместился в лимит (эмодзи и т.п.)
    if (response.status === TEXT_REJECTED_STATUS) {
      throw createApiError('textRejected', { status: response.status, responseData: data })
    }

    if (!response.ok || typeof data?.url !== 'string' || !data.url.startsWith(this.baseUrl + '/')) {
      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.url
  },
}
