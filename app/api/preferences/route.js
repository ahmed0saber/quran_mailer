import { redirect } from "next/navigation"
import { isLanguage } from "../data/languages"
import { setSubscriberLanguage } from "../utils/database/subscribers"
import { generatePreferencesToken } from "../utils/helpers"
import { renderStatusPage } from "../utils/status-page"

export const dynamic = 'force-dynamic'

export async function GET(request) {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    const language = searchParams.get('language')
    const token = searchParams.get('token')

    if (!email || !isLanguage(language) || token !== generatePreferencesToken({ email, language })) {
        return renderStatusPage({ title: 'لغة الرسائل', message: 'رابط غير صالح.', status: 400 })
    }

    const { matchedCount } = await setSubscriberLanguage({ email, language })
    if (matchedCount === 0) {
        return renderStatusPage({ title: 'لغة الرسائل', message: 'هذا البريد الإلكتروني غير مشترك.', status: 404 })
    }

    redirect('/preferences?saved=1')
}
