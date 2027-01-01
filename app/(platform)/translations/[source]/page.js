import { notFound } from "next/navigation"
import { getQuranSource, getQuranSources } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahGrid from "@/app/components/content/SurahGrid"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const generateStaticParams = () => getQuranSources("translation").map(({ slug }) => ({ source: slug }))

const getSource = ({ source }) => getQuranSource("translation", source) || notFound()

export async function generateMetadata({ params }) {
    return { title: `ترجمة المعاني ${getSource(await params).languageName} | ذكرني بالقرآن` }
}

export default async function TranslationSurahs({ params }) {
    const source = getSource(await params)

    return (
        <main>
            <PageHeader title={`ترجمة المعاني: ${source.languageName}`} lead="اختر سورة لقراءتها مع ترجمة معانيها." />
            <section className={`container ${styles.page}`}>
                <SourceCredit source={source} />
                <SurahGrid basePath={`/translations/${source.slug}`} />
            </section>
        </main>
    )
}
