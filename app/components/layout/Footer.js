import Link from "next/link"
import Logo from "./Logo"
import styles from "./style.module.css"

const groups = [
    {
        title: "اقرأ",
        links: [
            { href: "/tafsir", title: "التفسير" },
            { href: "/hadith", title: "الأحاديث" },
            { href: "/translations", title: "ترجمات المعاني" },
            { href: "/library", title: "المكتبة" },
        ],
    },
    {
        title: "الرسالة اليومية",
        links: [
            { href: "/subscribe", title: "اشترك الان" },
            { href: "/archive", title: "الرسائل السابقة" },
            { href: "/preferences", title: "لغة الرسائل" },
            { href: "/unsubscribe", title: "إلغاء الاشتراك" },
        ],
    },
    {
        title: "عن الخدمة",
        links: [
            { href: "/partners", title: "شركاؤنا" },
            { href: "/contact", title: "تواصل معنا" },
            { href: "https://github.com/ahmed0saber/quran_mailer", title: "ساهم فى التطوير" },
            { href: "https://www.linkedin.com/company/quran-mailer/", title: "تابعنا على لينكدان" },
        ],
    },
]

export default function Footer() {
    return (
        <footer className={`on-indigo footer ${styles.footer}`}>
            <div className="beads" />
            <div className={`container ${styles.footerContent}`}>
                <div className={styles.footerAbout}>
                    <Logo />
                    <p>خدمة مجانية ومفتوحة المصدر، ترسل إليك كل يوم آية من القرآن.</p>
                </div>
                {groups.map(({ title, links }) => (
                    <nav key={title} aria-label={title}>
                        <h2>{title}</h2>
                        <ul>
                            {links.map(({ href, title }) => (
                                <li key={href}>
                                    {href.startsWith("/")
                                        ? <Link href={href}>{title}</Link>
                                        : <a href={href} target="_blank" rel="noopener">{title}</a>}
                                </li>
                            ))}
                        </ul>
                    </nav>
                ))}
            </div>
            <div className={`container ${styles.footerCredits}`}>
                <p>المحتوى الإسلامي فى هذا الموقع متاح من خلال <Link href="/partners">شركائنا</Link></p>
                <p>أنشأ الموقع <a href="https://ahmed0saber-posts.onrender.com" target="_blank" rel="noopener">أحمد صابر</a></p>
            </div>
        </footer>
    )
}
