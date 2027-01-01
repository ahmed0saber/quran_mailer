import { notFound } from "next/navigation"
import { getHadeeth, hadeethSource } from "@/app/api/utils/content/hadeethenc"
import CategoryLinks from "@/app/components/content/CategoryLinks"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

// Pages are created on the first visit, then cached.
// One page is created during the build, so the build fails if the texts are missing.
export const generateStaticParams = () => [{ id: "4560" }]

export async function generateMetadata({ params }) {
    const hadeeth = await getHadeeth(params.id)

    return { title: `${hadeeth ? hadeeth.title : "حديث"} | ذكرنى بالقرآن` }
}

export default async function Hadeeth({ params }) {
    const hadeeth = await getHadeeth(params.id)
    if (!hadeeth) {
        notFound()
    }

    return (
        <main>
            <article className={`container ${styles.page}`}>
                <h1 className="heading-primary">{hadeeth.title}</h1>
                <p className={styles.arabic} style={{ whiteSpace: "pre-line" }}>{hadeeth.hadeeth}</p>
                <p className={styles.text}>{`الدرجة: ${hadeeth.grade}\nالتخريج: ${hadeeth.attribution}`}</p>
                <SourceCredit source={{ ...hadeethSource, url: `https://hadeethenc.com/ar/browse/hadith/${hadeeth.id}` }} reportRef={`/hadith/${hadeeth.id}`} />

                <h2>الشرح</h2>
                <p className={styles.text}>{hadeeth.explanation}</p>

                {hadeeth.wordsMeanings.length > 0 && (
                    <>
                        <h2>معاني الكلمات</h2>
                        <ul className={styles.list}>
                            {hadeeth.wordsMeanings.map(({ word, meaning }, index) => (
                                <li key={index} className={styles.text}><strong>{word}</strong>: {meaning}</li>
                            ))}
                        </ul>
                    </>
                )}

                {hadeeth.hints.length > 0 && (
                    <>
                        <h2>من فوائد الحديث</h2>
                        <ol className={styles.list} style={{ paddingInlineStart: 24 }}>
                            {hadeeth.hints.map((hint, index) => <li key={index} className={styles.text}>{hint}</li>)}
                        </ol>
                    </>
                )}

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
