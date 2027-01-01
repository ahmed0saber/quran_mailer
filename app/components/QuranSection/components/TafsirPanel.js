import Link from "next/link"
import { useEffect, useState } from "react"
import contentSources from "@/app/api/data/content-sources.json"
import { getAyahAudioUrl } from "@/app/api/utils/content/audio"
import Recitation from "@/app/components/content/Recitation"
import SourceCredit from "@/app/components/content/SourceCredit"
import "../style.css"

const sources = contentSources.quranenc
const tafsirs = sources.filter(({ type }) => type === "tafsir")
const translations = sources.filter(({ type }) => type === "translation")

const getPagePath = ({ source, surah, ayah }) => (
    source.type === "tafsir" ? `/tafsir/${source.slug}/${surah}/${ayah}` : `/translations/${source.slug}/${surah}#ayah-${ayah}`
)

// The tafsir or translation of the selected ayah. "sourceKey" stays the same when another ayah is selected.
export default function TafsirPanel({ surah, ayah, sourceKey, onSourceChange, onClose }) {
    const [content, setContent] = useState(null)
    const source = sources.find(({ key }) => key === sourceKey)
    const contentId = `${sourceKey}/${surah}`

    useEffect(() => {
        const controller = new AbortController()

        const loadContent = async () => {
            try {
                const response = await fetch(`/api/quran-content/${contentId}`, { signal: controller.signal })
                if (!response.ok) {
                    throw new Error(`Status ${response.status}`)
                }
                const ayahs = await response.json()
                setContent({ id: contentId, ayahs })
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error("Error fetching tafsir:", error)
                    setContent({ id: contentId, hasFailed: true })
                }
            }
        }

        loadContent()

        return () => controller.abort()
    }, [contentId])

    const loaded = content?.id === contentId ? content : null
    const selected = loaded?.ayahs?.find(({ number }) => number === ayah)
    const audioUrl = getAyahAudioUrl({ source, surah, ayah })
    const pagePath = getPagePath({ source, surah, ayah })

    return (
        <aside className="tafsir-panel" aria-label="تفسير الآية وترجمتها">
            <div className="tafsir-panel-header">
                <h3>الآية {ayah}</h3>
                <select
                    className="form-input"
                    aria-label="التفسير أو لغة الترجمة"
                    value={sourceKey}
                    onChange={(e) => onSourceChange(e.target.value)}
                >
                    <optgroup label="التفسير">
                        {tafsirs.map(({ key, title }) => <option key={key} value={key}>{title}</option>)}
                    </optgroup>
                    <optgroup label="ترجمات المعاني">
                        {translations.map(({ key, languageName }) => <option key={key} value={key}>{languageName}</option>)}
                    </optgroup>
                </select>
                <button type="button" className="tafsir-panel-close" aria-label="إغلاق التفسير" onClick={onClose}>إغلاق</button>
            </div>
            <Recitation surah={surah} ayah={ayah} />
            {!loaded && <p role="status">جارٍ التحميل...</p>}
            {loaded?.hasFailed && <p role="alert">تعذر تحميل النص. اختر الآية مرة أخرى بعد قليل.</p>}
            {selected && (
                <>
                    <div lang={source.language} dir={source.direction}>
                        <p className="tafsir-panel-text">{selected.text}</p>
                        {selected.footnotes && <p className="tafsir-panel-footnotes">{selected.footnotes}</p>}
                    </div>
                    {audioUrl && <audio key={audioUrl} controls preload="none" src={audioUrl} />}
                    <p><Link className="text-link" href={pagePath}>افتح في صفحة مستقلة</Link></p>
                    <SourceCredit source={source} reportRef={pagePath} />
                </>
            )}
        </aside>
    )
}
