const fs = require("fs")
const path = require("path")

const DATA_DIR = path.join(__dirname, "../../app/api/data")
const SOURCES_FILE = path.join(DATA_DIR, "content-sources.json")

const readSources = () => {
    return fs.existsSync(SOURCES_FILE) ? JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8")) : { quranenc: [], hadeethenc: null }
}

const writeSources = (sources) => {
    fs.writeFileSync(SOURCES_FILE, JSON.stringify(sources, null, 4) + "\n")
}

module.exports = { DATA_DIR, readSources, writeSources }
