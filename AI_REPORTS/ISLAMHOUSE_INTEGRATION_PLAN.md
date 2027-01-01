# IslamHouse Content Integration Plan

How Quran Mailer can use content from QuranEnc.com, HadeethEnc.com and IslamHouse.com: what to build, in which files, and in what order.

- **Status:** group 1 is built, except N7 and N8, which are switched off until permission arrives. Group 2 is not started.
- **Sources checked:** 2027-01-01
- **Permission:** IslamHouse gave written permission by email, with no contract or fee. Keep that email.

## 1. Summary

The features are in two groups, so either can be started on its own:

- **New (N):** new pages, sections or tools. Current pages, emails and subscriber data keep working exactly as they do now. The only edits to existing screens are two menu links and a line in the footer.
- **Extend (E):** changes to something that already exists, such as the daily email, the Quran reader or the subscribe form.

Effort: S = small, M = medium, L = large, relative to each other.

### Group 1: new features

| # | Feature | Where users see it | Effort | Needs | Status |
|---|---|---|---|---|---|
| N1 | Content import and source credits | Not visible; the base for N2, N3, N4 and N6 | M | – | Done |
| N2 | Tafsir section and verse pages | New `/tafsir` pages | M | N1 | Done |
| N3 | Hadith section | New `/hadith` pages | M | N1 | Done |
| N4 | Translations section | New `/translations` pages | M | N1 | Done |
| N5 | IslamHouse library section | New `/library` page | M | – | Done |
| N6 | Content update check | GitHub | S | N1 | Done |
| N7 | Al-Mukhtasar as another tafsir | `/tafsir` pages | S | N2 | Built, off: ask the Tafsir Center first |
| N8 | Listen to the translation | `/translations` pages | S | N4 | Built, off: confirm with IslamHouse first |
| N9 | Partners page | New `/partners` page | S | – | Done |

### Group 2: extend current features

| # | Feature | What it changes | Effort | Needs | Status |
|---|---|---|---|---|---|
| E1 | More daily verses, with one consistent tafsir | Daily email | M | N1, N2 | Ready |
| E2 | Hadith of the day | Daily email | S | N3, E1 | Ready |
| E3 | Tafsir in the Quran reader | Home page reader | S | N1 | Ready |
| E4 | Translations in the Quran reader | Home page reader | S | N4, E3 | Ready |
| E5 | Translated emails and language choice | Subscribe form, subscriber data, email | L | N4, E1 | Ready |
| E6 | Library picker for broadcasts | Admin broadcast page | S | N5 | Ready |
| E7 | Report a content error | Contact page | S | – | Ready |
| E8 | Daily message archive | New page, but it needs the records from E1 | M | E1 | Ready |
| E9 | Arabic recitation | Reader, email | M | – | Needs the publisher's permission |

**Credit rule for every feature:** each page, section or email that uses this content must show its credit there, next to the content: the title, version, source or publisher, and our partner's name with a link to `/partners`. On pages, use `app/components/content/SourceCredit.js`. In emails, build the same lines with `app/api/utils/content/credits.js`. A feature without its credit is not finished.

## 2. Conditions we must follow

| Condition | How we meet it |
|---|---|
| Text stays exactly as published | Import by script, never edit by hand, never shorten. Escape for HTML only when displaying. |
| Free for every subscriber | No paid tier for this content. |
| Source is inside the message, next to the text | One shared credit helper (N1). A footer or "About" page is not enough. |
| Translation credit | Name + version + "Source: QuranEnc.com" |
| Hadith credit | "Source: HadeethEnc.com", with the grade and attribution |
| Show the verse with its **full** translation | Never truncate a translation; include its footnotes. |
| Tafsir in full **or** through "read more" | Full if short, otherwise only a link to the verse page (N2). Do not show a cut-off excerpt. |
| Check for newer versions regularly | Weekly check (N6) |
| Report errors to admin@islamhouse.com | E7 |

The credit must not suggest that IslamHouse reviewed or endorses Quran Mailer. They also do not promote outside projects, so growth has to come from our own channels.

### Which tafsir, and who gets the credit

| Tafsir | API key | Version | Credit | Use |
|---|---|---|---|---|
| Al-Muyassar | `arabic_moyassar` | 1.0.1 | King Fahd Complex for the Printing of the Holy Quran | **Default** |
| Al-Yaseer | `arabic_yaseer` | 1.0.22 | Source: QuranEnc.com | Optional second choice |
| Al-Mukhtasar | `arabic_mokhtasar` | 1.0.0 | Tafsir Center for Quranic Studies | After N7 |

Al-Muyassar and Al-Mukhtasar are credited to their publishers, **not** to QuranEnc. All three are complete (6,236 ayahs, none empty). Al-Muyassar is suggested as the default because it is concise: its median length is 191 characters, against 221 for Al-Yaseer.

## 3. Current code that affects the plan

