import Link from "next/link"
import { getSurahs } from "@/app/api/utils/content/quranenc"
import styles from "./style.module.css"

export default function SurahGrid({ basePath }) {
    return (
        <ul className={styles.grid}>
            {getSurahs().map(({ number, name }) => (
                <li key={number}>
                    <Link className={`${styles.card} ${styles.surahCard}`} href={`${basePath}/${number}`} prefetch={false}>
                        {name}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
