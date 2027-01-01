import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getQuranSources, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import { getAyahAudioUrl } from "@/app/api/utils/content/audio"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahNavigation from "@/app/components/content/SurahNavigation"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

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
    const { source, surah } = await getContent(await params)

    return { title: `${surah.name} - ${source.languageName} | ذكرني بالقرآن` }
}

export default async function TranslationSurah({ params }) {
    const { source, surah } = await getContent(await params)
    const basePath = `/translations/${source.slug}`

    return (
        <main>
            <PageHeader title={surah.name} isScripture>
                <nav className={styles.tabs} aria-label="لغة الترجمة">
                    {getQuranSources("translation").map(({ slug, languageName }) => (
                        <Link
                            key={slug}
                            className={styles.tab}
                            aria-current={slug === source.slug ? "page" : undefined}
                            href={`/translations/${slug}/${surah.number}`}
                        >
                            {languageName}
                        </Link>
                    ))}
                    <Link className={styles.tab} href={basePath}>كل السور</Link>
                </nav>
            </PageHeader>
            <section className={`container ${styles.page}`}>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <div className={styles.ayahs}>
                    {surah.ayahs.map(({ number, arabic, text, footnotes }) => {
                        const audioUrl = getAyahAudioUrl({ source, surah: surah.number, ayah: number })

                        return (
                            <article key={number} id={`ayah-${number}`} className={styles.ayahRow}>
                                <span className="rosette">{number}</span>
                                <p className={styles.arabic}>{arabic}</p>
                                <div lang={source.language} dir={source.direction}>
                                    <p className={styles.text}>{text}</p>
                                    {footnotes && <p className={styles.footnotes}>{footnotes}</p>}
                                    {audioUrl && <audio className={styles.audio} controls preload="none" src={audioUrl} />}
                                </div>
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
