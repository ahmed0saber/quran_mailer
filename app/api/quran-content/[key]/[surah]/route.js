import contentSources from "../../../data/content-sources.json"
import { getSurahContent, getSurahNumber } from "../../../utils/content/quranenc"

// The tafsir or translation of a surah, for the Quran reader
export async function GET(request, { params }) {
    const { key: requestedKey, surah: requestedSurah } = await params
    const source = contentSources.quranenc.find(({ key }) => key === requestedKey)
    const surah = getSurahNumber(requestedSurah)
    if (!source || !surah) {
        return Response.json({ error: "Not found" }, { status: 404 })
    }

    const { ayahs } = await getSurahContent({ source, surah })

    return Response.json(
        ayahs.map(({ number, text, footnotes }) => ({ number, text, footnotes })),
        { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
    )
}
