import Link from "next/link"
import { notFound } from "next/navigation"
import { getCategory, hadeethSource } from "@/app/api/utils/content/hadeethenc"
import CategoryLinks from "@/app/components/content/CategoryLinks"
import HadeethList from "@/app/components/content/HadeethList"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export async function generateMetadata({ params }) {
    const category = await getCategory({ id: (await params).id })

    return { title: `${category ? category.title : "الأحاديث"} | ذكرني بالقرآن` }
}

export default async function HadithCategory({ params, searchParams }) {
    const category = await getCategory({ id: (await params).id, page: (await searchParams).page })
    if (!category) {
        notFound()
    }

    const { id, title, parent, children, items, currentPage, pagesCount } = category

    return (
        <main>
            <PageHeader title={title}>
                <p>
                    <Link className="text-link" href={parent ? `/hadith/category/${parent.id}` : "/hadith"}>
                        العودة إلى {parent ? parent.title : "الأحاديث"}
                    </Link>
                </p>
            </PageHeader>
            <section className={`container ${styles.page}`}>
                {children.length > 0 && <CategoryLinks categories={children} />}
                <SourceCredit source={hadeethSource} reportRef={`/hadith/category/${id}`} />
                <HadeethList hadeeths={items} />
                <Pagination
                    currentPage={currentPage}
                    pagesCount={pagesCount}
                    getHref={page => `/hadith/category/${id}?page=${page}`}
                />
            </section>
        </main>
    )
}
