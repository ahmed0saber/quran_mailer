import Link from "next/link"
import { getQuranSources } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "ترجمات معاني القرآن | ذكرنى بالقرآن",
    description: "ترجمات معاني القرآن الكريم بلغات مختلفة.",
}

export default function Translations() {
    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">ترجمات معاني القرآن</h1>
                <p className="text-primary">اختر اللغة لقراءة معاني القرآن الكريم.</p>
                <ul className={styles.list}>
                    {getQuranSources("translation").map(source => (
                        <li key={source.slug} className={styles.list}>
                            <Link className={styles.card} href={`/translations/${source.slug}`}>
                                <h2>{source.languageName}</h2>
                            </Link>
                            <SourceCredit source={source} />
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    )
}
