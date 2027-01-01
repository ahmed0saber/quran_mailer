const paginate = ({ items, page, perPage }) => {
    const pagesCount = Math.max(1, Math.ceil(items.length / perPage))
    const currentPage = Math.min(parsePage(page), pagesCount)

    return {
        items: items.slice((currentPage - 1) * perPage, currentPage * perPage),
        currentPage,
        pagesCount,
    }
}

const parsePage = (page) => (/^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1)

module.exports = { paginate, parsePage }
