import Link from "next/link"
import styles from "./style.module.css"

export default function CategoryLinks({ categories }) {
    return (
        <ul className={styles.chips}>
            {categories.map(({ id, title, count }) => (
                <li key={id}>
                    <Link className={styles.chip} href={`/hadith/category/${id}`} prefetch={false}>
                        {title}{count !== undefined && ` (${count})`}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
