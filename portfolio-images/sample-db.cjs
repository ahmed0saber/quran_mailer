// Replaces the MongoDB driver with a small in-memory one, filled with made-up data.
// serve.mjs preloads this file, so the screenshots never touch a real database.
const Module = require("module")
const dailyVerses = require("../app/api/data/daily-verses")
const dailyHadeeths = require("../app/api/data/daily-hadeeths")

// A fixed seed and date, so every run shows the same data
let seed = 20270102
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (list) => list[Math.floor(random() * list.length)]
const TODAY = Date.UTC(2027, 0, 2)
const ONE_DAY = 24 * 60 * 60 * 1000

const firstNames = ["sara", "omar", "mariam", "youssef", "nour", "karim", "laila", "hana", "ziad", "salma", "amina", "bilal", "fatima", "yusuf", "ines"]
const lastNames = ["ali", "hassan", "adel", "tarek", "mahmoud", "fathy", "samir", "khan", "benali", "ibrahim"]
const subscriberLanguages = ["ar", "ar", "ar", "ar", "en", "en", "fr", "ur"]

const subscribers = firstNames
    .flatMap(first => lastNames.map(last => `${first}.${last}@example.com`))
    .map(email => ({ email, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 128)
    .map(({ email }) => ({ email, language: pick(subscriberLanguages), isValid: random() > 0.15 }))

const days = Array.from({ length: 46 }, (_, index) => new Date(TODAY - (45 - index) * ONE_DAY).toISOString().slice(0, 10))

const dailyMessages = days.map((date, index) => ({
    _id: date,
    verse: dailyVerses[index],
    hadeethId: dailyHadeeths[index * 7],
    sentAt: `${date}T05:00:04.000Z`,
    failedLanguages: [],
}))

const logs = dailyMessages.map(({ _id, verse, hadeethId }) => {
    const subscribersTime = 40 + Math.floor(random() * 60)
    const emailsTime = 1800 + Math.floor(random() * 900)

    return {
        message: "All users have been notified successfully",
        verse: `${verse.surah}:${verse.from}-${verse.to}`,
        hadeethId,
        getSubscribersTimeTaken: `${subscribersTime}ms`,
        sendEmailsTimeTaken: `${emailsTime}ms`,
        totalTimeTaken: `${subscribersTime + emailsTime}ms`,
        service: "NotifyUsers",
        subscribersCount: subscribers.filter(({ isValid }) => isValid).length,
        date: `${_id} 05:00:04`,
        level: "INFO",
    }
})

const collections = { subscribers, logs, daily_messages: dailyMessages }

const operators = {
    $in: (value, list) => list.includes(value ?? null),
    $exists: (value, expected) => (value !== undefined) === expected,
    $regex: (value, pattern) => new RegExp(pattern, "i").test(value),
    $options: () => true,
}

const matches = (item, query = {}) => Object.entries(query).every(([key, condition]) => {
    if (condition === null || typeof condition !== "object") return item[key] === condition

    return Object.entries(condition).every(([operator, operand]) => {
        if (!operators[operator]) throw new Error(`The sample database does not support ${operator}`)
        return operators[operator](item[key], operand)
    })
})

const createCursor = (items) => ({
    // Items are stored from the oldest to the newest, and the app only sorts by _id
    sort: ({ _id }) => createCursor(_id === -1 ? [...items].reverse() : items),
    skip: (count) => createCursor(items.slice(count)),
    limit: (count) => createCursor(items.slice(0, count)),
    toArray: async () => items,
})

// Only reading is supported, so a page that tries to write fails loudly.
// "limit" in the options of find() applies after sorting, as in MongoDB.
const createCollection = (name) => {
    const items = collections[name]
    if (!items) throw new Error(`The sample database has no collection named ${name}`)

    return {
        find: (query, { limit, skip = 0 } = {}) => {
            const cursor = createCursor(items.filter(item => matches(item, query)))
            if (!limit) return cursor

            return { sort: (order) => cursor.sort(order).skip(skip).limit(limit) }
        },
        findOne: async (query) => items.find(item => matches(item, query)) ?? null,
        countDocuments: async (query) => items.filter(item => matches(item, query)).length,
    }
}

class MongoClient {
    async connect() {
        return this
    }

    db() {
        return { collection: createCollection }
    }
}

// Turbopack may add a hash to the name of an external package
const load = Module._load
Module._load = function (request, ...rest) {
    return /^mongodb(-[0-9a-f]+)?$/.test(request) ? { MongoClient } : load.call(this, request, ...rest)
}
