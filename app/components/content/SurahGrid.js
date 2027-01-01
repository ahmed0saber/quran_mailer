import Link from "next/link"
import { getSurahs } from "@/app/api/utils/content/quranenc"
import styles from "./style.module.css"

export default function SurahGrid({ basePath }) {
    return (
        <ol className={styles.surahIndex}>
            {getSurahs().map(({ number, name }) => (
                <li key={number}>
                    <Link className={styles.surahLink} href={`${basePath}/${number}`} prefetch={false}>
                        <span className="rosette">{number}</span>
                        {name}
                    </Link>
                </li>
            ))}
        </ol>
    )
}
