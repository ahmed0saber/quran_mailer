import contentSources from "../../../data/content-sources.json"
import { getSurahContent, getSurahNumber } from "../../../utils/content/quranenc"

// The tafsir or translation of a surah, for the Quran reader
export async function GET(request, { params }) {
    const source = contentSources.quranenc.find(({ key }) => key === params.key)
    const surah = getSurahNumber(params.surah)
    if (!source || !surah) {
        return Response.json({ error: "Not found" }, { status: 404 })
    }

    const { ayahs } = await getSurahContent({ source, surah })

    return Response.json(
        ayahs.map(({ number, text, footnotes }) => ({ number, text, footnotes })),
        { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
    )
}
