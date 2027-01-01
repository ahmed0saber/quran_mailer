const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

// Use for any text placed in the HTML of an email. Keeps line breaks.
const escapeHtml = (text = "") => String(text)
    .replace(/[&<>"']/g, character => ENTITIES[character])
    .replace(/\r?\n/g, "<br/>")

module.exports = { escapeHtml }
