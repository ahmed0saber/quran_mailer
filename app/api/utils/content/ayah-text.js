const SHADDA = /\u0651/g

// Our Quran text has the basmala at the start of the first ayah of each surah.
// It is an ayah only in Al-Fatihah, so it is removed when ayahs are shown one by one.
// Surahs 95 and 97 write its first word with a shadda, so shaddas are ignored here.
const removeBasmala = (text, basmala) => {
    const words = text.trim().split(" ")
    const basmalaWords = basmala.trim().split(" ")
    const startsWithBasmala = basmalaWords.every((word, index) => (
        words[index]?.replace(SHADDA, "") === word.replace(SHADDA, "")
    ))

    return startsWithBasmala ? words.slice(basmalaWords.length).join(" ") : text.trim()
}

// Al-Yaseer writes the number of the ayah at the start of each text, such as "5- ".
// The stored text stays as published. The number is only left out when shown, because we show it beside the text.
const removeAyahNumber = (text, number) => text.replace(new RegExp(`^\\s*${number}\\s*-\\s*`), "")

module.exports = { removeBasmala, removeAyahNumber }
