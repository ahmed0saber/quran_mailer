import { escapeHtml } from "../content/escape-html"
import { generateHmacToken, generatePreferencesToken } from "../helpers"
import { buildDailyEmail } from "./daily-template"
import { COLORS, SMALL_STYLE, TEXT_STYLE, TITLE_STYLE, getBaseUrl, renderActionEmail, renderEmail, renderLink, renderSheet } from "./layout"
import { generateEmailVerificationLink, sendEmail } from "./utils"

const sendContactEmail = async ({ username, email, message } = {}) => {
    const html = renderEmail({
        title: "رسالة من نموذج التواصل",
        preview: message,
        rows: renderSheet(`
            <h1 style="${TITLE_STYLE}">رسالة من ${escapeHtml(username)}</h1>
            <p style="${TEXT_STYLE}"><bdi>${escapeHtml(email)}</bdi></p>
            <p style="${TEXT_STYLE}margin-bottom:0;padding-top:16px;border-top:1px solid ${COLORS.rule};">${escapeHtml(message)}</p>`)
    })

    return sendEmail({ subject: "Contact US", html })
}

const sendVerificationEmail = async ({ email, verificationToken, origin } = {}) => {
    const html = renderActionEmail({
        title: "خطوة واحدة وتصلك الآيات",
        text: "مرحبًا بك. أكّد عنوان بريدك الإلكتروني لتبدأ في استقبال الرسالة اليومية.",
        buttonUrl: generateEmailVerificationLink({ token: verificationToken, origin }),
        buttonText: "تأكيد البريد الإلكتروني",
        note: "إذا لم تقم بالتسجيل في هذه الخدمة، يمكنك تجاهل هذا البريد الإلكتروني بأمان."
    })

    return sendEmail({ to: email, subject: "Email Verification", html })
}

// Sends one email to the subscribers of one language
const sendDailyEmail = async ({ subscribers, language, verse, hadeeth } = {}) => {
    const { subject, html } = buildDailyEmail({ language, verse, hadeeth, baseUrl: getBaseUrl() })
    const bcc = subscribers.map(s => s.email).join(', ')

    return sendEmail({ bcc, subject, html })
}

const sendPreferencesEmail = async ({ email, language } = {}) => {
    const token = generatePreferencesToken({ email, language: language.code })
    const html = renderActionEmail({
        title: "تغيير لغة الرسائل",
        text: `لقد تلقينا طلباً لتغيير لغة رسائلك اليومية إلى ${language.name}.`,
        buttonUrl: `${getBaseUrl()}/api/preferences?${new URLSearchParams({ email, language: language.code, token })}`,
        buttonText: "تأكيد تغيير اللغة / Confirm",
        note: "إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة بأمان ولن يتغير شيء."
    })

    return sendEmail({ to: email, subject: "تغيير لغة الرسائل - خدمة رسائل القرآن", html })
}

const sendUnsubscribeEmail = async ({ email } = {}) => {
    const html = renderActionEmail({
        title: "إلغاء الاشتراك",
        text: "لقد تلقينا طلباً لإلغاء اشتراكك في الرسالة اليومية. إذا أكدت الإلغاء، فلن تتلقى أي رسائل أخرى منا.",
        buttonUrl: `${getBaseUrl()}/api/unsubscribe?email=${encodeURIComponent(email)}&token=${generateHmacToken(email)}`,
        buttonText: "تأكيد إلغاء الاشتراك",
        note: "إذا لم تطلب إلغاء الاشتراك، يمكنك تجاهل هذه الرسالة بأمان وستستمر في تلقي رسائلنا."
    })

    return sendEmail({ to: email, subject: "تأكيد إلغاء الاشتراك - خدمة رسائل القرآن", html })
}

const sendBroadcastEmail = async ({ subject, message, subscribers } = {}) => {
    const bcc = subscribers.map(s => s.email).join(', ')
    const formattedMessage = message.replace(/\n/g, '<br/>')

    const html = renderEmail({
        title: subject,
        rows: renderSheet(`
            <h1 style="${TITLE_STYLE}font-size:26px;">${escapeHtml(subject)}</h1>
            <div style="${TEXT_STYLE}margin-bottom:0;">${formattedMessage}</div>`),
        footer: `<p style="${SMALL_STYLE}">${renderLink(`${getBaseUrl()}/unsubscribe`, "إلغاء الاشتراك", COLORS.muted)}</p>`
    })

    return sendEmail({ bcc, subject, html })
}

export { sendContactEmail, sendVerificationEmail, sendDailyEmail, sendPreferencesEmail, sendUnsubscribeEmail, sendBroadcastEmail }
