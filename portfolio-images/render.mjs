// Renders each NN-name.html to NN-name.png at twice its CSS size, and to webp/NN-name.webp at the
// size the portfolio website uses:  node portfolio-images/render.mjs [name ...]
// It needs an internet connection for the fonts.
import { mkdirSync, readdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import sharp from "sharp"
import { chromium, here, inParallel } from "./playwright.mjs"

const names = process.argv.slice(2)
const pages = names.length > 0
    ? names
    : readdirSync(here).filter(file => /^\d\d-.*\.html$/.test(file)).map(file => file.replace(".html", ""))

mkdirSync(path.join(here, "webp"), { recursive: true })
const browser = await chromium.launch()

await inParallel(pages, 4, async (name) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 2 })
    const warn = (message) => {
        console.warn(`${name}: ${message}`)
        process.exitCode = 1
    }
    page.on("pageerror", error => warn(error.message))
    page.on("requestfailed", request => warn(`could not load ${request.url()}`))
    await page.goto(pathToFileURL(path.join(here, `${name}.html`)).href)

    const problems = await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map(image => image.decode()))
        const found = ["600 40px 'Reem Kufi'", "400 16px 'IBM Plex Sans'"]
            .filter(font => !document.fonts.check(font) || ![...document.fonts].some(({ family, status }) => font.includes(family.replaceAll('"', "")) && status === "loaded"))
            .map(font => `the font did not load: ${font}`)
        const url = document.querySelector(".url").getBoundingClientRect()
        const content = document.querySelector(".url").previousElementSibling.getBoundingClientRect()
        if (url.bottom > 720 || content.bottom > url.top - 12) found.push("the left panel is too full")
        for (const element of document.querySelectorAll(".callout, .card, .browser, .crop")) {
            const { left, top, right, bottom } = element.getBoundingClientRect()
            if (left < 418 || top < 8 || right > 1192 || bottom > 742) found.push(`outside the image: ${element.className}`)
        }
        for (const element of document.querySelectorAll(".card, .callout, .points li")) {
            if (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 4) {
                found.push(`does not fit: ${element.textContent.trim().slice(0, 40)}`)
            }
        }
        return found
    })
    problems.forEach(warn)

    const image = await page.screenshot({ path: path.join(here, `${name}.png`) })
    await sharp(image).resize(1600, 1000).webp({ quality: 82 }).toFile(path.join(here, "webp", `${name}.webp`))
    console.log(`Saved ${name}`)
    await page.close()
})

await browser.close()
