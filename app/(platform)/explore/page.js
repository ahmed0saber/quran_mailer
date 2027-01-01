import Link from "next/link"
import SectionIndex from "@/app/components/content/SectionIndex"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "استكشف | ذكرنى بالقرآن",
    description: "تفسير القرآن وترجمات معانيه والأحاديث النبوية ومكتبة إسلامية.",
}

export default function Explore() {
    return (
        <main>
            <PageHeader title="استكشف" lead="ما وراء الرسالة اليومية: اقرأ وابحث وتعلّم في الوقت الذي يناسبك." />
            <section className={`container ${styles.page}`}>
                <SectionIndex />
                <p className={styles.muted}>
                    محتوى هذه الأقسام متاح من خلال{" "}
                    <Link className="text-link" href="/partners">شركائنا</Link>
                    {": "}<bdi>QuranEnc.com</bdi> و<bdi>HadeethEnc.com</bdi> و<bdi>IslamHouse.com</bdi>.
                </p>
            </section>
        </main>
    )
}
