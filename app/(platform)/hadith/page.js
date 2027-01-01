import { getMainCategories, hadeethSource, searchHadeeths } from "@/app/api/utils/content/hadeethenc"
import CategoryLinks from "@/app/components/content/CategoryLinks"
import HadeethList from "@/app/components/content/HadeethList"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "الأحاديث النبوية | ذكرني بالقرآن",
    description: "أحاديث نبوية مع درجتها وشرحها وفوائدها.",
}

export default async function Hadith({ searchParams }) {
    const { q, page: requestedPage } = await searchParams
    const query = typeof q === "string" ? q.trim().slice(0, 120) : ""
    const results = query ? await searchHadeeths({ query, page: requestedPage }) : null

    return (
        <main>
            <PageHeader title="الأحاديث النبوية" lead="أحاديث مع درجتها وشرحها وفوائدها.">
                <form className={styles.search} action="/hadith" role="search">
                    <label className="field">
                        <span>ابحث في الأحاديث</span>
                        <input type="search" name="q" maxLength={120} defaultValue={query} placeholder="مثال: الصلاة" className="form-input" />
                    </label>
                    <button className="btn">بحث</button>
                </form>
            </PageHeader>
            <section className={`container ${styles.page}`}>
                <SourceCredit source={hadeethSource} />
                {results ? (
                    <>
                        <p>{results.total > 0 ? `عدد النتائج: ${results.total}` : "لا توجد نتائج. جرب كلمات أخرى."}</p>
                        <HadeethList hadeeths={results.items} />
                        <Pagination
                            currentPage={results.currentPage}
                            pagesCount={results.pagesCount}
                            getHref={page => `/hadith?${new URLSearchParams({ q: query, page })}`}
                        />
                    </>
                ) : (
                    <>
                        <h2>التصنيفات</h2>
                        <CategoryLinks categories={await getMainCategories()} />
                    </>
                )}
            </section>
        </main>
    )
}
