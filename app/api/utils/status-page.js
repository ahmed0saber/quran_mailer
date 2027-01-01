import { escapeHtml } from "./content/escape-html"

// The page shown after opening a link from an email, when there is no page of the website for it
const renderStatusPage = ({ title, message, status }) => new Response(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #101b45; color: #f6f3ea; font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif; text-align: center; }
        main { padding: 32px 20px; max-width: 560px; }
        h1 { margin: 20px 0 12px; font-size: clamp(32px, 6vw, 52px); font-weight: 500; line-height: 1.4; }
        p { margin: 0 0 32px; font-size: 19px; line-height: 1.9; color: #b9c3da; }
        a { display: inline-block; padding: 13px 30px; border-radius: 2px; background: #d9b45f; color: #0a1230; font-weight: 600; text-decoration: none; }
        a:hover { background: #f1dfae; }
    </style>
</head>
<body>
    <main>
        <img src="/email/rosette.png" width="96" height="96" alt="">
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(message)}</p>
        <a href="/">العودة إلى الصفحة الرئيسية</a>
    </main>
</body>
</html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })

export { renderStatusPage }
