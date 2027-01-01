// Languages of the daily email. "translation" is the slug of a translation in content-sources.json;
// Arabic has none, so it gets the tafsir and the hadith instead.
const DEFAULT_LANGUAGE = "ar"

const languages = [
    {
        code: "ar",
        name: "العربية",
        direction: "rtl",
        translation: null,
        email: {
            subject: "آية اليوم من القرآن",
            verse: ({ surahName, ayahs }) => `الآية ${ayahs} من ${surahName}`,
            share: "شارك هذه الآية عبر المنصات التالية ولك أجرٌ على كل من يقرأها بإذن الله.",
            shareMore: "للمزيد قم بزيارة الرابط التالي:",
            fontHint: "قد لا يظهر خط الآية بشكل صحيح في بعض تطبيقات البريد، لذا يُفضَّل قراءتها على موقعنا",
            explanation: "تفسير الآية",
            readMore: "اقرأ الآية وتفسيرها على موقعنا",
            listen: "استمع إلى الآية على موقعنا",
            version: "الإصدار",
            partner: "أُتيح هذا المحتوى من خلال شريكنا",
            report: "أبلغنا عن خطأ",
            contact: "للتواصل معنا",
            contribute: "للمساهمة في إضافة الآيات أو تطوير هذه الخدمة",
            invite: "شارك رابط الاشتراك مع أحبائك ليتمكنوا من الاشتراك في هذه الخدمة",
            preferences: "تغيير لغة الرسائل",
            unsubscribe: "إلغاء الاشتراك",
        },
    },
    {
        code: "en",
        name: "English",
        direction: "ltr",
        translation: "english",
        email: {
            subject: "Daily Quran Verse",
            verse: ({ surah, surahName, ayahs }) => `Surah ${surah} (${surahName}), verse ${ayahs}`,
            share: "Share this verse with others:",
            shareMore: "Read more:",
            fontHint: "Some email apps may not display the Arabic text correctly, so it is better to read the verse on our website",
            explanation: "Translation of the meaning",
            readMore: "Read it on our website",
            listen: "Listen to the verse on our website",
            version: "version",
            partner: "This content is provided through our partner",
            report: "Report an error",
            contact: "Contact us",
            contribute: "Help us improve this service",
            invite: "Share the subscription link with your loved ones",
            preferences: "Change the email language",
            unsubscribe: "Unsubscribe",
        },
    },
    {
        code: "fr",
        name: "Français",
        direction: "ltr",
        translation: "french",
        email: {
            subject: "Verset quotidien du Coran",
            verse: ({ surah, surahName, ayahs }) => `Sourate ${surah} (${surahName}), verset ${ayahs}`,
            share: "Partagez ce verset :",
            shareMore: "En savoir plus :",
            fontHint: "Certaines messageries peuvent mal afficher le texte arabe : il est préférable de lire le verset sur notre site",
            explanation: "Traduction du sens",
            readMore: "Lire sur notre site",
            listen: "Écouter le verset sur notre site",
            version: "version",
            partner: "Ce contenu est fourni par l’intermédiaire de notre partenaire",
            report: "Signaler une erreur",
            contact: "Nous contacter",
            contribute: "Aidez-nous à améliorer ce service",
            invite: "Partagez le lien d’inscription avec vos proches",
            preferences: "Changer la langue des e-mails",
            unsubscribe: "Se désabonner",
        },
    },
    {
        code: "ur",
        name: "اردو",
        direction: "rtl",
        translation: "urdu",
        email: {
            subject: "روزانہ قرآنی آیت",
            verse: ({ surah, surahName, ayahs }) => `سورت ${surah} (${surahName})، آیت ${ayahs}`,
            share: "یہ آیت دوسروں کے ساتھ شیئر کریں:",
            shareMore: "مزید پڑھیں:",
            fontHint: "بعض ای میل ایپس میں عربی متن درست نظر نہیں آتا، اس لیے آیت ہماری ویب سائٹ پر پڑھنا بہتر ہے",
            explanation: "معانی کا ترجمہ",
            readMore: "ہماری ویب سائٹ پر پڑھیں",
            listen: "ہماری ویب سائٹ پر آیت سنیں",
            version: "ورژن",
            partner: "یہ مواد ہمارے شراکت دار کے ذریعے فراہم کیا گیا ہے:",
            report: "غلطی کی اطلاع دیں",
            contact: "ہم سے رابطہ کریں",
            contribute: "اس سروس کو بہتر بنانے میں ہماری مدد کریں",
            invite: "سبسکرپشن کا لنک اپنے عزیزوں کے ساتھ شیئر کریں",
            preferences: "ای میل کی زبان تبدیل کریں",
            unsubscribe: "سبسکرپشن ختم کریں",
        },
    },
]

const isLanguage = (code) => languages.some(language => language.code === code)

// Subscribers from before this option have no language, so they keep receiving Arabic
const getLanguage = (code) => languages.find(language => language.code === code) || languages[0]

module.exports = { DEFAULT_LANGUAGE, languages, isLanguage, getLanguage }
