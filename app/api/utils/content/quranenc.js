import contentSources from "../../data/content-sources.json"
import surahs from "../../data/surahs"
import surahAyahs from "../../data/surah-ayahs"
import { removeAyahNumber, removeBasmala } from "./ayah-text"

const getQuranSources = (type) => contentSources.quranenc.filter(source => source.type === type)

const getQuranSource = (type, slug) => getQuranSources(type).find(source => source.slug === slug)

const getSurahs = () => surahs

const getSurahNumber = (value) => {
    const number = /^\d{1,3}$/.test(value) ? Number(value) : 0

    return number >= 1 && number <= surahs.length ? number : null
}

// Returns the ayahs of a surah, each with its tafsir or translation
const getSurahContent = async ({ source, surah }) => {
    // Do not destructure this import: webpack would then remove the texts from the production build
    const textsModule = await import(`../../data/quranenc/${source.key}/${surah}.json`)
    const texts = textsModule.default
    const { name, ayahs } = surahAyahs[surah]
    const basmala = surahAyahs[1].ayahs[0].text

    return {
        name,
        number: surah,
        ayahs: ayahs.map((ayah, index) => ({
            number: ayah.numberInSurah,
            arabic: index === 0 && surah !== 1 ? removeBasmala(ayah.text, basmala) : ayah.text.trim(),
            text: removeAyahNumber(texts[index].text, ayah.numberInSurah),
            footnotes: texts[index].footnotes,
        })),
    }
}

export { getQuranSources, getQuranSource, getSurahs, getSurahNumber, getSurahContent }
