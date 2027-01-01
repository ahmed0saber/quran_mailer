import { getLanguage, isLanguage } from "../data/languages"
import { getSubscriberByEmail } from "../utils/database/subscribers"
import { sendPreferencesEmail } from "../utils/email/send"

export const dynamic = 'force-dynamic'

export async function POST(req) {
    try {
        const { email, language } = await req.json()

        if (typeof email !== "string" || !email || !isLanguage(language)) {
            return Response.json({ error: "البريد الإلكتروني واللغة مطلوبان" }, { status: 400 })
        }

        const subscriber = await getSubscriberByEmail(email)
        if (subscriber?.isValid) {
            await sendPreferencesEmail({ email, language: getLanguage(language) })
        }

        // The answer is the same for unknown emails, so it does not reveal who is subscribed
        return Response.json({ message: "إذا كان البريد الإلكتروني مسجلاً وموثقاً، فستتلقى رسالة لتأكيد تغيير اللغة" })
    } catch (error) {
        console.error("Preferences request API error:", error)
        return Response.json({ error: "حدث خطأ داخلي في الخادم" }, { status: 500 })
    }
}
