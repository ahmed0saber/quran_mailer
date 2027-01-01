import Link from "next/link"
import { ISLAMHOUSE_SOURCE } from "@/app/api/data/partners"
import { getLibraryItems, getLibraryType, libraryTypes } from "@/app/api/utils/content/islamhouse"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "المكتبة | ذكرني بالقرآن",
    description: "كتب ومقالات وصوتيات ومرئيات وخطب إسلامية.",
}

export default async function Library({ searchParams }) {
    const { type: requestedType, page: requestedPage } = await searchParams
    const type = getLibraryType(requestedType)
    const library = await getLibraryItems({ type: type.key, page: requestedPage })

    return (
        <main>
            <PageHeader title="المكتبة" lead="كتب ومقالات وصوتيات ومرئيات وخطب، تُفتح من موقع IslamHouse.com.">
                <nav className={styles.tabs} aria-label="نوع المحتوى">
                    {libraryTypes.map(({ key, title }) => (
                        <Link
                            key={key}
                            className={styles.tab}
                            aria-current={key === type.key ? "page" : undefined}
                            href={`/library?type=${key}`}
                            prefetch={false}
                        >
                            {title}
                        </Link>
                    ))}
                </nav>
            </PageHeader>
            <section className={`container ${styles.page}`}>
                <SourceCredit source={ISLAMHOUSE_SOURCE} />
                {library ? (
                    <>
                        <ul className={styles.entries}>
                            {library.items.map(item => <LibraryItem key={item.id} item={item} />)}
                        </ul>
                        <Pagination
                            currentPage={library.currentPage}
                            pagesCount={library.pagesCount}
                            getHref={page => `/library?type=${type.key}&page=${page}`}
                        />
                    </>
                ) : (
                    <p className={styles.text}>
                        تعذر تحميل هذه الصفحة من المكتبة الآن. حاول مرة أخرى لاحقًا أو{" "}
                        <a className="text-link" href={ISLAMHOUSE_SOURCE.url} target="_blank" rel="noopener">زر موقع IslamHouse.com</a>
                    </p>
                )}
            </section>
        </main>
    )
}

function LibraryItem({ item }) {
    return (
        <li>
            <h2>
                <a href={item.url} target="_blank" rel="noopener">{item.title}</a>
            </h2>
            <div className={styles.entryBody}>
                {item.authors.length > 0 && <p><strong>{item.authors.join("، ")}</strong></p>}
                {item.description && <p className={styles.text}>{item.description}</p>}
                <p className={styles.muted}>المصدر: <bdi>IslamHouse.com</bdi></p>
                {item.files.length > 0 && (
                    <details>
                        <summary>الملفات ({item.files.length})</summary>
                        <ul className={styles.files}>
                            {item.files.map(({ url, size, extension }, index) => (
                                <li key={url}>
                                    <a className="text-link" href={url} target="_blank" rel="noopener">
                                        {item.files.length > 1 && `${index + 1}. `}<bdi>{extension} {size}</bdi>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </details>
                )}
            </div>
        </li>
    )
}
