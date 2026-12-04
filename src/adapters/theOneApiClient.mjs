import { config } from '../config.mjs'

const REQUEST_TIMEOUT_MS = 5000

const createApiError = (code, details = {}) => Object.assign(new Error(code), { code, ...details })

export const theOneApiClient = {
  baseUrl: 'https://the-one-api.dev/v2',

  async getRandomQuote() {
    let response

    try {
      response = await fetch(this.baseUrl + '/quotes/random/', {
        headers: { Authorization: `Bearer ${config.THE_ONE_API_TOKEN}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError('serviceUnavailable', { cause })
    }

    const data = await response.json().catch(() => null)

    if (!response.ok || typeof data?.dialog !== 'string' || !data.dialog.trim()) {
      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.dialog.trim()
  },
}
