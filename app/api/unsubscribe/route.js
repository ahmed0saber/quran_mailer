import { removeSubscriber } from "../utils/database/subscribers"
import { generateHmacToken } from "../utils/helpers"
import { renderStatusPage } from "../utils/status-page"

export async function GET(request) {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    const token = searchParams.get('token')

    if (!email || !token) {
        return renderStatusPage({ title: 'إلغاء الاشتراك', message: 'رابط غير صالح.', status: 400 })
    }

    const expectedToken = generateHmacToken(email)

    if (token !== expectedToken) {
        return renderStatusPage({ title: 'إلغاء الاشتراك', message: 'رابط غير مصرح به.', status: 401 })
    }

    await removeSubscriber(email)

    return renderStatusPage({ title: 'إلغاء الاشتراك', message: 'لقد تم إلغاء اشتراكك بنجاح.', status: 200 })
}
