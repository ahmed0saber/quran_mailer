const fs = require("fs")
const path = require("path")
const { downloadHadeeths } = require("./content/hadeeths")
const { DATA_DIR, readSources, writeSources } = require("./content/sources-file")
const { HADEETH_FILES_COUNT, getHadeethFile } = require("../app/api/utils/content/hadeeth-helpers")
const { normalizeForSearch } = require("../app/api/utils/content/normalize")

const importHadeethEnc = async () => {
    console.log("Importing the Arabic hadiths")
    const { categories, hadeeths, hash } = await downloadHadeeths()

    const incomplete = hadeeths.filter(({ title, hadeeth, grade, attribution, explanation }) => (
        !title || !hadeeth || !grade || !attribution || !explanation
    ))
    if (hadeeths.length === 0 || incomplete.length > 0) {
        throw new Error(`The hadiths are incomplete: ${hadeeths.length} found, ${incomplete.length} with missing fields`)
    }

    const directory = path.join(DATA_DIR, "hadeethenc")
    fs.mkdirSync(path.join(directory, "items"), { recursive: true })

    const files = Array.from({ length: HADEETH_FILES_COUNT }, () => ({}))
    hadeeths.forEach(hadeeth => {
        files[getHadeethFile(hadeeth.id)][hadeeth.id] = hadeeth
    })
    files.forEach((content, index) => {
        fs.writeFileSync(path.join(directory, "items", `${index}.json`), JSON.stringify(content))
    })

    fs.writeFileSync(path.join(directory, "index.json"), JSON.stringify({
        categories,
        hadeeths: hadeeths.map(({ id, title, categories, hadeeth }) => ({
            id,
            title,
            categories,
            search: normalizeForSearch(`${title} ${hadeeth}`),
        })),
    }))

    writeSources({
        ...readSources(),
        hadeethenc: {
            key: "hadeethenc_ar",
            type: "hadith",
            title: "موسوعة الأحاديث النبوية",
            creditTo: "hadeethenc",
            language: "ar",
            direction: "rtl",
            url: "https://hadeethenc.com/ar/home",
            count: hadeeths.length,
            hash,
            importedAt: new Date().toISOString().slice(0, 10),
        },
    })
    console.log(`Success: ${hadeeths.length} hadiths`)
}

importHadeethEnc().catch(error => {
    console.error(error)
    process.exit(1)
})
