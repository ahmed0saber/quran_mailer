import Link from "next/link"
import styles from "./style.module.css"

export default function HadeethList({ hadeeths }) {
    return (
        <ul className={styles.list}>
            {hadeeths.map(({ id, title }) => (
                <li key={id}>
                    <Link className={styles.card} href={`/hadith/${id}`} prefetch={false}>{title}</Link>
                </li>
            ))}
        </ul>
    )
}
