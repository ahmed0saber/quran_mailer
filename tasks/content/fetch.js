const HEADERS = { "User-Agent": "quran-mailer-import/1.0" }

const fetchWithRetry = async (url, attempts = 3) => {
    for (let attempt = 1; ; attempt++) {
        try {
            const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60000) })
            if (!response.ok) {
                throw new Error(`${url} responded with ${response.status}`)
            }
            return response
        } catch (error) {
            if (attempt >= attempts) {
                throw error
            }
            await new Promise(resolve => setTimeout(resolve, attempt * 1000))
        }
    }
}

const fetchJson = async (url) => (await fetchWithRetry(url)).json()

const fetchBuffer = async (url) => Buffer.from(await (await fetchWithRetry(url)).arrayBuffer())

module.exports = { fetchJson, fetchBuffer }
