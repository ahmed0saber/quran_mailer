export const ISLAMHOUSE_SOURCE = {
    type: "library",
    title: "مكتبة IslamHouse",
    creditTo: "islamhouse",
    url: "https://islamhouse.com/ar/main",
}

const partners = [
    {
        name: "IslamHouse.com",
        organization: "جمعية خدمة المحتوى الإسلامي باللغات",
        url: "https://islamhouse.com/ar/main",
        organizationUrl: "https://islamiccontent.org",
        description: "يتيح لنا شريكنا محتواه مجانًا من خلال مشاريعه التالية، وهو ما نعرضه فى أقسام هذا الموقع.",
        projects: [
            {
                name: "QuranEnc.com",
                url: "https://quranenc.com/ar/home",
                description: "ترجمات معاني القرآن الكريم وتفاسيره.",
                usedIn: [
                    { title: "التفسير", href: "/tafsir" },
                    { title: "ترجمات المعاني", href: "/translations" },
                    { title: "قارئ القرآن", href: "/" },
                    { title: "الرسالة اليومية", href: "/archive" },
                ],
            },
            {
                name: "HadeethEnc.com",
                url: "https://hadeethenc.com/ar/home",
                description: "الأحاديث النبوية مع درجتها وشرحها وفوائدها.",
                usedIn: [{ title: "الأحاديث", href: "/hadith" }, { title: "الرسالة اليومية", href: "/archive" }],
            },
            {
                name: "IslamHouse.com",
                url: "https://islamhouse.com/ar/main",
                description: "كتب ومقالات وصوتيات ومرئيات وخطب.",
                usedIn: [{ title: "المكتبة", href: "/library" }],
            },
        ],
    },
]

export default partners
