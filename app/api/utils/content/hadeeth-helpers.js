// The hadiths are split into a few files, so a page loads only the file that has its hadith
const HADEETH_FILES_COUNT = 64

const getHadeethFile = (id) => id % HADEETH_FILES_COUNT

// Returns the category with all the categories under it
const getCategoryWithDescendants = (categories, categoryId) => {
    const ids = new Set([categoryId])
    const queue = [categoryId]

    while (queue.length > 0) {
        const parentId = queue.shift()
        categories.forEach(category => {
            if (category.parentId === parentId && !ids.has(category.id)) {
                ids.add(category.id)
                queue.push(category.id)
            }
        })
    }

    return ids
}

module.exports = { HADEETH_FILES_COUNT, getHadeethFile, getCategoryWithDescendants }
