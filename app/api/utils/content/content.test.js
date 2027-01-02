const fs = require("fs")
const path = require("path")
const contentSources = require("../../data/content-sources.json")
const hadeethIndex = require("../../data/hadeethenc/index.json")
const { QURANENC_CONTENT } = require("../../../../tasks/content/config")
const { getAyahAudioUrl } = require("./audio")
const { removeAyahNumber, removeBasmala } = require("./ayah-text")
const { getCredit } = require("./credits")
const { HADEETH_FILES_COUNT, getCategoryWithDescendants, getHadeethFile } = require("./hadeeth-helpers")
const { normalizeForSearch } = require("./normalize")
const { paginate } = require("./pagination")

const dataDirectory = path.join(__dirname, "../../data")
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDirectory, file), "utf8"))
const getSource = (key) => contentSources.quranenc.find(source => source.key === key)
const { QURANENC_CORRECTIONS, applyCorrections } = require("../../../../tasks/content/corrections")

describe("partner content - quranenc", () => {
    it.each(contentSources.quranenc.map(({ key }) => key))("%s should be complete and match the ayahs of every surah", (key) => {
        const file = fs.readFileSync(path.join(dataDirectory, "surah-ayahs.js"), "utf8")
        const surahAyahs = JSON.parse(file.slice(file.indexOf("{"), file.lastIndexOf("}") + 1))
        let count = 0

        for (let surah = 1; surah <= 114; surah++) {
            const ayahs = readJson(`quranenc/${key}/${surah}.json`)
            expect(ayahs.map(({ ayah }) => ayah)).toEqual(surahAyahs[surah].ayahs.map(({ numberInSurah }) => numberInSurah))
            expect(ayahs.every(({ text }) => text.trim().length > 0)).toBe(true)
            count += ayahs.length
        }

        expect(count).toBe(6236)
    })

    it("should publish only the content that is enabled", () => {
        const enabledKeys = QURANENC_CONTENT.filter(({ enabled }) => enabled).map(({ key }) => key)
        expect(contentSources.quranenc.map(({ key }) => key)).toEqual(enabledKeys)
        expect(fs.readdirSync(path.join(dataDirectory, "quranenc")).sort()).toEqual([...enabledKeys].sort())
    })
})

describe("partner content - corrections", () => {
    test.each(QURANENC_CORRECTIONS)("$key $surah:$ayah is corrected in the stored text", ({ key, surah, ayah, field, from, to }) => {
        const stored = require(`../../data/quranenc/${key}/${surah}.json`).find(item => item.ayah === ayah)

        expect(stored[field]).toContain(to)
        expect(stored[field]).not.toContain(from)
    })

    test("should only change the listed typo, and report the ones not found", () => {
        const corrections = [
            { key: "a", surah: 1, ayah: 2, field: "text", from: "typo", to: "fixed" },
            { key: "a", surah: 1, ayah: 1, field: "footnotes", from: "typo", to: "fixed" },
            { key: "b", surah: 1, ayah: 1, field: "text", from: "typo", to: "fixed" },
        ]
        const published = [{ ayah: 1, text: "a typo" }, { ayah: 2, text: "a typo here" }]

        expect(applyCorrections("a", 1, published, corrections)).toEqual({
            ayahs: [{ ayah: 1, text: "a typo" }, { ayah: 2, text: "a fixed here" }],
            unused: [corrections[1]],
        })
        expect(published[1].text).toBe("a typo here")
    })
})

describe("partner content - hadeethenc", () => {
    it("should have every hadith of the index, with its required fields", () => {
        const files = Array.from({ length: HADEETH_FILES_COUNT }, (_, index) => readJson(`hadeethenc/items/${index}.json`))
        const hadeeths = hadeethIndex.hadeeths.map(({ id }) => files[getHadeethFile(id)][id])

        expect(hadeeths).toHaveLength(contentSources.hadeethenc.count)
        expect(hadeeths.every(hadeeth => hadeeth?.hadeeth && hadeeth.grade && hadeeth.attribution && hadeeth.explanation)).toBe(true)
    })

    it("should include the categories under a category", () => {
        const categories = [{ id: 1, parentId: null }, { id: 2, parentId: 1 }, { id: 3, parentId: 2 }, { id: 4, parentId: null }]
        expect([...getCategoryWithDescendants(categories, 1)]).toEqual([1, 2, 3])
    })
})

