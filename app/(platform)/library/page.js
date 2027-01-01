import Link from "next/link"
import { ISLAMHOUSE_SOURCE } from "@/app/api/data/partners"
import { getLibraryItems, getLibraryType, libraryTypes } from "@/app/api/utils/content/islamhouse"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "المكتبة | ذكرنى بالقرآن",
    description: "كتب ومقالات وصوتيات ومرئيات وخطب إسلامية.",
}

export default async function Library({ searchParams }) {
    const type = getLibraryType(searchParams.type)
    const library = await getLibraryItems({ type: type.key, page: searchParams.page })

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">المكتبة</h1>
                <nav className={styles.chips} aria-label="نوع المحتوى">
                    {libraryTypes.map(({ key, title }) => (
                        <Link
                            key={key}
                            className={`${styles.chip} ${key === type.key ? styles.chipActive : ""}`}
                            aria-current={key === type.key ? "page" : undefined}
                            href={`/library?type=${key}`}
                            prefetch={false}
                        >
                            {title}
                        </Link>
                    ))}
                </nav>
                <SourceCredit source={ISLAMHOUSE_SOURCE} />
                {library ? (
                    <>
                        <ul className={styles.list}>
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
                        <a className={styles.link} href={ISLAMHOUSE_SOURCE.url} target="_blank" rel="noopener">زر موقع IslamHouse.com</a>
                    </p>
                )}
            </section>
        </main>
    )
}

function LibraryItem({ item }) {
    return (
        <li className={styles.card}>
            <h2>
                <a className={styles.link} href={item.url} target="_blank" rel="noopener">{item.title}</a>
            </h2>
            {item.authors.length > 0 && <p>{item.authors.join("، ")}</p>}
            {item.description && <p className={styles.text}>{item.description}</p>}
            <p className={styles.muted}>المصدر: <bdi>IslamHouse.com</bdi></p>
            {item.files.length > 0 && (
                <details>
                    <summary>الملفات ({item.files.length})</summary>
                    <ul className={styles.chips}>
                        {item.files.map(({ url, size, extension }, index) => (
                            <li key={url}>
                                <a className={styles.chip} href={url} target="_blank" rel="noopener">
                                    {item.files.length > 1 && `${index + 1}. `}<bdi>{extension} {size}</bdi>
                                </a>
                            </li>
                        ))}
                    </ul>
                </details>
            )}
        </li>
    )
}
