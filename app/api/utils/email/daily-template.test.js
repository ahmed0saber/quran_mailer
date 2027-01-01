const fs = require("fs")
const path = require("path")
const contentSources = require("../../data/content-sources.json")
const dailyHadeeths = require("../../data/daily-hadeeths")
const dailyVerses = require("../../data/daily-verses")
const { languages, getLanguage } = require("../../data/languages")
const { getVerseKey, groupAyahs, pickLeastRecentlyUsed } = require("../content/daily-selection")
const { escapeHtml } = require("../content/escape-html")
const { getHadeethFile } = require("../content/hadeeth-helpers")
const { buildDailyEmail } = require("./daily-template")

const dataDirectory = path.join(__dirname, "../../data")
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDirectory, file), "utf8"))
const baseUrl = "https://example.com"

const buildEmail = ({ code, reference }) => {
    const language = getLanguage(code)
    const source = contentSources.quranenc.find(({ slug }) => slug === (language.translation || "moyassar"))
    const ayahs = readJson(`quranenc/${source.key}/${reference.surah}.json`)
        .filter(({ ayah }) => ayah >= reference.from && ayah <= reference.to)
        .map(({ ayah, text, footnotes }) => ({ number: ayah, arabic: "نص الآية", text, footnotes }))
    const hadeeth = readJson(`hadeethenc/items/${getHadeethFile(dailyHadeeths[0])}.json`)[dailyHadeeths[0]]
    const email = buildDailyEmail({
        language,
        verse: { ...reference, surahName: "سورة", ayahs, source, path: "/verse" },
        hadeeth: language.translation ? null : { ...hadeeth, source: contentSources.hadeethenc, path: "/hadith/1" },
        baseUrl,
    })

    return { ...email, source, ayahs, hadeeth }
}

describe("daily message - selection", () => {
    it("should not repeat an item until all items are used, then start from the oldest", () => {
        const items = ["a", "b", "c", "d"]
        const usedKeys = []
        for (let day = 0; day < 12; day++) {
            usedKeys.push(pickLeastRecentlyUsed({ items, getKey: item => item, usedKeys }))
        }

        expect([...usedKeys.slice(0, 4)].sort()).toEqual(items)
        expect(usedKeys.slice(4, 8)).toEqual(usedKeys.slice(0, 4))
        expect(usedKeys.slice(8)).toEqual(usedKeys.slice(0, 4))
    })

    it("should have valid verses that are not duplicated", () => {
        expect(new Set(dailyVerses.map(getVerseKey)).size).toBe(dailyVerses.length)
        dailyVerses.forEach(({ surah, from, to }) => {
            const numbers = readJson(`quranenc/arabic_moyassar/${surah}.json`).map(({ ayah }) => ayah)
            expect(from).toBeLessThanOrEqual(to)
            expect(numbers).toEqual(expect.arrayContaining([from, to]))
        })
    })

    it("should have hadiths that exist, are short, and are graded authentic", () => {
        expect(new Set(dailyHadeeths).size).toBe(dailyHadeeths.length)
        dailyHadeeths.forEach(id => {
            const hadeeth = readJson(`hadeethenc/items/${getHadeethFile(id)}.json`)[id]
            expect(hadeeth.hadeeth.length).toBeLessThanOrEqual(300)
            expect(["صحيح", "حسن"]).toContain(hadeeth.grade)
        })
    })

    it("should show a text shared by several ayahs once", () => {
        const ayahs = [{ number: 1, text: "a", footnotes: "" }, { number: 2, text: "a", footnotes: "" }, { number: 3, text: "b", footnotes: "" }]
        expect(groupAyahs(ayahs).map(({ from, to, text }) => [from, to, text])).toEqual([[1, 2, "a"], [3, 3, "b"]])
    })
})

describe("daily message - email", () => {
    const cases = languages.flatMap(({ code }) => dailyVerses.map(reference => [code, getVerseKey(reference), reference]))

    it.each(cases)("%s %s should have the full text and its credit", (code, _, reference) => {
        const { html, source, ayahs, hadeeth } = buildEmail({ code, reference })

        ayahs.forEach(({ text, footnotes }) => {
            expect(html).toContain(escapeHtml(text))
            expect(html).toContain(escapeHtml(footnotes || ""))
        })
        expect(html).toContain(`>${escapeHtml(getLanguage(code).email.fontHint)}</a>`)
        expect(html).toContain(escapeHtml(source.title))
        expect(html).toContain(source.version)
        expect(html).toContain(source.publisher || "QuranEnc.com")
        expect(html).toMatch(/<a href="https:\/\/example\.com\/partners"[^>]*>IslamHouse\.com<\/a>/)
        expect(html).not.toMatch(/\b(undefined|null)\b|\[object/)

        if (code === "ar") {
            expect(html).toContain(escapeHtml(hadeeth.hadeeth))
            expect(html).toContain("المصدر: HadeethEnc.com")
        } else {
            expect(html).toContain("Source: QuranEnc.com")
        }
    })

    it("should have the same wording keys in every language", () => {
        languages.forEach(({ email }) => expect(Object.keys(email)).toEqual(Object.keys(languages[0].email)))
    })

    it("should keep sending Arabic to subscribers without a language", () => {
        expect(getLanguage(undefined).code).toBe("ar")
    })

    it("should escape html", () => {
        expect(escapeHtml('<a href="x">&\n')).toBe("&lt;a href=&quot;x&quot;&gt;&amp;<br/>")
    })
})