describe("partner content - credits", () => {
    it("should give every source a credit that names our partner", () => {
        [...contentSources.quranenc, contentSources.hadeethenc].forEach(source => {
            const credit = getCredit(source)
            expect(credit.sourceName).toBeTruthy()
            expect(credit.url).toMatch(/^https:/)
            expect(credit.partnerName).toBe("IslamHouse.com")
        })
    })

    it("should credit a publisher's tafsir to the publisher, with its version", () => {
        const { sourceName, version } = getCredit(getSource("arabic_moyassar"))
        expect(sourceName).toBe("مجمع الملك فهد لطباعة المصحف الشريف")
        expect(version).toBe("1.0.1")
    })

    it("should credit translations with the words our partner asked for", () => {
        const { sourceLabel, sourceName, version } = getCredit(getSource("english_rwwad"))
        expect(`${sourceLabel}: ${sourceName}`).toBe("Source: QuranEnc.com")
        expect(version).toBeTruthy()
    })

    it("should refuse content without a known source", () => {
        expect(() => getCredit({ title: "test", creditTo: "unknown" })).toThrow()
    })
})

describe("partner content - helpers", () => {
    it("should ignore diacritics and letter forms in search", () => {
        expect(normalizeForSearch("«إِنَّمَا الأَعْمَالُ»، بِالنِّيَّةِ")).toBe("انما الاعمال بالنيه")
    })

    it("should remove the basmala only from the start of an ayah", () => {
        const basmala = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ\n"
        expect(removeBasmala("بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ الۤمۤ\n", basmala)).toBe("الۤمۤ")
        expect(removeBasmala("بِّسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ وَٱلتِّینِ\n", basmala)).toBe("وَٱلتِّینِ")
        expect(removeBasmala("بَرَاۤءَةࣱ مِّنَ ٱللَّهِ\n", basmala)).toBe("بَرَاۤءَةࣱ مِّنَ ٱللَّهِ")
    })

    it("should remove only the number that a text gives to its own ayah", () => {
        expect(removeAyahNumber("5- فجعلهم الله", 5)).toBe("فجعلهم الله")
        expect(removeAyahNumber("27-\tثم أتبعنا", 27)).toBe("ثم أتبعنا")
        expect(removeAyahNumber("5- فجعلهم الله", 4)).toBe("5- فجعلهم الله")
        expect(removeAyahNumber("15- text", 5)).toBe("15- text")
    })

    it.each(contentSources.quranenc.map(({ key }) => key))("%s should only lose ayah numbers when shown", (key) => {
        for (let surah = 1; surah <= 114; surah++) {
            readJson(`quranenc/${key}/${surah}.json`).forEach(({ ayah, text }) => {
                const shown = removeAyahNumber(text, ayah)
                const removed = text.slice(0, text.length - shown.length)
                expect(removed + shown).toBe(text)
                expect(shown.length).toBeGreaterThan(0)
                // Exactly the number, a hyphen and spaces. Nothing is removed from the other sources.
                expect(removed.replace(/\s/g, "")).toBe(key === "arabic_yaseer" ? `${ayah}-` : "")
            })
        }
    })

    it("should keep the page inside the available pages", () => {
        const items = [1, 2, 3, 4, 5]
        expect(paginate({ items, page: "2", perPage: 2 })).toEqual({ items: [3, 4], currentPage: 2, pagesCount: 3 })
        expect(paginate({ items, page: "99", perPage: 2 }).currentPage).toBe(3)
        expect(paginate({ items, page: "abc", perPage: 2 }).currentPage).toBe(1)
    })

    it("should give an audio link only when audio is enabled", () => {
        const source = { audioPath: "https://example.com/", audioEnabled: false }
        expect(getAyahAudioUrl({ source, surah: 2, ayah: 255 })).toBeNull()
        expect(getAyahAudioUrl({ source: { ...source, audioEnabled: true }, surah: 2, ayah: 255 })).toBe("https://example.com/002255.mp3")
    })
})
