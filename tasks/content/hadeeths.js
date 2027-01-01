const fs = require("fs")
const os = require("os")
const path = require("path")
const zlib = require("zlib")
const { createHash } = require("crypto")
const { fetchBuffer } = require("./fetch")
const { HADEETHENC_DOWNLOAD } = require("./config")

// Reads the first file of a zip archive, using the sizes in its central directory
const unzipFirstFile = (zip) => {
    const end = zip.lastIndexOf(Buffer.from("504b0506", "hex"))
    if (end === -1) {
        throw new Error("The hadith download is not a zip file")
    }
    const entry = zip.readUInt32LE(end + 16)
    const method = zip.readUInt16LE(entry + 10)
    const compressedSize = zip.readUInt32LE(entry + 20)
    const header = zip.readUInt32LE(entry + 42)
    const start = header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28)
    const data = zip.subarray(start, start + compressedSize)

    return method === 0 ? data : zlib.inflateRawSync(data)
}

const parseList = (value) => (value ? JSON.parse(value) : [])

// Returns the official Arabic hadiths and categories, with the texts unchanged
const downloadHadeeths = async () => {
    // node:sqlite needs Node.js 22.13 or newer. Only the import tasks use it, not the website.
    const { DatabaseSync } = require("node:sqlite")
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "hadeethenc-"))

    try {
        const file = path.join(directory, "ar.sqlite")
        fs.writeFileSync(file, unzipFirstFile(await fetchBuffer(HADEETHENC_DOWNLOAD)))
        const database = new DatabaseSync(file, { readOnly: true })

        const categories = database
            .prepare("SELECT id, title, parent_id FROM categories ORDER BY id")
            .all()
            .map(({ id, title, parent_id }) => ({ id, title, parentId: parent_id || null }))

        const categoriesByHadeeth = {}
        database
            .prepare("SELECT category_id, hadeeth_id FROM category_hadeeth ORDER BY hadeeth_id, category_id")
            .all()
            .forEach(({ category_id, hadeeth_id }) => {
                (categoriesByHadeeth[hadeeth_id] ||= []).push(category_id)
            })

        const hadeeths = database
            .prepare("SELECT id, title, hadeeth, grade, attribution, explanation, hints, words_meanings FROM hadeeths ORDER BY id")
            .all()
            .map(row => ({
                id: row.id,
                title: row.title,
                hadeeth: row.hadeeth,
                grade: row.grade,
                attribution: row.attribution,
                explanation: row.explanation,
                hints: parseList(row.hints),
                wordsMeanings: parseList(row.words_meanings),
                categories: categoriesByHadeeth[row.id] || [],
            }))

        database.close()
        const hash = createHash("sha256").update(JSON.stringify({ categories, hadeeths })).digest("hex")

        return { categories, hadeeths, hash }
    } finally {
        fs.rmSync(directory, { recursive: true, force: true })
    }
}

module.exports = { downloadHadeeths, unzipFirstFile }