- `app/api/data/verses.js` has 79 hand-written entries. Their tafsir links point to several websites, and one is over 3,000 characters long.
- `sendDailyEmail` in `app/api/utils/email/send.js` picks a verse with `Math.random()`, so verses can repeat on consecutive days.
- All subscribers get one shared BCC email, so nothing in it can be personal yet.
- `app/api/notify-users/route.js` sets `maxDuration = 10`. The daily job should read stored content, not call outside APIs.
- `tasks/get-surah-ayahs.js` already imports Quran text by script. N1 follows the same pattern.
- Jest runs without an ESM setup, so logic we want to test should use `module.exports`, like `app/api/utils/helpers.js`.

## 4. Group 1: new features (built)

All sections are linked from `/explore`, and "استكشف" and "شركاؤنا" are in the menu.

| # | Pages | Main files |
|---|---|---|
| N1 | – | `tasks/import-quranenc.js`, `tasks/import-hadeethenc.js`, `tasks/content/config.js`, `app/api/data/content-sources.json`, `app/api/utils/content/`, `app/components/content/` |
| N2 | `/tafsir`, `/tafsir/<tafsir>/<surah>`, `/tafsir/<tafsir>/<surah>/<ayah>` | `app/(platform)/tafsir/`, `app/api/utils/content/quranenc.js` |
| N3 | `/hadith` (categories and search), `/hadith/category/<id>`, `/hadith/<id>` | `app/(platform)/hadith/`, `app/api/utils/content/hadeethenc.js` |
| N4 | `/translations`, `/translations/<language>`, `/translations/<language>/<surah>` | `app/(platform)/translations/` |
| N5 | `/library` | `app/(platform)/library/`, `app/api/utils/content/islamhouse.js` |
| N6 | – | `tasks/check-content-updates.js`, `.github/workflows/content-updates.yml` |
| N9 | `/partners` | `app/(platform)/partners/`, `app/api/data/partners.js` |

### How it works

- **Imported content:** Al-Muyassar and Al-Yaseer; English, French and Urdu translations; 3,582 Arabic hadiths. It is saved in the repository, so these pages do not depend on an outside service.
- **Library:** lists come from IslamHouse and are cached for a day. Files open from their website. If their service is down, the page says so.
- **Add a translation:** add it to `tasks/content/config.js`, then run `npm run import:quranenc -- <key>`.
- **Update content:** run `npm run import:quranenc` or `npm run import:hadeethenc`, and review the changes before publishing. The hadith import and the update check need Node.js 22.13 or newer.
- **Weekly check:** opens one GitHub issue when a Quran version or any hadith text changes. It starts once the workflow is on the default branch.

### N7. Switch on Al-Mukhtasar

After the Tafsir Center agrees: set `enabled: true` for `arabic_mokhtasar` in `tasks/content/config.js`, then run `npm run import:quranenc -- arabic_mokhtasar`. The tafsir menu, credit and partners page update by themselves.

### N8. Switch on translation audio

Ask IslamHouse two things: whether we may link to the audio files, and whether they contain any Arabic recitation. If they agree, set `audioEnabled: true` for the English and French translations in both `tasks/content/config.js` and `app/api/data/content-sources.json`.

## 5. Group 2: extend current features

### E1. More daily verses, with one consistent tafsir

**New files**
- `app/api/data/daily-verses.js`: references only, such as `{ surah: 2, from: 155, to: 157 }`.
- `app/api/utils/content/get-daily-content.js`: picks today's verse and loads its text, tafsir and credit.
- `app/api/utils/content/escape-html.js`: escapes text before it goes into an email.
- `app/api/utils/database/daily-messages.js`: one record per date with what was sent.

**Changed files**
- `app/api/utils/email/send.js`: `sendDailyEmail` receives the content instead of choosing it; add the credit under the tafsir; point "read more" and the share links to the N2 verse page (`/tafsir/moyassar/<surah>/<ayah>`).
- `app/api/notify-users/route.js`: get today's content, then send; log the verse reference.
- `app/api/data/verses.js`: convert its 79 entries to references, then remove it.
- `app/api/utils/utils.test.js`: one test imports `verses.js`.
- `.env.local.example`, `README.md`: add `DAILY_MESSAGES_MODEL`; update the instructions for contributing verses.

**Rules**
- Reuse today's record if it exists, so the admin's manual send repeats the same verse. Otherwise pick the verse used longest ago.
- Do not pick from all 6,236 ayahs: many depend on the verses around them. IslamHouse has no ready selection and suggests short verses. Build a list, have someone qualified review it, and aim for 365 entries.
- Six current entries are ranges written in reverse (such as `27-26`). Convert them by hand and check each one.
- For a range, show the tafsir of every ayah in it.

**Done when:** no verse repeats until the list is used up, and every email shows the tafsir's publisher and version.

### E2. Hadith of the day

**Changed files**
- `app/api/utils/content/get-daily-content.js`: pick a hadith with the same no-repeat rule as E1.
- `app/api/utils/email/send.js`: add a hadith section under the verse.
- `app/(platform)/subscribe/page.js`, `app/(platform)/page.js`: mention the hadith.

