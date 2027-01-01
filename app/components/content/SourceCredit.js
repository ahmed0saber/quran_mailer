import Link from "next/link"
import { getCredit } from "@/app/api/utils/content/credits"
import styles from "./style.module.css"

// Shown on every feature that uses our partner's content, next to the content itself
export default function SourceCredit({ source }) {
    const { title, version, sourceLabel, sourceName, url, partnerName } = getCredit(source)

    return (
        <aside className={styles.credit} aria-label="مصدر المحتوى">
            <p>
                <bdi>{title}</bdi>
                {version && <>، الإصدار <bdi>{version}</bdi></>}
            </p>
            <p>
                <a href={url} target="_blank" rel="noopener">
                    <bdi>{sourceLabel}: {sourceName}</bdi>
                </a>
            </p>
            <p>
                أُتيح هذا المحتوى من خلال شريكنا{" "}
                <Link href="/partners"><bdi>{partnerName}</bdi></Link>
                {" · "}
                <Link href="/contact">أبلغنا عن خطأ</Link>
            </p>
        </aside>
    )
}
