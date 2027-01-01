// Returns null until audioEnabled is set for the translation in tasks/content/config.js
const getAyahAudioUrl = ({ source, surah, ayah }) => {
    if (!source.audioEnabled || !source.audioPath) {
        return null
    }

    return `${source.audioPath}${String(surah).padStart(3, "0")}${String(ayah).padStart(3, "0")}.mp3`
}

module.exports = { getAyahAudioUrl }