2,203 hadiths have a text of 300 characters or fewer, and IslamHouse says all of them suit a daily message. Start with short ones from "الفضائل والآداب" (category 5). Filter by length; never cut a hadith. Show the full hadith, grade, attribution and source in the email, and link to its N3 page for the explanation.

### E3. Tafsir in the Quran reader

**New files**
- `app/api/tafsir/[key]/[surah]/route.js`: allow only known keys and surahs 1–114; add cache headers.
- `app/components/QuranSection/components/TafsirPanel.js`

**Changed files**
- `app/components/QuranSection/components/Ayah.js`: a click currently only highlights the ayah; make it open the tafsir too.
- `app/components/QuranSection/QuranSection.js`: track the selected ayah and load the tafsir on first use.
- `app/components/QuranSection/style.css`: panel styles; hide the panel when printing.

### E4. Translations in the Quran reader

Add a language menu to `app/components/QuranSection/QuranSection.js` and reuse the E3 route for translation keys. Show footnotes and the credit in the panel.

### E5. Translated emails and language choice

**New files**
- `app/api/data/languages.js`: language, direction, translation key and email wording.
- `app/(platform)/preferences/page.js`: request a link to change language.
- `app/api/preferences-request/route.js`, `app/api/preferences/route.js`: email a signed link, then save. This mirrors the unsubscribe flow.

**Changed files**
- `app/(platform)/subscribe/page.js`: language menu.
- `app/api/subscribe/route.js`: validate and save the language. An existing address currently gets a silent success, so a new choice would be ignored; direct those users to preferences.
- `app/api/utils/database/subscribers.js`: save `language`; return it from `getSubscribers`; treat a missing value as `ar`.
- `app/api/notify-users/route.js`: group subscribers and send one BCC email per language.
- `app/api/utils/email/send.js`: move the wording out of the template; support left-to-right.
- `app/api/utils/helpers.js`: include the purpose in the signed value, so a preferences link cannot be used to unsubscribe.
- `app/(admin)/admin/(dashboard)/users/page.js`, `app/api/admin/users/route.js`: show and filter by language.

**Notes**
- Existing subscribers keep receiving Arabic and need no migration. Backup already exports and restores every subscriber field.
- Show the Arabic verse, the full translation, its footnotes, and the name, version and "Source: QuranEnc.com".
- If one language fails to send, the others should still go out, and the log should say which failed.
- Check Gmail's sending limits and the 10-second limit before adding more languages.

### E6. Library picker for broadcasts

**New files**
- `app/api/admin/library/route.js`: returns a list by type and page, using the N5 helper. `middleware.js` already protects it.

**Changed files**
- `app/(admin)/admin/(dashboard)/broadcast/page.js`: a picker that inserts the title, author, link and "المصدر: IslamHouse.com", for example on Fridays or in Ramadan.

### E7. Report a content error

**Changed files**
- `app/(platform)/contact/page.js`: accept a reference in the link, such as `?ref=2:255`, and prefill the message.
- The N2, N3 and N4 pages and the daily email: add a "report an error" link.

Review reports first, then forward real ones to admin@islamhouse.com. Do not forward automatically: the contact form is public. Until this is built, the new pages can link to the current contact page.

### E8. Daily message archive

**New files**
- `app/(platform)/archive/page.js`: past messages from the E1 records, linking to the verse and hadith pages.

It is a new page, but it sits in this group because the daily email must first record what it sends. It covers only messages sent after E1 goes live.

### E9. Arabic recitation

IslamHouse cannot license Quran recitations. Choose a reciter, get the publisher's permission, and only then add a player to the reader and a link in the email.

## 6. What depends on what

```text
N1 ─┬─ N2 ─┬─ N7
    │      └─ E1 ─┬─ E2 (also needs N3)
    │             ├─ E5 (also needs N4)
    │             └─ E8
    ├─ N3
    ├─ N4 ─── N8
    ├─ N6
    └─ E3 ─── E4 (also needs N4)

N5 ─── E6

N9, E7, E9: independent
```

## 7. Checks before each release

- [ ] Imported text matches the source exactly
- [ ] Name, version, source and partner appear beside every text, including inside emails
- [ ] No translation, tafsir or hadith is cut short
- [ ] `npm run test` and `npm run build` pass
- [ ] Group 1 only: current pages, emails and subscriber data are unchanged
- [ ] Email changes only: Arabic signs display correctly in Gmail (web and mobile) and Outlook
- [ ] Email changes only: a test was sent to our own address before going to subscribers

## 8. Decisions and messages needed

| Item | Who | Blocks |
|---|---|---|
| Confirm Al-Muyassar as the default tafsir (used now in `/tafsir`) | Project owner | E1, E3 |
| Choose the first email language after Arabic | Project owner | E5 |
| Find someone qualified to review the verse list | Project owner | Growing the list in E1 |
| Ask for permission to use Al-Mukhtasar | Tafsir Center for Quranic Studies | N7 |
| Ask about translation audio | IslamHouse | N8 |
| Ask for permission to use a recitation | The recitation's publisher | E9 |
