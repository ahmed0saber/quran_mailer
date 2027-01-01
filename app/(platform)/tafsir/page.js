import { getQuranSources } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahGrid from "@/app/components/content/SurahGrid"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "تفسير القرآن | ذكرنى بالقرآن",
    description: "اقرأ سور القرآن الكريم مع تفسير كل آية.",
}

export default function Tafsir() {
    const [source] = getQuranSources("tafsir")

    return (
        <main>
            <PageHeader title="تفسير القرآن" lead="اختر سورة لقراءتها مع تفسير كل آية." />
            <section className={`container ${styles.page}`}>
                <SourceCredit source={source} />
                <SurahGrid basePath={`/tafsir/${source.slug}`} />
            </section>
        </main>
    )
}
