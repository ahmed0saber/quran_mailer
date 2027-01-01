const { escapeHtml } = require("../content/escape-html")

// Email clients support little CSS, so the design uses tables and inline styles.
// As on the website, gold lettering is only for the text of the Quran.
const COLORS = {
    indigo: "#101b45",
    gold: "#d9b45f",
    goldPale: "#f1dfae",
    ivory: "#f6f3ea",
    silver: "#b9c3da",
    paper: "#eef1f8",
    sheet: "#ffffff",
    ink: "#141d3c",
    muted: "#535f7e",
    rule: "#d5dae8",
}

// The same fonts as on the website, loaded from Google Fonts because devices rarely have them.
// Apple Mail and Thunderbird load them. Gmail and Outlook ignore web fonts and use the fallbacks below.
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Amiri&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap"
const TEXT_FONT = "font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,Arial,sans-serif;"
const SCRIPTURE_FONT = "font-family:Amiri,'Traditional Arabic','Scheherazade New','Geeza Pro','Times New Roman',serif;"

const TITLE_STYLE = `${TEXT_FONT}margin:0 0 14px;font-size:22px;line-height:1.6;font-weight:600;color:${COLORS.ink};`
const TEXT_STYLE = `${TEXT_FONT}margin:0 0 16px;font-size:17px;line-height:1.9;color:${COLORS.ink};`
const SMALL_STYLE = `${TEXT_FONT}margin:0;font-size:14px;line-height:1.9;color:${COLORS.muted};`

const getBaseUrl = () => process.env.APP_URL || "https://quran-mailer.vercel.app"

const renderLink = (href, text, color = COLORS.ink) => (
    `<a href="${escapeHtml(href)}" style="color:${color};text-decoration:underline;">${escapeHtml(text)}</a>`
)

const renderButton = (href, text) => `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr>
        <td bgcolor="${COLORS.indigo}" style="background-color:${COLORS.indigo};border-radius:2px;">
            <a href="${escapeHtml(href)}" style="${TEXT_FONT}display:inline-block;padding:13px 30px;font-size:16px;font-weight:600;color:${COLORS.ivory};text-decoration:none;">${escapeHtml(text)}</a>
        </td>
    </tr></table>`

// A white part of the message
const renderSheet = (content) => `
    <tr><td bgcolor="${COLORS.sheet}" style="background-color:${COLORS.sheet};padding:34px 32px;border-bottom:1px solid ${COLORS.rule};">${content}</td></tr>`

// "rows" and "opening" are table rows; "opening" continues the indigo top of the message.
// "preview" is the line that inboxes show after the subject.
const renderEmail = ({ lang = "ar", direction = "rtl", title, preview = "", opening = "", rows, footer = "", baseUrl = getBaseUrl() }) => `<!DOCTYPE html>
<html lang="${lang}" dir="${direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${escapeHtml(title)}</title>
<!--[if !mso]><!-->
<link rel="stylesheet" href="${escapeHtml(FONTS_URL)}">
<!--<![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${COLORS.paper};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.paper}" style="background-color:${COLORS.paper};"><tr><td align="center" style="padding:0 0 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="${direction}" style="max-width:640px;">
    <tr><td align="center" bgcolor="${COLORS.indigo}" style="background-color:${COLORS.indigo};padding:34px 24px 22px;">
        <a href="${escapeHtml(baseUrl)}" style="${TEXT_FONT}font-size:17px;font-weight:600;color:${COLORS.ivory};text-decoration:none;">
            <img src="${escapeHtml(baseUrl)}/email/rosette.png" width="56" height="56" alt="" style="display:block;margin:0 auto 10px;border:0;"/>
            <span lang="ar" dir="rtl">ذكرني بالقرآن</span>
        </a>
    </td></tr>
    ${opening}
    ${rows}
    ${footer && `<tr><td align="center" style="padding:28px 24px 0;">${footer}</td></tr>`}
</table>
</td></tr></table>
</body>
</html>`

// A short message with one action, such as confirming an address
const renderActionEmail = ({ title, text, buttonUrl, buttonText, note }) => renderEmail({
    title,
    preview: text,
    rows: renderSheet(`
        <h1 style="${TITLE_STYLE}font-size:26px;">${escapeHtml(title)}</h1>
        <p style="${TEXT_STYLE}margin-bottom:24px;">${escapeHtml(text)}</p>
        ${renderButton(buttonUrl, buttonText)}
        <p style="${SMALL_STYLE}">إذا لم يعمل الزر، فانسخ الرابط التالي والصقه في متصفحك:</p>
        <p dir="ltr" style="${SMALL_STYLE}margin-bottom:20px;word-break:break-all;text-align:left;">${renderLink(buttonUrl, buttonUrl, COLORS.muted)}</p>
        <p style="${SMALL_STYLE}">${escapeHtml(note)}</p>`),
})

module.exports = {
    COLORS, SCRIPTURE_FONT, SMALL_STYLE, TEXT_FONT, TEXT_STYLE, TITLE_STYLE,
    getBaseUrl, renderActionEmail, renderButton, renderEmail, renderLink, renderSheet,
}
