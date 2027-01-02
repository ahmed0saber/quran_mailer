const fs = require("fs")
const path = require("path")
const { QURANENC_CONTENT, QURANENC_API } = require("./content/config")
const { applyCorrections } = require("./content/corrections")
const { fetchJson } = require("./content/fetch")
const { DATA_DIR, readSources, writeSources } = require("./content/sources-file")

const SURAHS_COUNT = 114
const AYAHS_COUNT = 6236
const SURAHS_PER_BATCH = 6

const downloadSurahs = async (key) => {
    const surahs = []

    // A few surahs at a time: faster than one by one, and still gentle on their server
    for (let start = 1; start <= SURAHS_COUNT; start += SURAHS_PER_BATCH) {
        const numbers = Array.from({ length: SURAHS_PER_BATCH }, (_, index) => start + index).filter(number => number <= SURAHS_COUNT)
        const batch = await Promise.all(numbers.map(number => fetchJson(`${QURANENC_API}/translation/sura/${key}/${number}`)))

        // The text must stay as published. Only the typos listed in corrections.js are fixed, when it is saved.
        surahs.push(...batch.map(({ result }) => result.map(({ aya, translation, footnotes }) => ({
            ayah: Number(aya),
            text: translation,
            ...(footnotes ? { footnotes } : {}),
        }))))
    }

    const ayahs = surahs.flat()
    if (ayahs.length !== AYAHS_COUNT || ayahs.some(({ text }) => !text || !text.trim())) {
        throw new Error(`${key} is incomplete: found ${ayahs.length} ayahs`)
    }

    return surahs
}

const importQuranEnc = async () => {
    // Pass keys to import only some of them: npm run import:quranenc -- english_rwwad
    const onlyKeys = process.argv.slice(2)
    const enabledContent = QURANENC_CONTENT.filter(({ enabled }) => enabled)
    const previousSources = readSources()
    const sources = []

    for (const { enabled, ...content } of enabledContent) {
        const { key } = content
        const previous = previousSources.quranenc.find(source => source.key === key)

        if (onlyKeys.length > 0 && !onlyKeys.includes(key)) {
            if (previous) {
                sources.push({ ...previous, ...content })
            }
            continue
        }

        console.log(`Importing ${key}`)
        const { version } = await fetchJson(`${QURANENC_API}/translations/updates?key=${key}`)
        const surahs = await downloadSurahs(key)

        const directory = path.join(DATA_DIR, "quranenc", key)
        fs.mkdirSync(directory, { recursive: true })
        surahs.forEach((published, index) => {
            const surah = index + 1
            const { ayahs, unused } = applyCorrections(key, surah, published)
            fs.writeFileSync(path.join(directory, `${surah}.json`), JSON.stringify(ayahs))
            unused.forEach(({ ayah }) => {
                console.warn(`The typo in ${key} ${surah}:${ayah} was not found. Check the text, then remove it from tasks/content/corrections.js`)
            })
        })

        sources.push({
            ...content,
            version,
            url: `https://quranenc.com/ar/browse/${key}`,
            importedAt: new Date().toISOString().slice(0, 10),
        })
    }

    writeSources({ ...previousSources, quranenc: sources })
    console.log("Success")
}

importQuranEnc().catch(error => {
    console.error(error)
    process.exit(1)
})
