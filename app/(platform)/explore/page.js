import Link from "next/link"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "استكشف | ذكرنى بالقرآن",
    description: "تفسير القرآن وترجمات معانيه والأحاديث النبوية ومكتبة إسلامية.",
}

const sections = [
    { href: "/tafsir", title: "التفسير", description: "اقرأ القرآن مع تفسير كل آية." },
    { href: "/hadith", title: "الأحاديث", description: "أحاديث نبوية مع درجتها وشرحها وفوائدها." },
    { href: "/translations", title: "ترجمات المعاني", description: "معاني القرآن بلغات أخرى." },
    { href: "/library", title: "المكتبة", description: "كتب ومقالات وصوتيات ومرئيات وخطب." },
    { href: "/archive", title: "الرسائل السابقة", description: "الآيات والأحاديث التي أُرسلت فى الرسالة اليومية." },
]

export default function Explore() {
    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">استكشف</h1>
                <ul className={styles.grid}>
                    {sections.map(({ href, title, description }) => (
                        <li key={href}>
                            <Link className={styles.card} href={href}>
                                <h2>{title}</h2>
                                <p>{description}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
                <p className={styles.text}>
                    محتوى هذه الأقسام متاح من خلال{" "}
                    <Link className={styles.link} href="/partners">شركائنا</Link>
                    {": "}<bdi>QuranEnc.com</bdi> و<bdi>HadeethEnc.com</bdi> و<bdi>IslamHouse.com</bdi>.
                </p>
            </section>
        </main>
    )
}
