const createApiError = (code, details = {}) => Object.assign(new Error(code), { code, ...details })

export const frankfurterApiClient = {
  baseUrl: 'https://api.frankfurter.dev',

  async getRate(fromCurrency, toCurrency) {
    let response

    try {
      response = await fetch(`${this.baseUrl}/v2/rate/${fromCurrency}/${toCurrency}`)
    } catch {
      throw createApiError('serviceUnavailable')
    }

    if (response.status === 422) {
      const data = await response.json().catch(() => ({}))
      const currency = data.message?.match(/invalid currency:\s*([A-Z]+)/i)?.[1]?.toUpperCase()

      throw createApiError('unknownCurrency', { currency })
    }

    if (!response.ok) {
      throw createApiError('serviceUnavailable')
    }

    const data = await response.json().catch(() => null)

    if (!data?.date || !Number.isFinite(data.rate)) {
      throw createApiError('serviceUnavailable')
    }

    return data
  },
}
