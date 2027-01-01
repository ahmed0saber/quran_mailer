// Playwright is not a dependency of this project. It comes from the folder in PLAYWRIGHT_DIR,
// or from the Intern2Grow client's motion-graphic folder when that is next to this project.
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const here = path.dirname(fileURLToPath(import.meta.url))

const folder = process.env.PLAYWRIGHT_DIR
    ?? path.join(here, "../../01 - intern2grow/01 - intern2grow client/motion-graphic")

export const { chromium } = createRequire(path.join(folder, "package.json"))("playwright")

// Runs work on every item, a few at a time
export const inParallel = async (items, limit, work) => {
    const queue = [...items]
    await Promise.all(Array.from({ length: limit }, async () => {
        while (queue.length > 0) {
            await work(queue.shift())
        }
    }))
}
