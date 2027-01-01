const { QURANENC_API } = require("./content/config")
const { fetchJson } = require("./content/fetch")
const { downloadHadeeths } = require("./content/hadeeths")
const { readSources } = require("./content/sources-file")

// Prints one line per outdated source, and nothing when everything is up to date
const checkContentUpdates = async () => {
    const { quranenc, hadeethenc } = readSources()

    const quranUpdates = await Promise.all(quranenc.map(async ({ key, version }) => {
        const latest = await fetchJson(`${QURANENC_API}/translations/updates?key=${key}`)
        if (!latest.version) {
            throw new Error(`No version found for ${key}`)
        }

        return latest.version === version ? null : `- ${key}: ${version} -> ${latest.version} (npm run import:quranenc -- ${key})`
    }))

    // HadeethEnc has no version for the whole collection, so the texts are compared
    const { hash, hadeeths } = await downloadHadeeths()
    const hadeethUpdate = hash === hadeethenc.hash
        ? null
        : `- hadeethenc_ar: texts changed, ${hadeethenc.count} -> ${hadeeths.length} hadiths (npm run import:hadeethenc)`

    const updates = [...quranUpdates, hadeethUpdate].filter(Boolean)
    if (updates.length > 0) {
        console.log(updates.join("\n"))
    }
}

checkContentUpdates().catch(error => {
    console.error(error)
    process.exit(1)
})
