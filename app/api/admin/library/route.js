import { getLibraryItems, getLibraryType } from "../../utils/content/islamhouse"

export const dynamic = 'force-dynamic'

export async function GET(req) {
    const { searchParams } = req.nextUrl
    const library = await getLibraryItems({
        type: getLibraryType(searchParams.get("type")).key,
        page: searchParams.get("page")
    })

    return library
        ? Response.json(library)
        : Response.json({ error: "تعذر تحميل المكتبة الآن" }, { status: 502 })
}
