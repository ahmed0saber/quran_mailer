import Link from "next/link"
import styles from "./style.module.css"

export default function Pagination({ currentPage, pagesCount, getHref }) {
    if (pagesCount <= 1) {
        return null
    }

    return (
        <nav className={styles.pagination} aria-label="الصفحات">
            {currentPage > 1 && <Link className={styles.chip} href={getHref(currentPage - 1)}>السابق</Link>}
            <span>صفحة {currentPage} من {pagesCount}</span>
            {currentPage < pagesCount && <Link className={styles.chip} href={getHref(currentPage + 1)}>التالي</Link>}
        </nav>
    )
}
