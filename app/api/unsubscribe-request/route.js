import { getSubscriberByEmail } from "../utils/database/subscribers"
import { sendUnsubscribeEmail } from "../utils/email/send"

export const dynamic = 'force-dynamic'

export async function POST(req) {
    try {
        const { email } = await req.json()

        if (!email) {
            return new Response(
                JSON.stringify({ error: "البريد الإلكتروني مطلوب" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            )
        }

        const subscriber = await getSubscriberByEmail(email)

        if (!subscriber || !subscriber.isValid) {
            // Return 200 even if not found to prevent email enumeration attacks
            return new Response(
                JSON.stringify({ message: "إذا كان البريد الإلكتروني مسجلاً وموثقاً، فستتلقى رسالة لإلغاء الاشتراك قريباً" }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            )
        }

        await sendUnsubscribeEmail({ email })

        return new Response(
            JSON.stringify({ message: "تم إرسال رابط إلغاء الاشتراك إلى بريدك الإلكتروني" }),
            { status: 200, headers: { "Content-Type": "application/json" } }
        )
    } catch (error) {
        console.error("Unsubscribe request API error:", error)
        return new Response(
            JSON.stringify({ error: "حدث خطأ داخلي في الخادم" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        )
    }
}
