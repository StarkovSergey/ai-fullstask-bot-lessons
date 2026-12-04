const FORMAT_HINT = `Формат: /cat или /cat <текст>
Например: /cat Привет`

export const getCatPresenter = {
  textTooLong({ maxLength }) {
    return `❌ Текст слишком длинный: не больше ${maxLength} символов.\n${FORMAT_HINT}`
  },

  textRejected() {
    return '❌ Сервис не принял этот текст, попробуй покороче и без необычных символов.'
  },

  catUnavailable() {
    return '⚠️ Сервис с котиками сейчас недоступен, попробуй позже.'
  },

  photoSendFailed() {
    return '⚠️ Не получилось отправить котика, попробуй ещё раз.'
  },
}
