// Renders tasks/og-image/index.html to app/opengraph-image.jpg, which Next.js adds to the pages.
// It needs Chrome or Edge, and an internet connection for the fonts.
const { execFileSync } = require("child_process")
const fs = require("fs")
const os = require("os")
const path = require("path")
const { pathToFileURL } = require("url")

const WIDTH = 1200
const HEIGHT = 630
const source = path.join(__dirname, "og-image", "index.html")
const output = path.join(__dirname, "..", "app", "opengraph-image.jpg")

const browsers = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
]
const browser = browsers.find(file => file && fs.existsSync(file))
if (!browser) {
    throw new Error("Chrome was not found. Set CHROME_PATH to its location.")
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "og-image-"))
const screenshot = path.join(profile, "screenshot.jpeg")
try {
    execFileSync(browser, [
        "--headless",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--no-first-run",
        `--user-data-dir=${profile}`,
        `--window-size=${WIDTH},${HEIGHT}`,
        "--virtual-time-budget=10000",
        `--screenshot=${screenshot}`,
        pathToFileURL(source).href,
    ], { stdio: "ignore", timeout: 60000 })

    // A JPEG stores its height, then its width, 5 bytes after the start of its "FFC0" segment
    const image = fs.readFileSync(screenshot)
    const segment = image.indexOf(Buffer.from([0xff, 0xc0]))
    const [height, width] = [image.readUInt16BE(segment + 5), image.readUInt16BE(segment + 7)]
    if (width !== WIDTH || height !== HEIGHT) {
        throw new Error(`Unexpected image size: ${width}x${height}`)
    }

    fs.writeFileSync(output, image)
    console.log(`Saved ${path.relative(process.cwd(), output)} (${Math.round(image.length / 1024)} KB)`)
} finally {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
