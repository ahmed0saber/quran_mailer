import Link from "next/link"
import { notFound } from "next/navigation"
import { getQuranSource, getSurahContent, getSurahNumber } from "@/app/api/utils/content/quranenc"
import Recitation from "@/app/components/content/Recitation"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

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
    const { source, surah, ayah } = await getContent(params)

    return {
        title: `الآية ${ayah.number} من ${surah.name} - ${source.title} | ذكرنى بالقرآن`,
        description: ayah.arabic,
    }
}

export default async function TafsirAyah({ params }) {
    const { source, surah, ayah } = await getContent(params)
    const surahPath = `/tafsir/${source.slug}/${surah.number}`

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">الآية {ayah.number} من {surah.name}</h1>
                <p className={styles.arabic}>{ayah.arabic}</p>
                <Recitation surah={surah.number} ayah={ayah.number} />
                <h2>{source.title}</h2>
                <p className={styles.text}>{ayah.text}</p>
                {ayah.footnotes && <p className={styles.footnotes}>{ayah.footnotes}</p>}
                <SourceCredit source={source} reportRef={`${surahPath}/${ayah.number}`} />
                <nav className={styles.pagination} aria-label="التنقل بين الآيات">
                    {ayah.number > 1 && <Link className={styles.chip} href={`${surahPath}/${ayah.number - 1}`}>الآية السابقة</Link>}
                    <Link className={styles.chip} href={surahPath}>السورة كاملة</Link>
                    {ayah.number < surah.ayahs.length && <Link className={styles.chip} href={`${surahPath}/${ayah.number + 1}`}>الآية التالية</Link>}
                </nav>
                <p className={styles.text}>
                    لتصلك آية من القرآن يوميًا عبر بريدك الالكترونى{" "}
                    <Link className={styles.link} href="/subscribe">اشترك الان</Link>
                </p>
            </section>
        </main>
    )
}
