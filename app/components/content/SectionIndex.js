import Link from "next/link"
import styles from "./style.module.css"

const sections = [
    { href: "/tafsir", title: "التفسير", description: "اقرأ القرآن مع تفسير كل آية." },
    { href: "/hadith", title: "الأحاديث", description: "أحاديث نبوية مع درجتها وشرحها وفوائدها." },
    { href: "/translations", title: "ترجمات المعاني", description: "معاني القرآن بلغات أخرى." },
    { href: "/library", title: "المكتبة", description: "كتب ومقالات وصوتيات ومرئيات وخطب." },
    { href: "/archive", title: "الرسائل السابقة", description: "الآيات والأحاديث التي أُرسلت في الرسالة اليومية." },
]

export default function SectionIndex() {
    return (
        <ul className={styles.sectionIndex}>
            {sections.map(({ href, title, description }) => (
                <li key={href}>
                    <Link className={styles.sectionLink} href={href}>
                        <h3>{title}</h3>
                        <p>{description}</p>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                            <path d="M21 12H3m7-7-7 7 7 7" />
                        </svg>
                    </Link>
                </li>
            ))}
        </ul>
    )
}
