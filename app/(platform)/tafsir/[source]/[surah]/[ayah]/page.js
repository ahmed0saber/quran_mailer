import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import Recitation from "@/app/components/content/Recitation"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

// Pages are created on the first visit, then cached.
// One page is created during the build, so the build fails if the texts are missing.
export const generateStaticParams = () => [{ source: "moyassar", surah: "1", ayah: "1" }]

const getContent = async (params) => {
    const source = getQuranSource("tafsir", params.source)
    const surahNumber = getSurahNumber(params.surah)
    if (!source || !surahNumber) {
        notFound()
    }

    const surah = await getSurahContent({ source, surah: surahNumber })
    const ayah = surah.ayahs.find(({ number }) => String(number) === params.ayah)
    if (!ayah) {
        notFound()
    }

    return { source, surah, ayah }
}

export async function generateMetadata({ params }) {
    const { source, surah, ayah } = await getContent(await params)

    return {
        title: `الآية ${ayah.number} من ${surah.name} - ${source.title} | ذكرني بالقرآن`,
        description: ayah.arabic,
    }
}

export default async function TafsirAyah({ params }) {
    const { source, surah, ayah } = await getContent(await params)
    const surahPath = `/tafsir/${source.slug}/${surah.number}`

    return (
        <main>
            <PageHeader title={`الآية ${ayah.number} من ${surah.name}`} isScripture />
            <section className={`container ${styles.page}`}>
                <p className={styles.folio}>{ayah.arabic}</p>
                <Recitation surah={surah.number} ayah={ayah.number} />
                <div className={styles.article}>
                    <div className={styles.articleBody}>
                        <h2>{source.title}</h2>
                        <div>
                            <p className={styles.text}>{ayah.text}</p>
                            {ayah.footnotes && <p className={styles.footnotes}>{ayah.footnotes}</p>}
                        </div>
                        <SourceCredit source={source} reportRef={`${surahPath}/${ayah.number}`} />
                    </div>
                    <aside className={styles.articleSide}>
                        <p className={styles.text}>لتصلك آية من القرآن يوميًا عبر بريدك الإلكتروني</p>
                        <p><Link className="btn" href="/subscribe">اشترك الآن</Link></p>
                    </aside>
                </div>
                <nav className={styles.pagination} aria-label="التنقل بين الآيات">
                    {ayah.number > 1 && <Link className={styles.step} href={`${surahPath}/${ayah.number - 1}`}>الآية السابقة</Link>}
                    <Link className={styles.step} href={`${surahPath}#ayah-${ayah.number}`}>السورة كاملة</Link>
                    {ayah.number < surah.ayahs.length && <Link className={styles.step} href={`${surahPath}/${ayah.number + 1}`}>الآية التالية</Link>}
                </nav>
            </section>
        </main>
    )
}
