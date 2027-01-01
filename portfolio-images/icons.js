// Fills every <svg class="ic" data-icon="name"> with the strokes of that icon (24x24)
const icons = {
    archive: '<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>',
    book: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cloud: '<path d="M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 9.5a4.8 4.8 0 0 1-1 9.5z"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    download: '<path d="M12 4v11m-4-4 4 4 4-4M4 20h16"/>',
    filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    flag: '<path d="M5 21V4h13l-3 4 3 4H5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    lock: '<path d="M4 11h16v10H4zM8 11V7a4 4 0 0 1 8 0v4"/>',
    logout: '<path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/>',
    mail: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
    note: '<path d="M14 3H5v18h14V8zM14 3v5h5M8 13h8M8 17h5"/>',
    print: '<path d="M7 9V3h10v6M7 17H3V9h18v8h-4M7 14h10v7H7z"/>',
    repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
}

for (const svg of document.querySelectorAll("svg[data-icon]")) {
    const icon = icons[svg.dataset.icon]
    if (!icon) throw new Error(`Unknown icon: ${svg.dataset.icon}`)
    svg.setAttribute("viewBox", "0 0 24 24")
    svg.innerHTML = icon
}
