export const startPresenter = {
  greeting({ firstName }) {
    const name = firstName?.trim()
    const hello = name ? `👋 Привет, ${name}!` : '👋 Привет!'

    return `
    ${hello} Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и цитаты из «Властелина колец».
✨
Попробуй, например:
/convert 100 USD EUR
/weather Минск
/joke programming
/dog
/lotr`
  },
}
