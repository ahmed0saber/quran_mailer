import Link from "next/link"
import { getSurahs } from "@/app/api/utils/content/quranenc"
import styles from "./style.module.css"

export default function SurahNavigation({ basePath, surah }) {
    const surahs = getSurahs()
    const previous = surahs[surah - 2]
    const next = surahs[surah]

    return (
        <nav className={styles.pagination} aria-label="التنقل بين السور">
            {previous && <Link className={styles.chip} href={`${basePath}/${previous.number}`}>{previous.name}</Link>}
            {next && <Link className={styles.chip} href={`${basePath}/${next.number}`}>{next.name}</Link>}
        </nav>
    )
}
