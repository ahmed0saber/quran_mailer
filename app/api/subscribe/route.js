import { DEFAULT_LANGUAGE, isLanguage } from "../data/languages"
import { addSubscriber, getSubscriberByEmail } from "../utils/database/subscribers"
import { sendVerificationEmail } from "../utils/email/send"
import { generateRandomToken } from "../utils/helpers"

export async function POST(req) {
    const { email, language = DEFAULT_LANGUAGE } = await req.json()
    if (!isLanguage(language)) {
        return new Response('Unknown language', { status: 400 })
    }

    const subscriber = await getSubscriberByEmail(email)
    if (subscriber) {
        return new Response('', { status: 200 })
    }

    const verificationToken = generateRandomToken()
    await sendVerificationEmail({ email, verificationToken, origin: req.headers.get('origin') })
    await addSubscriber({ email, verificationToken, language })

    return new Response('', { status: 200 })
}
