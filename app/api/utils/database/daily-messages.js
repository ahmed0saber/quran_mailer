import databaseConnection from "@/lib/mongodb"

// One record per day, with the date as its id: { _id: "2027-01-31", verse, hadeethId, sentAt, failedLanguages }
const getCollection = () => databaseConnection.collection(process.env.DAILY_MESSAGES_MODEL || "daily_messages")

const wasSent = { sentAt: { $exists: true } }

// Keeps the record of that day if there is one, and returns what is stored
const saveDailyMessage = async ({ date, verse, hadeethId }) => {
    await getCollection().updateOne({ _id: date }, { $setOnInsert: { verse, hadeethId } }, { upsert: true })

    return getCollection().findOne({ _id: date })
}

const markDailyMessageAsSent = async (date) => {
    return getCollection().updateOne({ _id: date, sentAt: { $exists: false } }, { $set: { sentAt: new Date().toISOString() } })
}

// Lets a second try on the same day reach only the languages that failed
const saveFailedLanguages = async ({ date, failedLanguages }) => {
    return getCollection().updateOne({ _id: date }, { $set: { failedLanguages } })
}

// From the oldest to the newest
const getUsedMessages = async () => {
    return getCollection().find(wasSent, { projection: { verse: 1, hadeethId: 1 } }).sort({ _id: 1 }).toArray()
}

const getSentMessages = async ({ skip, limit }) => {
    return getCollection().find(wasSent).sort({ _id: -1 }).skip(skip).limit(limit).toArray()
}

const getSentMessagesCount = async () => getCollection().countDocuments(wasSent)

const getAllDailyMessages = async () => getCollection().find({}).sort({ _id: 1 }).toArray()

const restoreDailyMessages = async (messages) => {
    return getCollection().bulkWrite(messages.map(({ _id, ...message }) => ({
        updateOne: { filter: { _id }, update: { $set: message }, upsert: true }
    })), { ordered: false })
}

export { getAllDailyMessages, restoreDailyMessages, saveDailyMessage, markDailyMessageAsSent, saveFailedLanguages, getUsedMessages, getSentMessages, getSentMessagesCount }
