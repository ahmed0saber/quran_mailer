import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getQuranSources, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahNavigation from "@/app/components/content/SurahNavigation"
import styles from "@/app/components/content/style.module.css"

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
    const { source, surah } = await getContent(params)

    return { title: `${surah.name} - ${source.title} | ذكرنى بالقرآن` }
}

export default async function TafsirSurah({ params }) {
    const { source, surah } = await getContent(params)
    const basePath = `/tafsir/${source.slug}`

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">{surah.name}</h1>
                <nav className={styles.chips} aria-label="اختر التفسير">
                    {getQuranSources("tafsir").map(({ slug, title }) => (
                        <Link
                            key={slug}
                            className={`${styles.chip} ${slug === source.slug ? styles.chipActive : ""}`}
                            aria-current={slug === source.slug ? "page" : undefined}
                            href={`/tafsir/${slug}/${surah.number}`}
                        >
                            {title}
                        </Link>
                    ))}
                    <Link className={styles.chip} href="/tafsir">كل السور</Link>
                </nav>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <div>
                    {surah.ayahs.map(({ number, arabic, text, footnotes }) => (
                        <article key={number} className={styles.ayahBlock}>
                            <p className={styles.arabic}>{arabic}</p>
                            <p className={styles.text}>{text}</p>
                            {footnotes && <p className={styles.footnotes}>{footnotes}</p>}
                            <p>
                                <Link className={styles.link} href={`${basePath}/${surah.number}/${number}`} prefetch={false}>
                                    الآية {number}
                                </Link>
                            </p>
                        </article>
                    ))}
                </div>
                <SourceCredit source={source} reportRef={`${basePath}/${surah.number}`} />
                <SurahNavigation basePath={basePath} surah={surah.number} />
            </section>
        </main>
    )
}
