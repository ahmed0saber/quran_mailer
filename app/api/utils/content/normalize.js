// Makes Arabic texts comparable: no diacritics or punctuation, and one form for similar letters
const normalizeForSearch = (text = "") => {
    return text
        .replace(/[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
        .replace(/[أإآٱ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()
        .toLowerCase()
}

module.exports = { normalizeForSearch }
