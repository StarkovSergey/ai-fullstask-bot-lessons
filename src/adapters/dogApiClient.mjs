const SUCCESS_STATUS = 'success'
const REQUEST_TIMEOUT_MS = 5000

const createApiError = (code, details = {}) => Object.assign(new Error(code), { code, ...details })

export const dogApiClient = {
  baseUrl: 'https://dog.ceo/api',

  async getRandomPhotoUrl() {
    let response

    try {
      response = await fetch(this.baseUrl + '/breeds/image/random', {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError('serviceUnavailable', { cause })
    }

    const data = await response.json().catch(() => null)

    if (
      !response.ok ||
      data?.status !== SUCCESS_STATUS ||
      typeof data.message !== 'string' ||
      !data.message.trim()
    ) {
      throw createApiError('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.message
  },
}
