import contentSources from "../../data/content-sources.json"
import { getCategoryWithDescendants, getHadeethFile } from "./hadeeth-helpers"
import { normalizeForSearch } from "./normalize"
import { paginate } from "./pagination"

const HADEETHS_PER_PAGE = 20

const hadeethSource = contentSources.hadeethenc

const loadIndex = async () => (await import("../../data/hadeethenc/index.json")).default

const getId = (value) => (/^[1-9]\d{0,7}$/.test(value) ? Number(value) : null)

const withCounts = ({ categories, hadeeths }, list) => list.map(category => {
    const ids = getCategoryWithDescendants(categories, category.id)

    return { ...category, count: hadeeths.filter(hadeeth => hadeeth.categories.some(id => ids.has(id))).length }
})

const getMainCategories = async () => {
    const index = await loadIndex()

    return withCounts(index, index.categories.filter(({ parentId }) => parentId === null))
}

const getCategory = async ({ id: value, page }) => {
    const index = await loadIndex()
    const category = index.categories.find(({ id }) => id === getId(value))
    if (!category) {
        return null
    }

    const ids = getCategoryWithDescendants(index.categories, category.id)

    return {
        ...category,
        parent: index.categories.find(({ id }) => id === category.parentId) || null,
        children: withCounts(index, index.categories.filter(({ parentId }) => parentId === category.id)).filter(({ count }) => count > 0),
        ...paginate({
            items: index.hadeeths.filter(hadeeth => hadeeth.categories.some(id => ids.has(id))),
            page,
            perPage: HADEETHS_PER_PAGE,
        }),
    }
}

const searchHadeeths = async ({ query, page }) => {
    const words = normalizeForSearch(query).split(" ").filter(Boolean)
    const { hadeeths } = await loadIndex()
    const results = words.length > 0 ? hadeeths.filter(({ search }) => words.every(word => search.includes(word))) : []

    return { total: results.length, ...paginate({ items: results, page, perPage: HADEETHS_PER_PAGE }) }
}

const getHadeeth = async (value) => {
    const id = getId(value)
    const { categories, hadeeths } = await loadIndex()
    if (!hadeeths.some(hadeeth => hadeeth.id === id)) {
        return null
    }

    // Do not destructure this import: webpack would then remove the texts from the production build
    const hadeethsModule = await import(`../../data/hadeethenc/items/${getHadeethFile(id)}.json`)
    const hadeeth = hadeethsModule.default[id]
    if (!hadeeth) {
        throw new Error(`The text of hadith ${id} is missing`)
    }

    return { ...hadeeth, categories: categories.filter(category => hadeeth.categories.includes(category.id)) }
}

export { hadeethSource, getMainCategories, getCategory, searchHadeeths, getHadeeth }
