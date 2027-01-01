import { getQuranSources } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import SurahGrid from "@/app/components/content/SurahGrid"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "تفسير القرآن | ذكرنى بالقرآن",
    description: "اقرأ سور القرآن الكريم مع تفسير كل آية.",
}

export default function Tafsir() {
    const [source] = getQuranSources("tafsir")

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">تفسير القرآن</h1>
                <p className="text-primary">اختر سورة لقراءتها مع تفسير كل آية.</p>
                <SourceCredit source={source} />
                <SurahGrid basePath={`/tafsir/${source.slug}`} />
            </section>
        </main>
    )
}
