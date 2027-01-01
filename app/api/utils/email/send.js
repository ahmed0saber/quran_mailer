import { escapeHtml } from "../content/escape-html"
import { generatePreferencesToken } from "../helpers"
import { buildDailyEmail } from "./daily-template"
import { generateEmailVerificationLink, sendEmail } from "./utils"

const sendContactEmail = async ({ username, email, message } = {}) => {
    const html = `
        <div style="font-family:system-ui;">
            <p>Username: ${escapeHtml(username)}</p>
            <p>Email: ${escapeHtml(email)}</p>
            <p>Message: ${escapeHtml(message)}</p>
        </div>
    `

    return sendEmail({ subject: "Contact US", html })
}

const sendVerificationEmail = async ({ email, verificationToken, origin } = {}) => {
    const verificationLink = generateEmailVerificationLink({
        token: verificationToken,
        origin
    })

    const html = `
        <div dir="rtl" style="font-family:system-ui;">
            <h1>مرحبًا بك في خدمة إرسال الآيات القرآنية يوميا!</h1>
            <p>للبدء، يرجى تأكيد عنوان بريدك الإلكتروني عن طريق النقر على الزر أدناه:</p>
            <a href="${verificationLink}">تأكيد البريد الإلكتروني</a>
            <p>إذا لم يعمل الزر، يرجى نسخ ولصق الرابط التالي في متصفحك:</p>
            <p><a href="${verificationLink}">${verificationLink}</a></p>
            <p>إذا لم تقم بالتسجيل في هذه الخدمة، يمكنك تجاهل هذا البريد الإلكتروني بأمان.</p>
        </div>
    `

    return sendEmail({ to: email, subject: "Email Verification", html })
}

const SHARE_ICONS = ["whatsapp", "telegram", "twitter"].map((name, index) => ({
    filename: `${name}.png`,
    path: `https://ahmed0saber.github.io/fonts/social-icons/${name}.png`,
    cid: `0${index + 1}`
}))

// Sends one email to the subscribers of one language
const sendDailyEmail = async ({ subscribers, language, verse, hadeeth } = {}) => {
    const baseUrl = process.env.APP_URL || 'https://quran-mailer.vercel.app'
    const { subject, html } = buildDailyEmail({ language, verse, hadeeth, baseUrl })
    const bcc = subscribers.map(s => s.email).join(', ')

    return sendEmail({ bcc, subject, html, attachments: SHARE_ICONS })
}

const sendPreferencesEmail = async ({ email, language } = {}) => {
    const baseUrl = process.env.APP_URL || 'https://quran-mailer.vercel.app'
    const params = new URLSearchParams({ email, language: language.code, token: generatePreferencesToken({ email, language: language.code }) })
    const preferencesLink = escapeHtml(`${baseUrl}/api/preferences?${params}`)

    const html = `
        <div dir="rtl" style="font-family:system-ui;background-color:#F7F7F7;padding:20px;">
            <h2 style="color:#323232;">تغيير لغة الرسائل</h2>
            <p style="font-size:16px;color:#333;">
                لقد تلقينا طلباً لتغيير لغة رسائلك اليومية إلى <bdi>${language.name}</bdi>. للتأكيد، اضغط على الرابط أدناه:
            </p>
            <p><a href="${preferencesLink}">تأكيد تغيير اللغة / Confirm</a></p>
            <p style="font-size:14px;color:#666;">
                إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة بأمان ولن يتغير شيء.
            </p>
        </div>
    `

    return sendEmail({ to: email, subject: "تغيير لغة الرسائل - خدمة رسائل القرآن", html })
}

const sendBroadcastEmail = async ({ subject, message, subscribers } = {}) => {
    const baseUrl = process.env.APP_URL || 'https://quran-mailer.vercel.app'
    const unsubscribeLink = `${baseUrl}/unsubscribe`
    const bcc = subscribers.map(s => s.email).join(', ')
    const formattedMessage = message.replace(/\n/g, '<br/>')

    const html = `
        <div dir="rtl" style="background-color:#F7F7F7;padding:12px;font-family:system-ui;">
            <div style="background-color:#ffffff;padding:24px;border-radius:4px;border:1px solid #e0e0e0;">
                <p
                    style="color:#323232;
                    font-size:18px;
                    margin:0;
                    line-height:1.6;"
                >
                    ${formattedMessage}
                </p>
            </div>
            <div>
                <p style="margin-top:24px;font-size:12px;color:#666;">
                    إذا كنت لا ترغب في تلقي هذه الرسائل بعد الآن، يمكنك 
                    <a href="${unsubscribeLink}" style="color:#666;text-decoration:underline;">
                        إلغاء الاشتراك من هنا
                    </a>.
                </p>
            </div>
        </div>
    `

    return sendEmail({ bcc, subject, html })
}

export { sendContactEmail, sendVerificationEmail, sendDailyEmail, sendPreferencesEmail, sendBroadcastEmail }
