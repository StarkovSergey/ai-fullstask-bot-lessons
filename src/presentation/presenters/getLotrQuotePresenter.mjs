export const getLotrQuotePresenter = {
  quote(quote) {
    return `🧙 «${quote}»`
  },

  quoteUnavailable() {
    return '⚠️ Сервис с цитатами сейчас недоступен, попробуй позже.'
  },
}
