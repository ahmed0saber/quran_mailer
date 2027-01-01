import Link from "next/link"
import { getCredit } from "@/app/api/utils/content/credits"
import styles from "./style.module.css"

// Shown on every feature that uses our partner's content, next to the content itself.
// "reportRef" is the path of the content, so an error report says where the error is.
// Set "hasReport" to false when each item of a list has its own report link.
export default function SourceCredit({ source, reportRef, hasReport = true }) {
    const { title, version, sourceLabel, sourceName, url, partnerName } = getCredit(source)

    return (
        <aside className={styles.credit} aria-label="مصدر المحتوى">
            <p>
                <bdi>{title}</bdi>
                {version && <>، الإصدار <bdi>{version}</bdi></>}
                {" · "}
                <a className="text-link" href={url} target="_blank" rel="noopener">
                    <bdi>{sourceLabel}: {sourceName}</bdi>
                </a>
            </p>
            <p>
                أُتيح هذا المحتوى من خلال شريكنا{" "}
                <Link className="text-link" href="/partners"><bdi>{partnerName}</bdi></Link>
                {hasReport && (
                    <>
                        {" · "}
                        <Link className="text-link" href={reportRef ? `/contact?ref=${encodeURIComponent(reportRef)}` : "/contact"}>أبلغنا عن خطأ</Link>
                    </>
                )}
            </p>
        </aside>
    )
}
