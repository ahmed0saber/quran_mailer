const { getAyahAudioUrl } = require("../content/audio")
const { getCredit } = require("../content/credits")
const { formatAyahs, groupAyahs } = require("../content/daily-selection")
const { escapeHtml } = require("../content/escape-html")
const recitation = require("../../data/recitation")

const TITLE_STYLE = "color:#323232;width:fit-content;border-bottom:2px solid #323232;"
const TEXT_STYLE = "color:#323232;font-size:18px;line-height:1.8;margin:12px 0;"
const SMALL_STYLE = "color:#555;font-size:14px;line-height:1.8;margin:12px 0;"
const ARABIC_FONT = "font-family:Amiri,'Traditional Arabic','Scheherazade New',serif;"

const link = (href, text) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`

// Our partner asked for the source to be inside the message, next to the text
const renderCredit = ({ source, reportRef, baseUrl, wording }) => {
    const { title, version, sourceLabel, sourceName, url, partnerName } = getCredit(source)

    return `
        <p style="${SMALL_STYLE}">
            <bdi>${escapeHtml(title)}</bdi>${version ? ` (${wording.version} <bdi>${escapeHtml(version)}</bdi>)` : ""}<br/>
            <bdi>${link(url, `${sourceLabel}: ${sourceName}`)}</bdi><br/>
            ${escapeHtml(wording.partner)} ${link(`${baseUrl}/partners`, partnerName)}
            · ${link(`${baseUrl}/contact?ref=${encodeURIComponent(reportRef)}`, wording.report)}
        </p>`
}

const renderShareLinks = ({ text, url }) => {
    const shareText = encodeURIComponent(text)
    const platforms = [
        { cid: "01", name: "WhatsApp", href: `https://api.whatsapp.com/send?text=${shareText}` },
        { cid: "02", name: "Telegram", href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${shareText}` },
        { cid: "03", name: "Twitter", href: `https://twitter.com/intent/tweet?text=${shareText}` },
    ]

    return platforms.map(({ cid, name, href }) => `
        <a target="_blank" href="${escapeHtml(href)}" title="Share on ${name}"><img src="cid:${cid}" alt="${name}" width="48" height="48"/></a>`).join("")
}

const renderExplanation = ({ ayahs, language, direction }) => groupAyahs(ayahs).map((group, _, groups) => `
    <div lang="${language}" dir="${direction}">
        <p style="${TEXT_STYLE}">${groups.length > 1 ? `<strong>(${formatAyahs(group)})</strong> ` : ""}${escapeHtml(group.text)}</p>
        ${group.footnotes ? `<p style="${SMALL_STYLE}">${escapeHtml(group.footnotes)}</p>` : ""}
    </div>`).join("")

const renderHadeeth = ({ hadeeth, baseUrl, wording }) => `
    <h2 style="${TITLE_STYLE}">حديث اليوم</h2>
    <p style="${TEXT_STYLE}">${escapeHtml(hadeeth.hadeeth)}</p>
    <p style="${TEXT_STYLE}">الدرجة: ${escapeHtml(hadeeth.grade)}<br/>التخريج: ${escapeHtml(hadeeth.attribution)}</p>
    <p style="${TEXT_STYLE}">${link(baseUrl + hadeeth.path, "اقرأ شرح الحديث وفوائده")}</p>
    ${renderCredit({ source: hadeeth.source, reportRef: hadeeth.path, baseUrl, wording })}`

const buildDailyEmail = ({ language, verse, hadeeth, baseUrl }) => {
    const wording = language.email
    const { surah, surahName, ayahs, source, path } = verse
    const title = wording.verse({ surah, surahName, ayahs: formatAyahs(verse) })
    const arabic = ayahs.map(({ arabic, number }) => (ayahs.length > 1 ? `${arabic} ﴿${number}﴾` : arabic)).join(" ")
    const verseUrl = baseUrl + path
    const hasRecitation = getAyahAudioUrl({ source: recitation, surah, ayah: verse.from }) !== null

    const html = `
        <div lang="${language.code}" dir="${language.direction}" style="background-color:#F7F7F7;padding:12px;font-family:system-ui,sans-serif;">
            <h2 style="${TITLE_STYLE}">${escapeHtml(title)}</h2>
            <div style="padding:2px;border:2px solid #28a745;border-radius:4px;">
                <p lang="ar" dir="rtl" style="background-color:#28a745;color:#F7F7F7;padding:12px;font-size:22px;line-height:2;border-radius:4px;margin:0;${ARABIC_FONT}">${escapeHtml(arabic)}</p>
            </div>
            <p style="${TEXT_STYLE}">${escapeHtml(wording.share)}</p>
            <div>${renderShareLinks({ text: `${title}\n{ ${arabic} }\n\n${wording.shareMore}\n${verseUrl}`, url: verseUrl })}</div>
            <h2 style="${TITLE_STYLE}">${escapeHtml(wording.explanation)}</h2>
            ${renderExplanation({ ayahs, language: source.language, direction: source.direction })}
            <p style="${TEXT_STYLE}">${link(verseUrl, wording.readMore)}</p>
            ${hasRecitation ? `<p style="${TEXT_STYLE}">${link(`${baseUrl}/tafsir/moyassar/${surah}/${verse.from}`, wording.listen)}</p>` : ""}
            ${renderCredit({ source, reportRef: path, baseUrl, wording })}
            ${hadeeth ? renderHadeeth({ hadeeth, baseUrl, wording }) : ""}
            <hr style="border:none;border-top:1px solid #ccc;margin:24px 0;"/>
            <p style="${SMALL_STYLE}">
                ${link(`${baseUrl}/contact`, wording.contact)}<br/>
                ${link("https://github.com/ahmed0saber/quran_mailer", wording.contribute)}<br/>
                ${link(`${baseUrl}/subscribe`, wording.invite)}<br/>
                ${link(`${baseUrl}/preferences`, wording.preferences)}<br/>
                ${link(`${baseUrl}/unsubscribe`, wording.unsubscribe)}
            </p>
        </div>`

    return { subject: wording.subject, html }
}

module.exports = { buildDailyEmail }
