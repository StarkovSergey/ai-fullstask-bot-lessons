import { frankfurterApiClient } from '../adapters/frankfurterApiClient.mjs'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

const FORMAT_HINT = `Формат: /convert <сумма> <из валюты> <в валюту>
Например: /convert 100 USD EUR`

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 4,
})

const rateFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 10,
})

const parseRequest = ({ amount, fromCurrency, toCurrency }) => {
  const parsedAmount = Number(amount?.replace(',', '.'))

  if (
    !/^\d+(?:[.,]\d+)?$/.test(amount ?? '') ||
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0 ||
    !/^[a-z]{3}$/i.test(fromCurrency ?? '') ||
    !/^[a-z]{3}$/i.test(toCurrency ?? '')
  ) {
    return null
  }

  return {
    amount: parsedAmount,
    fromCurrency: fromCurrency.toUpperCase(),
    toCurrency: toCurrency.toUpperCase(),
  }
}

export const convertCurrencyUseCase = {
  async execute({ chatId, amount: rawAmount, fromCurrency: rawFromCurrency, toCurrency: rawToCurrency }) {
    const request = parseRequest({ amount: rawAmount, fromCurrency: rawFromCurrency, toCurrency: rawToCurrency })

    if (!request) {
      await telegramApiClient.sendMessage(chatId, `🤔 Не понял запрос.\n${FORMAT_HINT}`)
      return
    }

    const { amount, fromCurrency, toCurrency } = request

    try {
      const { date, rate } = await frankfurterApiClient.getRate(fromCurrency, toCurrency)
      const convertedAmount = amount * rate
      const reply = `💱 ${numberFormatter.format(amount)} ${fromCurrency} = ${numberFormatter.format(convertedAmount)} ${toCurrency}
Курс на ${date}: 1 ${fromCurrency} = ${rateFormatter.format(rate)} ${toCurrency}`

      await telegramApiClient.sendMessage(chatId, reply)
    } catch (error) {
      if (error.code === 'unknownCurrency') {
        const currency = error.currency ?? `${fromCurrency}/${toCurrency}`
        await telegramApiClient.sendMessage(chatId, `❌ Не знаю такую валюту (${currency}).\n${FORMAT_HINT}`)
        return
      }

      await telegramApiClient.sendMessage(chatId, '⚠️ Сервис курсов сейчас недоступен, попробуй позже.')
    }
  },
}
