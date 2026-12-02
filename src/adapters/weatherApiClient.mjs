import * as secrets from '../../token.mjs'

const LOCATION_NOT_FOUND_ERROR_CODE = 1006

const createApiError = (code) => Object.assign(new Error(code), { code })

export const weatherApiClient = {
  baseUrl: 'https://api.weatherapi.com',

  async getCurrentWeather(city) {
    const url = new URL('/v1/current.json', this.baseUrl)
    url.searchParams.set('key', secrets.WEATHER_API_KEY ?? '')
    url.searchParams.set('q', city)
    url.searchParams.set('lang', 'ru')

    let response

    try {
      response = await fetch(url)
    } catch {
      throw createApiError('serviceUnavailable')
    }

    const data = await response.json().catch(() => null)

    if (response.status === 400 && data?.error?.code === LOCATION_NOT_FOUND_ERROR_CODE) {
      throw createApiError('cityNotFound')
    }

    if (!response.ok) {
      throw createApiError('serviceUnavailable')
    }

    const { location, current } = data ?? {}

    if (
      !location?.name ||
      !location.country ||
      !location.localtime ||
      !current?.condition?.text ||
      !Number.isFinite(current.temp_c) ||
      !Number.isFinite(current.feelslike_c) ||
      !Number.isFinite(current.wind_kph) ||
      !Number.isFinite(current.humidity)
    ) {
      throw createApiError('serviceUnavailable')
    }

    return { location, current }
  },
}
