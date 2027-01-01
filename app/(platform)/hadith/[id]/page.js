import { notFound } from "next/navigation"
import { getHadeeth, hadeethSource } from "@/app/api/utils/content/hadeethenc"
import CategoryLinks from "@/app/components/content/CategoryLinks"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

// Pages are created on the first visit, then cached.
// One page is created during the build, so the build fails if the texts are missing.
export const generateStaticParams = () => [{ id: "4560" }]

export async function generateMetadata({ params }) {
    const hadeeth = await getHadeeth((await params).id)

    return { title: `${hadeeth ? hadeeth.title : "حديث"} | ذكرني بالقرآن` }
}

export default async function Hadeeth({ params }) {
    const hadeeth = await getHadeeth((await params).id)
    if (!hadeeth) {
        notFound()
    }

    return (
        <main>
            <PageHeader title="حديث نبوي" lead={hadeeth.title} />
            <article className={`container ${styles.page}`}>
                <p className={styles.hadeeth}>{hadeeth.hadeeth}</p>
                <div className={styles.article}>
                    <div className={styles.articleBody}>
                        <h2>الشرح</h2>
                        <p className={styles.text}>{hadeeth.explanation}</p>

                        {hadeeth.hints.length > 0 && (
                            <>
                                <h2>من فوائد الحديث</h2>
                                <ol className={styles.numbered}>
                                    {hadeeth.hints.map((hint, index) => <li key={index}>{hint}</li>)}
                                </ol>
                            </>
                        )}
                    </div>
                    <aside className={styles.articleSide}>
                        <dl className={styles.facts}>
                            <div>
                                <dt>الدرجة</dt>
                                <dd>{hadeeth.grade}</dd>
                            </div>
                            <div>
                                <dt>التخريج</dt>
                                <dd>{hadeeth.attribution}</dd>
                            </div>
                        </dl>
                        {hadeeth.wordsMeanings.length > 0 && (
                            <>
                                <h2>معاني الكلمات</h2>
                                <dl className={styles.facts}>
                                    {hadeeth.wordsMeanings.map(({ word, meaning }, index) => (
                                        <div key={index}>
                                            <dt className={styles.word}>{word}</dt>
                                            <dd className={styles.meaning}>{meaning}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </>
                        )}
                        <SourceCredit source={{ ...hadeethSource, url: `https://hadeethenc.com/ar/browse/hadith/${hadeeth.id}` }} reportRef={`/hadith/${hadeeth.id}`} />
                    </aside>
                </div>

                {hadeeth.categories.length > 0 && (
                    <>
                        <h2>التصنيفات</h2>
                        <CategoryLinks categories={hadeeth.categories} />
                    </>
                )}
            </article>
        </main>
    )
}
