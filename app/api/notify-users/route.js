import { getLanguage, languages } from "../data/languages"
import { getVerseKey } from "../utils/content/daily-selection"
import { getMessageContent, getTodayMessage } from "../utils/content/get-daily-content"
import { markDailyMessageAsSent, saveFailedLanguages } from "../utils/database/daily-messages"
import { getSubscribers } from "../utils/database/subscribers"
import { logToConsole, logToDatabase } from "../utils/loggers"
import { sendDailyEmail } from "../utils/email/send"
import { startMeasuringTime } from "../utils/measure-time"

export const maxDuration = 10
export const dynamic = 'force-dynamic'

export async function GET(request) {
    const getTimeTaken = startMeasuringTime()

    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response('Unauthorized', { status: 401 })
    }

    const subscribers = await getSubscribers()
    const getSubscribersTimeTaken = getTimeTaken()

    const message = await getTodayMessage()
    // After a partial failure, only the languages that failed are sent again
    const languagesToSend = message.sentAt && message.failedLanguages?.length > 0
        ? languages.filter(({ code }) => message.failedLanguages.includes(code))
        : languages
    const groups = languagesToSend
        .map(language => ({ language, subscribers: subscribers.filter(s => getLanguage(s.language) === language) }))
        .filter(group => group.subscribers.length > 0)

    // One email per language. If one fails, the others are still sent.
    const results = await Promise.allSettled(groups.map(async (group) => {
        const content = await getMessageContent({ message, translation: group.language.translation })
        return sendDailyEmail({ ...group, ...content })
    }))
    const failedLanguages = groups.filter((_, index) => results[index].status === "rejected").map(({ language }) => language.code)
    const isSent = failedLanguages.length < groups.length
    results.filter(({ status }) => status === "rejected").forEach(({ reason }) => console.error("Daily email error:", reason))

    if (isSent) {
        await markDailyMessageAsSent(message._id)
    }
    await saveFailedLanguages({ date: message._id, failedLanguages })

    const totalTimeTaken = getTimeTaken()
    const sendEmailsTimeTaken = totalTimeTaken - getSubscribersTimeTaken

    const detailsToBeLogged = {
        level: failedLanguages.length > 0 ? "error" : "INFO",
        message: failedLanguages.length > 0
            ? `Failed to notify the users of these languages: ${failedLanguages.join(", ")}`
            : "All users have been notified successfully",
        verse: getVerseKey(message.verse),
        hadeethId: message.hadeethId,
        getSubscribersTimeTaken: `${getSubscribersTimeTaken}ms`,
        sendEmailsTimeTaken: `${sendEmailsTimeTaken}ms`,
        totalTimeTaken: `${totalTimeTaken}ms`,
        service: "NotifyUsers",
        subscribersCount: subscribers.length,
    }
    await logToDatabase(detailsToBeLogged)
    logToConsole(detailsToBeLogged)

    return Response.json({ failedLanguages }, { status: isSent || groups.length === 0 ? 200 : 500 })
}
