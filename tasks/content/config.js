/*
 * Content we import from QuranEnc.com and HadeethEnc.com.
 *
 * creditTo:
 *   "publisher" -> the text is credited to its publisher (as IslamHouse asked for these tafsirs)
 *   "quranenc"  -> the text is credited with "Source: QuranEnc.com"
 *
 * enabled: set to false while we wait for a permission. Disabled content is never imported or shown.
 * audioEnabled: the same, for the verse-by-verse audio of a translation.
 */
const QURANENC_CONTENT = [
    {
        key: "arabic_moyassar",
        slug: "moyassar",
        type: "tafsir",
        enabled: true,
        title: "التفسير الميسر",
        publisher: "مجمع الملك فهد لطباعة المصحف الشريف",
        creditTo: "publisher",
        language: "ar",
        languageName: "العربية",
        direction: "rtl",
    },
    {
        key: "arabic_yaseer",
        slug: "yaseer",
        type: "tafsir",
        enabled: true,
        title: "اليسير في التفسير",
        publisher: null,
        creditTo: "quranenc",
        language: "ar",
        languageName: "العربية",
        direction: "rtl",
    },
    {
        // Waiting for a reply from the Tafsir Center. To publish it: set enabled to true,
        // then run "npm run import:quranenc".
        key: "arabic_mokhtasar",
        slug: "mokhtasar",
        type: "tafsir",
        enabled: false,
        title: "المختصر في تفسير القرآن الكريم",
        publisher: "مركز تفسير للدراسات القرآنية",
        creditTo: "publisher",
        language: "ar",
        languageName: "العربية",
        direction: "rtl",
    },
    {
        key: "english_rwwad",
        slug: "english",
        type: "translation",
        enabled: true,
        title: "English Translation - Rowwad Translation Center",
        publisher: null,
        creditTo: "quranenc",
        language: "en",
        languageName: "الإنجليزية",
        direction: "ltr",
        // Waiting for IslamHouse to confirm that we may link to the audio files.
        audioEnabled: false,
        audioPath: "https://d.quranenc.com/data/audio/english_rwwad/",
    },
    {
        key: "french_rashid",
        slug: "french",
        type: "translation",
        enabled: true,
        title: "French Translation - Rachid Maach",
        publisher: null,
        creditTo: "quranenc",
        language: "fr",
        languageName: "الفرنسية",
        direction: "ltr",
        audioEnabled: false,
        audioPath: "https://d.quranenc.com/data/audio/french_rashid/",
    },
    {
        key: "urdu_junagarhi",
        slug: "urdu",
        type: "translation",
        enabled: true,
        title: "Urdu Translation - Muhammad Junagarhi",
        publisher: null,
        creditTo: "quranenc",
        language: "ur",
        languageName: "الأردية",
        direction: "rtl",
    },
]

const QURANENC_API = "https://quranenc.com/api/v1"
const HADEETHENC_DOWNLOAD = "https://hadeethenc.com/en/browse/download/ar/sqlite"

module.exports = { QURANENC_CONTENT, QURANENC_API, HADEETHENC_DOWNLOAD }
