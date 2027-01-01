import Link from "next/link"
import { getQuranSources } from "@/app/api/utils/content/quranenc"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "ترجمات معاني القرآن | ذكرني بالقرآن",
    description: "ترجمات معاني القرآن الكريم بلغات مختلفة.",
}

export default function Translations() {
    return (
        <main>
            <PageHeader title="ترجمات معاني القرآن" lead="اختر اللغة لقراءة معاني القرآن الكريم بجانب نصه العربي." />
            <section className={`container ${styles.page}`}>
                <ul className={styles.entries}>
                    {getQuranSources("translation").map(source => (
                        <li key={source.slug}>
                            <h2>
                                <Link className={styles.languageLink} href={`/translations/${source.slug}`}>{source.languageName}</Link>
                            </h2>
                            <SourceCredit source={source} />
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    )
}
