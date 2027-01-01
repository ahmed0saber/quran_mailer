const { getAyahAudioUrl } = require("../content/audio")
const { getCredit } = require("../content/credits")
const { formatAyahs, groupAyahs } = require("../content/daily-selection")
const { escapeHtml } = require("../content/escape-html")
const recitation = require("../../data/recitation")
const {
    COLORS, SCRIPTURE_FONT, SMALL_STYLE, TEXT_FONT, TEXT_STYLE, TITLE_STYLE,
    renderButton, renderEmail, renderLink, renderSheet,
} = require("./layout")

// Our partner asked for the source to be inside the message, next to the text
const renderCredit = ({ source, reportRef, baseUrl, wording }) => {
    const { title, version, sourceLabel, sourceName, url, partnerName } = getCredit(source)

    return `
        <p style="${SMALL_STYLE}padding-top:16px;border-top:1px solid ${COLORS.gold};">
            <bdi>${escapeHtml(title)}</bdi>${version ? ` (${wording.version} <bdi>${escapeHtml(version)}</bdi>)` : ""}<br/>
            <bdi>${renderLink(url, `${sourceLabel}: ${sourceName}`, COLORS.muted)}</bdi><br/>
            ${escapeHtml(wording.partner)} ${renderLink(`${baseUrl}/partners`, partnerName, COLORS.muted)}
            · ${renderLink(`${baseUrl}/contact?ref=${encodeURIComponent(reportRef)}`, wording.report, COLORS.muted)}
        </p>`
}

const renderShareLinks = ({ text, url }) => {
    const shareText = encodeURIComponent(text)
    const platforms = [
        { name: "WhatsApp", href: `https://api.whatsapp.com/send?text=${shareText}` },
        { name: "Telegram", href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${shareText}` },
        { name: "X", href: `https://twitter.com/intent/tweet?text=${shareText}` },
    ]

    return platforms.map(({ name, href }) => renderLink(href, name)).join("&nbsp;&nbsp;·&nbsp;&nbsp;")
}

// Gmail and Outlook ignore our fonts, so the hint leads to the verse on the website
const renderVerse = ({ title, arabic, hint, url }) => `
    <tr><td align="center" bgcolor="${COLORS.indigo}" style="background-color:${COLORS.indigo};padding:0 14px 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${COLORS.gold};"><tr>
            <td align="center" style="padding:30px 22px 34px;">
                <p style="${TEXT_FONT}margin:0 0 14px;font-size:15px;line-height:1.8;color:${COLORS.silver};">${escapeHtml(title)}</p>
                <p lang="ar" dir="rtl" style="${SCRIPTURE_FONT}margin:0;font-size:31px;line-height:2.05;color:${COLORS.gold};">${escapeHtml(arabic)}</p>
                <p style="${SMALL_STYLE}margin-top:18px;color:${COLORS.silver};">${renderLink(url, hint, COLORS.silver)}</p>
            </td>
        </tr></table>
    </td></tr>`

const renderExplanation = ({ ayahs, language, direction }) => groupAyahs(ayahs).map((group, _, groups) => `
    <div lang="${language}" dir="${direction}">
        <p style="${TEXT_STYLE}">${groups.length > 1 ? `<strong>(${formatAyahs(group)})</strong> ` : ""}${escapeHtml(group.text)}</p>
        ${group.footnotes ? `<p style="${SMALL_STYLE}margin-bottom:16px;">${escapeHtml(group.footnotes)}</p>` : ""}
    </div>`).join("")

const renderHadeeth = ({ hadeeth, baseUrl, wording }) => renderSheet(`
    <h2 style="${TITLE_STYLE}">حديث اليوم</h2>
    <p style="${SCRIPTURE_FONT}margin:0 0 18px;font-size:24px;line-height:2;color:${COLORS.ink};">${escapeHtml(hadeeth.hadeeth)}</p>
    <p style="${TEXT_STYLE}"><strong>الدرجة:</strong> ${escapeHtml(hadeeth.grade)}<br/><strong>التخريج:</strong> ${escapeHtml(hadeeth.attribution)}</p>
    ${renderButton(baseUrl + hadeeth.path, "اقرأ شرح الحديث وفوائده")}
    ${renderCredit({ source: hadeeth.source, reportRef: hadeeth.path, baseUrl, wording })}`)

const buildDailyEmail = ({ language, verse, hadeeth, baseUrl }) => {
    const wording = language.email
    const { surah, surahName, ayahs, source, path } = verse
    const title = wording.verse({ surah, surahName, ayahs: formatAyahs(verse) })
    const arabic = ayahs.map(({ arabic, number }) => (ayahs.length > 1 ? `${arabic} ﴿${number}﴾` : arabic)).join(" ")
    const verseUrl = baseUrl + path
    const hasRecitation = getAyahAudioUrl({ source: recitation, surah, ayah: verse.from }) !== null
    const footerLinks = [
        [`${baseUrl}/preferences`, wording.preferences],
        [`${baseUrl}/contact`, wording.contact],
        [`${baseUrl}/subscribe`, wording.invite],
        ["https://github.com/ahmed0saber/quran_mailer", wording.contribute],
        [`${baseUrl}/unsubscribe`, wording.unsubscribe],
    ]

    const html = renderEmail({
        lang: language.code,
        direction: language.direction,
        title: wording.subject,
        preview: arabic,
        baseUrl,
        opening: renderVerse({ title, arabic, hint: wording.fontHint, url: verseUrl }),
        rows: [
            renderSheet(`
                <h2 style="${TITLE_STYLE}">${escapeHtml(wording.explanation)}</h2>
                ${renderExplanation({ ayahs, language: source.language, direction: source.direction })}
                ${renderButton(verseUrl, wording.readMore)}
                ${hasRecitation ? `<p style="${TEXT_STYLE}">${renderLink(`${baseUrl}/tafsir/moyassar/${surah}/${verse.from}`, wording.listen)}</p>` : ""}
                ${renderCredit({ source, reportRef: path, baseUrl, wording })}`),
            hadeeth ? renderHadeeth({ hadeeth, baseUrl, wording }) : "",
            renderSheet(`
                <p style="${TEXT_STYLE}margin-bottom:8px;">${escapeHtml(wording.share)}</p>
                <p style="${TEXT_STYLE}margin-bottom:0;font-weight:600;">${renderShareLinks({ text: `${title}\n{ ${arabic} }\n\n${wording.shareMore}\n${verseUrl}`, url: verseUrl })}</p>`),
        ].join(""),
        footer: footerLinks.map(([href, text]) => `<p style="${SMALL_STYLE}">${renderLink(href, text, COLORS.muted)}</p>`).join(""),
    })

    return { subject: wording.subject, html }
}

module.exports = { buildDailyEmail }
