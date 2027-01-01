// Starts the website on sample data, for capture.mjs:  node portfolio-images/serve.mjs [port]
// The values below win over .env.local, so no real database or mailbox can be reached.
import { spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const port = process.argv[2] || "3100"

spawn(process.execPath, [path.join(here, "../node_modules/next/dist/bin/next"), "dev", "-p", port], {
    cwd: path.join(here, ".."),
    stdio: "inherit",
    env: {
        ...process.env,
        // Forward slashes, because NODE_OPTIONS treats a backslash as an escape
        NODE_OPTIONS: `--require "${path.join(here, "sample-db.cjs").replaceAll("\\", "/")}"`,
        MONGOOSE_DATABASE_URL: "mongodb://127.0.0.1:1",
        DATABASE_NAME: "sample",
        SUBSCRIBERS_MODEL: "subscribers",
        LOGGING_MODEL: "logs",
        DAILY_MESSAGES_MODEL: "daily_messages",
        ADMIN_USERNAME: "sample",
        ADMIN_PASSWORD: "sample",
        GMAIL_USER: "sample@example.com",
        GMAIL_PASSWORD: "sample",
        CRON_SECRET: "sample",
        UNSUBSCRIBE_SECRET: "sample",
        APP_URL: `http://localhost:${port}`,
    },
}).on("exit", code => process.exit(code ?? 0))
