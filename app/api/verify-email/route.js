import { getParamFromUrl } from "@/utils/url"
import { redirect } from 'next/navigation'
import { verifySubscriberByToken } from "../utils/database/subscribers"
import { renderStatusPage } from "../utils/status-page"

export const dynamic = 'force-dynamic'

export async function GET(req) {
    const token = getParamFromUrl({ param: 'token', url: req.url })

    if (!token) {
        return renderStatusPage({ title: 'تأكيد البريد الإلكتروني', message: 'رابط غير صالح.', status: 400 })
    }

    const result = await verifySubscriberByToken(token)

    if (!result) {
        return renderStatusPage({ title: 'تأكيد البريد الإلكتروني', message: 'هذا الرابط غير صالح أو استُخدم من قبل.', status: 404 })
    }

    redirect('/success')
}
