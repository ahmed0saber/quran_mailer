# Portfolio images

Eleven images that present Quran Mailer in a portfolio, one per feature. Each is an HTML page (`NN-name.html`) rendered to `NN-name.png` (2400×1500) and to `webp/NN-name.webp` (1600×1000, the size the portfolio website uses), with real screenshots from `shots/`.

`linkedin-post.html` is the image of the LinkedIn post about the new version. It is only rendered by name: `node portfolio-images/render.mjs linkedin-post`.

## Make them again

The scripts need Playwright. They use the install in the Intern2Grow client's `motion-graphic` folder; if it is not next to this project, set `PLAYWRIGHT_DIR` to a folder that has Playwright installed. An internet connection is needed for the fonts and the IslamHouse library.

```
node portfolio-images/serve.mjs                     # starts the website on sample data, port 3100
node portfolio-images/capture.mjs                   # every screenshot
node portfolio-images/capture.mjs archive email-en  # some of them
node portfolio-images/render.mjs                    # every image
node portfolio-images/render.mjs 04-quran-reader    # one image
```

`render.mjs` warns when something is missing or does not fit. Still open each PNG and check it.

## Sample data

- `serve.mjs` replaces the values of `.env.local`, and `sample-db.cjs` replaces MongoDB with a read-only, in-memory database. No real subscriber, database or mailbox is used. If the app starts using another query, add it there.
- The subscribers, logs and dates are made up. The verses, tafsirs, translations, hadiths and library items are the real ones.
- The emails come from the website's own template, and are never sent.

## Conventions

- **Canvas:** 1200×750 CSS px at 2x. The layout is in `portfolio.css`, on top of `app/globals.css`. Icons are in `icons.js`.
- **Left:** logo, feature name, headline, one sentence, and four points. **Right:** screenshots with up to two numbered labels.
- **Gold lettering** is only for the text of the Quran, as on the website.
- **Facts:** every number and claim comes from the code or the data files. Check it before writing one. The recitation audio is switched off, so it is not mentioned.
