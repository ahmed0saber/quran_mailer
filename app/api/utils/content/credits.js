const PARTNER_NAME = "IslamHouse.com"

const SOURCE_LABELS = {
    quranenc: "QuranEnc.com",
    hadeethenc: "HadeethEnc.com",
    islamhouse: "IslamHouse.com",
}

// Every text from our partner must be shown with this credit next to it, on pages and in emails.
// Texts that belong to another publisher are credited to that publisher, not to QuranEnc.
const getCredit = ({ type, title, version, publisher, creditTo, url }) => {
    const isPublisherCredit = creditTo === "publisher"
    const sourceName = isPublisherCredit ? publisher : SOURCE_LABELS[creditTo]

    if (!sourceName) {
        throw new Error(`Missing credit for ${title}`)
    }

    return {
        title,
        version: version || null,
        // IslamHouse asked for the exact words "Source: QuranEnc.com" beside translations
        sourceLabel: type === "translation" ? "Source" : isPublisherCredit ? "الناشر" : "المصدر",
        sourceName,
        url,
        partnerName: PARTNER_NAME,
    }
}

module.exports = { getCredit }
