import Link from "next/link"
import styles from "./style.module.css"

export default function CategoryLinks({ categories }) {
    return (
        <ul className={styles.categories}>
            {categories.map(({ id, title, count }) => (
                <li key={id}>
                    <Link href={`/hadith/category/${id}`} prefetch={false}>
                        {title}
                        {count !== undefined && <span>{count}</span>}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
