const { getRandomItemFromArray } = require("../helpers")

const getVerseKey = ({ surah, from, to }) => `${surah}:${from}-${to}`

const getDateKey = (date) => date.toISOString().slice(0, 10)

// Picks an item that was never used, or else the one used longest ago.
// "usedKeys" are ordered from the oldest to the newest.
const pickLeastRecentlyUsed = ({ items, getKey, usedKeys }) => {
    const lastUse = new Map(usedKeys.map((key, index) => [key, index]))
    const ranks = items.map(item => lastUse.get(getKey(item)) ?? -1)
    const lowestRank = Math.min(...ranks)

    return getRandomItemFromArray(items.filter((_, index) => ranks[index] === lowestRank))
}

// A tafsir often explains a few ayahs together and repeats the same text for each, so it is shown once
const groupAyahs = (ayahs) => ayahs.reduce((groups, { number, text, footnotes }) => {
    const last = groups[groups.length - 1]
    if (last && last.text === text && last.footnotes === footnotes) {
        last.to = number
    } else {
        groups.push({ from: number, to: number, text, footnotes })
    }

    return groups
}, [])

const formatAyahs = ({ from, to }) => (from === to ? String(from) : `${from}-${to}`)

module.exports = { getVerseKey, getDateKey, pickLeastRecentlyUsed, groupAyahs, formatAyahs }
