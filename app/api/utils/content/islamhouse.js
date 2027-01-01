import { parsePage } from "./pagination"

// This key is public: IslamHouse publishes it in its documentation for all developers
const ISLAMHOUSE_API = "https://api3.islamhouse.com/v3/paV29H2gm56kvLPy/main"
const ITEMS_PER_PAGE = 12
const ONE_DAY = 60 * 60 * 24

const libraryTypes = [
    { key: "books", title: "الكتب" },
    { key: "articles", title: "المقالات" },
    { key: "audios", title: "الصوتيات" },
    { key: "videos", title: "المرئيات" },
    { key: "khotab", title: "الخطب" },
]

const getLibraryType = (key) => libraryTypes.find(type => type.key === key) || libraryTypes[0]

const isIslamHouseFile = (url) => {
    try {
        const { protocol, hostname } = new URL(url)
        return protocol === "https:" && (hostname === "islamhouse.com" || hostname.endsWith(".islamhouse.com"))
    } catch {
        return false
    }
}

const fetchLibraryPage = async ({ type, page, signal }) => {
    try {
        const response = await fetch(`${ISLAMHOUSE_API}/${type}/ar/ar/${page}/${ITEMS_PER_PAGE}/json`, {
            next: { revalidate: ONE_DAY },
            signal,
        })
        // A page after the last one is answered with HTML, which fails here as well
        const { data, links } = await response.json()

        return {
            currentPage: Number(links.current_page),
            pagesCount: Number(links.pages_number),
            items: data.map(({ id, title, description, prepared_by, attachments }) => ({
                id,
                title,
                description: description === title ? null : description,
                url: `https://islamhouse.com/ar/${type}/${id}`,
                authors: (prepared_by || []).map(author => author.title),
                files: (attachments || [])
                    .filter(({ url }) => isIslamHouseFile(url))
                    .map(({ url, size, extension_type }) => ({ url, size, extension: extension_type })),
            })),
        }
    } catch (error) {
        console.error("IslamHouse library error:", error)
        return null
    }
}

// Returns null when IslamHouse is unavailable, so the page can say so
const getLibraryItems = async ({ type, page }) => {
    const requestedPage = parsePage(page)
    // One time limit for all the requests below, so visitors never wait longer than this
    const signal = AbortSignal.timeout(8000)
    const library = await fetchLibraryPage({ type, page: requestedPage, signal })
    if (library || requestedPage === 1) {
        return library
    }

    // A page after the last one fails like an outage, so the first page tells them apart
    const firstPage = await fetchLibraryPage({ type, page: 1, signal })
    if (!firstPage || requestedPage <= firstPage.pagesCount) {
        return null
    }

    return firstPage.pagesCount > 1 ? fetchLibraryPage({ type, page: firstPage.pagesCount, signal }) : firstPage
}

export { libraryTypes, getLibraryType, getLibraryItems }
