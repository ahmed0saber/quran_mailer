import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import { getAyahAudioUrl } from "@/app/api/utils/content/audio"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahNavigation from "@/app/components/content/SurahNavigation"
import styles from "@/app/components/content/style.module.css"

// Pages are created on the first visit, then cached.
// One page is created during the build, so the build fails if the texts are missing.
export const generateStaticParams = () => [{ source: "english", surah: "1" }]

const getContent = async (params) => {
    const source = getQuranSource("translation", params.source)
    const surah = getSurahNumber(params.surah)
    if (!source || !surah) {
        notFound()
    }

    return { source, surah: await getSurahContent({ source, surah }) }
}

export async function generateMetadata({ params }) {
    const { source, surah } = await getContent(params)

    return { title: `${surah.name} - ${source.languageName} | ذكرنى بالقرآن` }
}

export default async function TranslationSurah({ params }) {
    const { source, surah } = await getContent(params)
    const basePath = `/translations/${source.slug}`

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">{surah.name}</h1>
                <nav className={styles.chips} aria-label="روابط الترجمة">
                    <Link className={styles.chip} href={basePath}>كل السور</Link>
                    <Link className={styles.chip} href="/translations">كل اللغات</Link>
                </nav>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <div>
                    {surah.ayahs.map(({ number, arabic, text, footnotes }) => {
                        const audioUrl = getAyahAudioUrl({ source, surah: surah.number, ayah: number })

                        return (
                            <article key={number} id={`ayah-${number}`} className={styles.ayahBlock}>
                                <p className={styles.arabic}>{arabic}</p>
                                <div lang={source.language} dir={source.direction}>
                                    <p className={styles.muted}>{surah.number}:{number}</p>
                                    <p className={styles.text}>{text}</p>
                                    {footnotes && <p className={styles.footnotes}>{footnotes}</p>}
                                </div>
                                {audioUrl && <audio className={styles.audio} controls preload="none" src={audioUrl} />}
                            </article>
                        )
                    })}
                </div>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <SurahNavigation basePath={basePath} surah={surah.number} />
            </section>
        </main>
    )
}
