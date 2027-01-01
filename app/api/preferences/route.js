import { redirect } from "next/navigation"
import { isLanguage } from "../data/languages"
import { setSubscriberLanguage } from "../utils/database/subscribers"
import { generatePreferencesToken } from "../utils/helpers"

export const dynamic = 'force-dynamic'

export async function GET(request) {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    const language = searchParams.get('language')
    const token = searchParams.get('token')

    if (!email || !isLanguage(language) || token !== generatePreferencesToken({ email, language })) {
        return new Response('رابط غير صالح.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    }

    const { matchedCount } = await setSubscriberLanguage({ email, language })
    if (matchedCount === 0) {
        return new Response('هذا البريد الإلكتروني غير مشترك.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    }

    redirect('/preferences?saved=1')
}
