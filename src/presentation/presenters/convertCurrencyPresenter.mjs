const FORMAT_HINT = `Формат: /convert <сумма> <из валюты> <в валюту>
Например: /convert 100 USD EUR`

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 4,
})

const rateFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 10,
})

export const convertCurrencyPresenter = {
  converted({ amount, fromCurrency, toCurrency, convertedAmount, rate, date }) {
    return `💱 ${numberFormatter.format(amount)} ${fromCurrency} = ${numberFormatter.format(convertedAmount)} ${toCurrency}
Курс на ${date}: 1 ${fromCurrency} = ${rateFormatter.format(rate)} ${toCurrency}`
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`
  },

  unknownCurrency(currency) {
    return `❌ Не знаю такую валюту (${currency}).\n${FORMAT_HINT}`
  },

  ratesUnavailable() {
    return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.'
  },
}
