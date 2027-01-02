// Clear typos in the texts of QuranEnc, which we reported to them. They allowed us to fix these on our side
// until they fix them. Nothing else in the partner texts may be changed.
// Remove a correction when the import says that it is no longer needed.
const QURANENC_CORRECTIONS = [
    { key: "arabic_yaseer", surah: 2, ayah: 255, field: "text", from: "أدبار الصوات الخمس", to: "أدبار الصلوات الخمس" },
    { key: "arabic_yaseer", surah: 39, ayah: 4, field: "text", from: "في شيء من ذلك، ، ", to: "في شيء من ذلك، " },
    { key: "arabic_yaseer", surah: 61, ayah: 5, field: "text", from: "ويُسمع له ويُطاع، ، فلما تركوا", to: "ويُسمع له ويُطاع، فلما تركوا" },
    { key: "arabic_yaseer", surah: 81, ayah: 2, field: "text", from: "وذهب ضؤوها", to: "وذهب ضوؤها" },
    { key: "arabic_yaseer", surah: 84, ayah: 2, field: "text", from: "وانقادت لحكمة انقياد العبد لسيده", to: "وانقادت لحكمه انقياد العبد لسيده" },
    { key: "arabic_yaseer", surah: 108, ayah: 2, field: "text", from: "بأن تصلي الصوات لله وحده", to: "بأن تصلي الصلوات لله وحده" },
    // Arabic text of a hadith, inside an Urdu footnote
    { key: "urdu_junagarhi", surah: 14, ayah: 8, field: "footnotes", from: "، ، قَامُوا", to: "، قَامُوا" },
]

// Returns the corrected ayahs of a surah, and the corrections whose typo is not in the text anymore
const applyCorrections = (key, surah, ayahs, corrections = QURANENC_CORRECTIONS) => {
    const unused = []
    const corrected = ayahs.map(ayah => ({ ...ayah }))

    corrections
        .filter(correction => correction.key === key && correction.surah === surah)
        .forEach(correction => {
            const { ayah: number, field, from, to } = correction
            const ayah = corrected.find(({ ayah }) => ayah === number)

            if (ayah?.[field]?.includes(from)) {
                ayah[field] = ayah[field].replace(from, () => to)
            } else {
                unused.push(correction)
            }
        })

    return { ayahs: corrected, unused }
}

module.exports = { QURANENC_CORRECTIONS, applyCorrections }
