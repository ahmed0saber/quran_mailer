import Link from "next/link"
import { parsePage } from "@/app/api/utils/content/pagination"
import { formatAyahs } from "@/app/api/utils/content/daily-selection"
import { getMessageContent } from "@/app/api/utils/content/get-daily-content"
import { hadeethSource } from "@/app/api/utils/content/hadeethenc"
import { getSentMessages, getSentMessagesCount } from "@/app/api/utils/database/daily-messages"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const dynamic = "force-dynamic"

export const metadata = {
    title: "الرسائل السابقة | ذكرني بالقرآن",
    description: "الآيات والأحاديث التي أُرسلت في الرسالة اليومية.",
}

const MESSAGES_PER_PAGE = 10

const formatDay = (date) => new Intl.DateTimeFormat("ar-EG", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date))

export default async function Archive({ searchParams }) {
    const pagesCount = Math.max(1, Math.ceil(await getSentMessagesCount() / MESSAGES_PER_PAGE))
    const currentPage = Math.min(parsePage((await searchParams).page), pagesCount)
    const sentMessages = await getSentMessages({ skip: (currentPage - 1) * MESSAGES_PER_PAGE, limit: MESSAGES_PER_PAGE })
    const messages = await Promise.all(sentMessages.map(async (message) => ({
        date: message._id,
        ...await getMessageContent({ message }),
    })))

    return (
        <main>
            <PageHeader title="الرسائل السابقة" lead="الآيات والأحاديث التي أُرسلت في الرسالة اليومية." />
            <section className={`container ${styles.page}`}>
                {messages.length > 0 ? (
                    <>
                        <ul className={styles.entries}>
                            {messages.map(message => <DailyMessage key={message.date} {...message} />)}
                        </ul>
                        <SourceCredit source={messages[0].verse.source} hasReport={false} />
                        <SourceCredit source={hadeethSource} hasReport={false} />
                        <Pagination currentPage={currentPage} pagesCount={pagesCount} getHref={page => `/archive?page=${page}`} />
                    </>
                ) : (
                    <p className={styles.text}>لا توجد رسائل بعد. ستظهر هنا كل رسالة يومية بعد إرسالها.</p>
                )}
                <p className={styles.text}>
                    لتصلك الرسالة يوميًا عبر بريدك الإلكتروني{" "}
                    <Link className="text-link" href="/subscribe">اشترك الآن</Link>
                </p>
            </section>
        </main>
    )
}

function DailyMessage({ date, verse, hadeeth }) {
    return (
        <li id={date}>
            <h2><time dateTime={date}>{formatDay(date)}</time></h2>
            <div className={styles.entryBody}>
                <p className={styles.arabic}>{verse.ayahs.map(({ arabic }) => arabic).join(" · ")}</p>
                <p>
                    <Link className="text-link" href={verse.path} prefetch={false}>
                        الآية {formatAyahs(verse)} من {verse.surahName} مع تفسيرها
                    </Link>
                </p>
                {hadeeth && (
                    <p>
                        حديث اليوم:{" "}
                        <Link className="text-link" href={hadeeth.path} prefetch={false}>{hadeeth.title}</Link>
                    </p>
                )}
                <p className={styles.muted}>
                    <Link className="text-link" href={`/contact?ref=${encodeURIComponent(`/archive#${date}`)}`} prefetch={false}>أبلغنا عن خطأ</Link>
                </p>
            </div>
        </li>
    )
}
