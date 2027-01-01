import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getQuranSources, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahNavigation from "@/app/components/content/SurahNavigation"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

// Pages are created on the first visit, then cached.
// One page is created during the build, so the build fails if the texts are missing.
export const generateStaticParams = () => [{ source: "moyassar", surah: "1" }]

const getContent = async (params) => {
    const source = getQuranSource("tafsir", params.source)
    const surah = getSurahNumber(params.surah)
    if (!source || !surah) {
        notFound()
    }

    return { source, surah: await getSurahContent({ source, surah }) }
}

export async function generateMetadata({ params }) {
    const { source, surah } = await getContent(await params)

    return { title: `${surah.name} - ${source.title} | ذكرني بالقرآن` }
}

export default async function TafsirSurah({ params }) {
    const { source, surah } = await getContent(await params)
    const basePath = `/tafsir/${source.slug}`

    return (
        <main>
            <PageHeader title={surah.name} isScripture>
                <nav className={styles.tabs} aria-label="اختر التفسير">
                    {getQuranSources("tafsir").map(({ slug, title }) => (
                        <Link
                            key={slug}
                            className={styles.tab}
                            aria-current={slug === source.slug ? "page" : undefined}
                            href={`/tafsir/${slug}/${surah.number}`}
                        >
                            {title}
                        </Link>
                    ))}
                    <Link className={styles.tab} href="/tafsir">كل السور</Link>
                </nav>
            </PageHeader>
            <section className={`container ${styles.page}`}>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <div className={styles.ayahs}>
                    {surah.ayahs.map(({ number, arabic, text, footnotes }) => (
                        <article key={number} id={`ayah-${number}`} className={styles.ayahRow}>
                            <Link
                                className="rosette"
                                href={`${basePath}/${surah.number}/${number}`}
                                aria-label={`صفحة الآية ${number}`}
                                prefetch={false}
                            >
                                {number}
                            </Link>
                            <p className={styles.arabic}>{arabic}</p>
                            <div>
                                <p className={styles.text}>{text}</p>
                                {footnotes && <p className={styles.footnotes}>{footnotes}</p>}
                            </div>
                        </article>
                    ))}
                </div>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <SurahNavigation basePath={basePath} surah={surah.number} />
            </section>
        </main>
    )
}
