import { getMainCategories, hadeethSource, searchHadeeths } from "@/app/api/utils/content/hadeethenc"
import CategoryLinks from "@/app/components/content/CategoryLinks"
import HadeethList from "@/app/components/content/HadeethList"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "الأحاديث النبوية | ذكرنى بالقرآن",
    description: "أحاديث نبوية مع درجتها وشرحها وفوائدها.",
}

export default async function Hadith({ searchParams }) {
    const query = typeof searchParams.q === "string" ? searchParams.q.trim().slice(0, 120) : ""
    const results = query ? await searchHadeeths({ query, page: searchParams.page }) : null

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">الأحاديث النبوية</h1>
                <form className={styles.search} action="/hadith" role="search">
                    <input
                        type="search"
                        name="q"
                        maxLength={120}
                        defaultValue={query}
                        aria-label="ابحث فى الأحاديث"
                        placeholder="ابحث فى الأحاديث"
                        className="form-input"
                    />
                    <button className="btn-dark">بحث</button>
                </form>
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
