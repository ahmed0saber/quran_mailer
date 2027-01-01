import Link from "next/link"
import { parsePage } from "@/app/api/utils/content/pagination"
import { formatAyahs } from "@/app/api/utils/content/daily-selection"
import { getMessageContent } from "@/app/api/utils/content/get-daily-content"
import { hadeethSource } from "@/app/api/utils/content/hadeethenc"
import { getSentMessages, getSentMessagesCount } from "@/app/api/utils/database/daily-messages"
import Pagination from "@/app/components/content/Pagination"
import SourceCredit from "@/app/components/content/SourceCredit"
import styles from "@/app/components/content/style.module.css"

export const dynamic = "force-dynamic"

export const metadata = {
    title: "الرسائل السابقة | ذكرنى بالقرآن",
    description: "الآيات والأحاديث التي أُرسلت فى الرسالة اليومية.",
}

const MESSAGES_PER_PAGE = 10

const formatDay = (date) => new Intl.DateTimeFormat("ar-EG", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date))

export default async function Archive({ searchParams }) {
    const pagesCount = Math.max(1, Math.ceil(await getSentMessagesCount() / MESSAGES_PER_PAGE))
    const currentPage = Math.min(parsePage(searchParams.page), pagesCount)
    const sentMessages = await getSentMessages({ skip: (currentPage - 1) * MESSAGES_PER_PAGE, limit: MESSAGES_PER_PAGE })
    const messages = await Promise.all(sentMessages.map(async (message) => ({
        date: message._id,
        ...await getMessageContent({ message }),
    })))

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">الرسائل السابقة</h1>
                {messages.length > 0 ? (
                    <>
                        <p className={styles.text}>الآيات والأحاديث التي أُرسلت فى الرسالة اليومية.</p>
                        <ul className={styles.list}>
                            {messages.map(message => <DailyMessage key={message.date} {...message} />)}
                        </ul>
                        <SourceCredit source={messages[0].verse.source} reportRef="/archive" />
                        <SourceCredit source={hadeethSource} reportRef="/archive" />
                        <Pagination currentPage={currentPage} pagesCount={pagesCount} getHref={page => `/archive?page=${page}`} />
                    </>
                ) : (
                    <p className={styles.text}>لا توجد رسائل بعد. ستظهر هنا كل رسالة يومية بعد إرسالها.</p>
                )}
                <p className={styles.text}>
                    لتصلك الرسالة يوميًا عبر بريدك الالكترونى{" "}
                    <Link className={styles.link} href="/subscribe">اشترك الان</Link>
                </p>
            </section>
        </main>
    )
}

function DailyMessage({ date, verse, hadeeth }) {
    return (
        <li className={styles.card}>
            <h2><time dateTime={date}>{formatDay(date)}</time></h2>
            {verse.ayahs.map(({ number, arabic }) => <p key={number} className={styles.arabic}>{arabic}</p>)}
            <p>
                <Link className={styles.link} href={verse.path} prefetch={false}>
                    الآية {formatAyahs(verse)} من {verse.surahName} مع تفسيرها
                </Link>
            </p>
            {hadeeth && (
                <p>
                    حديث اليوم:{" "}
                    <Link className={styles.link} href={hadeeth.path} prefetch={false}>{hadeeth.title}</Link>
                </p>
            )}
        </li>
    )
}
