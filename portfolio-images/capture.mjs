// Takes the screenshots that the portfolio images use, from the website started by serve.mjs:
//   node portfolio-images/capture.mjs [address] [name ...]
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import path from "node:path"
import { chromium, here, inParallel } from "./playwright.mjs"

const args = process.argv.slice(2)
const base = args[0]?.startsWith("http") ? args.shift() : "http://localhost:3100"

const require = createRequire(import.meta.url)
const { languages } = require("../app/api/data/languages.js")
const surahAyahs = require("../app/api/data/surah-ayahs.js").default
const { removeAyahNumber } = require("../app/api/utils/content/ayah-text.js")
const { getHadeethFile } = require("../app/api/utils/content/hadeeth-helpers.js")
const { buildDailyEmail } = require("../app/api/utils/email/daily-template.js")
const readData = (file) => JSON.parse(readFileSync(path.join(here, "../app/api/data", file), "utf8"))

// The verse and the hadith that the home page shows as an example
const VERSE = { surah: 13, from: 28, to: 28 }
const HADEETH_ID = 4191

// Builds the daily email with the website's own template. Nothing is sent.
const buildEmail = (code) => {
    const { quranenc, hadeethenc } = readData("content-sources.json")
    const language = languages.find(language => language.code === code)
    const source = quranenc.find(({ slug }) => slug === (language.translation ?? "moyassar"))
    const texts = readData(`quranenc/${source.key}/${VERSE.surah}.json`)
    const { name, ayahs } = surahAyahs[VERSE.surah]
    const hadeeth = readData(`hadeethenc/items/${getHadeethFile(HADEETH_ID)}.json`)[HADEETH_ID]

    return buildDailyEmail({
        language,
        baseUrl: base,
        verse: {
            ...VERSE,
            surahName: name,
            ayahs: ayahs
                .map(({ numberInSurah: number, text }, index) => ({
                    number,
                    arabic: text.trim(),
                    text: removeAyahNumber(texts[index].text, number),
                    footnotes: texts[index].footnotes,
                }))
                .filter(({ number }) => number >= VERSE.from && number <= VERSE.to),
            source,
            path: "/",
        },
        hadeeth: language.translation ? null : { ...hadeeth, source: hadeethenc, path: `/hadith/${HADEETH_ID}` },
    }).html
}

const scrollTo = (selector, offset = 0) => async (page) => {
    await page.locator(selector).first().evaluate((element, offset) => {
        window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - offset, behavior: "instant" })
    }, offset)
}

const selectAyah = (surah, ayah) => async (page) => {
    await page.locator("#quran ol button").nth(surah - 1).click()
    await page.locator(".ayah-text").nth(ayah - 1).click()
    await page.locator(".tafsir-panel-text").waitFor()
    // Otherwise the ayah under the mouse looks selected too
    await page.mouse.move(720, 10)
}

const scrollBy = (top) => (page) => page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), top)

// name, path, and what to do before the screenshot
const shots = [
    ["home", "/"],
    ["surahs", "/", async (page) => {
        await page.locator("#quran ol button").nth(113).waitFor()
        await scrollTo("#quran", 90)(page)
    }],
    ["reader", "/", selectAyah(18, 10)],
    ["tafsir", "/tafsir/moyassar/18", scrollBy(250)],
    ["tafsir-ayah", "/tafsir/moyassar/13/28", scrollBy(312)],
    ["translation", "/translations/english/67", scrollBy(250)],
    ["hadith-search", "/hadith?q=الصدق", scrollBy(270)],
    ["hadith-page", `/hadith/${HADEETH_ID}`, scrollBy(350)],
    ["library", "/library?type=books", scrollBy(290)],
    ["library-audios", "/library?type=audios", scrollBy(430)],
    ["archive", "/archive", scrollBy(325)],
    ["subscribe", "/subscribe", async (page) => {
        await page.locator('main input[type="email"]').fill("sara.ali@example.com")
        await page.locator("main select").selectOption("fr")
    }],
    ["admin-home", "/admin/home"],
    ["admin-users", "/admin/users"],
    ["admin-broadcast", "/admin/broadcast", async (page) => {
        await page.getByPlaceholder("موضوع الرسالة").fill("كتاب نقترحه لهذا الأسبوع")
        await page.locator("details summary").click()
        await page.locator("details li button").first().click({ timeout: 20000 })
        // The message links to the address it is written on, which is the live website for the admins
        const message = page.getByPlaceholder("محتوى الرسالة")
        await message.fill((await message.inputValue()).replace(base, "https://quran-mailer.vercel.app"))
        await message.blur()
    }],
    ["admin-targeted", "/admin/targeted", async (page) => {
        for (const index of [1, 2, 4]) {
            await page.locator('tbody input[type="checkbox"]').nth(index).click()
        }
        await page.locator("#subject").fill("شكرًا على ملاحظتك")
        await page.locator("#message").fill("وصلتنا ملاحظتك، وصححنا الخطأ في الصفحة. جزاك الله خيرًا.")
        await page.locator("#message").blur()
    }],
    ...languages.map(({ code }) => [`email-${code}`, null]),
]

const names = new Set(args.length > 0 ? args : shots.map(([name]) => name))
const browser = await chromium.launch()

await inParallel(shots.filter(([name]) => names.has(name)), 5, async ([name, url, prepare]) => {
    const isEmail = url === null
    const context = await browser.newContext({
        viewport: isEmail ? { width: 720, height: 900 } : { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        reducedMotion: "reduce",
    })
    await context.addInitScript(() => {
        sessionStorage.setItem("current-user", JSON.stringify({ username: "sample", password: "sample" }))
    })
    const page = await context.newPage()

    try {
        if (isEmail) {
            await page.goto(`${base}/robots.txt`)
            await page.setContent(buildEmail(name.slice("email-".length)), { waitUntil: "networkidle" })
        } else {
            await page.goto(base + url, { waitUntil: "networkidle", timeout: 90000 })
            // Hides the Next.js development badge and the text cursor
            await page.addStyleTag({ content: "nextjs-portal { display: none !important; } * { caret-color: transparent !important; }" })
            await prepare?.(page)
        }
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(700)
        await page.screenshot({ path: path.join(here, "shots", `${name}.png`), fullPage: isEmail })
        console.log(`Saved ${name}`)
    } catch (error) {
        console.error(`${name}: ${error.message}`)
        process.exitCode = 1
    } finally {
        await context.close()
    }
})

await browser.close()
