import dailyHadeeths from "../../data/daily-hadeeths"
import dailyVerses from "../../data/daily-verses"
import { getUsedMessages, saveDailyMessage } from "../database/daily-messages"
import { getDateKey, getVerseKey, pickLeastRecentlyUsed } from "./daily-selection"
import { getHadeeth, hadeethSource } from "./hadeethenc"
import { getQuranSource, getSurahContent } from "./quranenc"

const DAILY_TAFSIR = "moyassar"

// Returns today's message. It is chosen once a day, so sending again repeats the same verse and hadith.
const getTodayMessage = async () => {
    const usedMessages = await getUsedMessages()

    return saveDailyMessage({
        date: getDateKey(new Date()),
        verse: pickLeastRecentlyUsed({
            items: dailyVerses,
            getKey: getVerseKey,
            usedKeys: usedMessages.map(({ verse }) => getVerseKey(verse)),
        }),
        hadeethId: pickLeastRecentlyUsed({
            items: dailyHadeeths,
            getKey: id => id,
            usedKeys: usedMessages.map(({ hadeethId }) => hadeethId),
        }),
    })
}

// "translation" is the slug of a translation, or null to get the Arabic tafsir and hadith
const getMessageContent = async ({ message, translation = null }) => {
    const { verse: { surah, from, to }, hadeethId } = message
    const source = translation ? getQuranSource("translation", translation) : getQuranSource("tafsir", DAILY_TAFSIR)
    const { name, ayahs } = await getSurahContent({ source, surah })
    const hadeeth = translation ? null : await getHadeeth(String(hadeethId))

    return {
        verse: {
            surah,
            surahName: name,
            from,
            to,
            ayahs: ayahs.filter(({ number }) => number >= from && number <= to),
            source,
            path: translation ? `/translations/${source.slug}/${surah}#ayah-${from}` : `/tafsir/${source.slug}/${surah}/${from}`,
        },
        hadeeth: hadeeth && { ...hadeeth, source: getHadeethSource(hadeeth.id), path: `/hadith/${hadeeth.id}` },
    }
}

const getHadeethSource = (id) => ({ ...hadeethSource, url: `https://hadeethenc.com/ar/browse/hadith/${id}` })

export { getTodayMessage, getMessageContent }
