# IslamHouse Content Integration Plan

How Quran Mailer can use content from QuranEnc.com, HadeethEnc.com and IslamHouse.com: what to build, in which files, and in what order.

- **Status:** group 1 is built, except N7 and N8, which are switched off until permission arrives. Group 2 is built, except E9, which is ready but switched off for the same reason.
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
| E1 | More daily verses, with one consistent tafsir | Daily email | M | N1, N2 | Done, except growing the list (still 79) |
| E2 | Hadith of the day | Daily email | S | N3, E1 | Done |
| E3 | Tafsir in the Quran reader | Home page reader | S | N1 | Done |
| E4 | Translations in the Quran reader | Home page reader | S | N4, E3 | Done |
| E5 | Translated emails and language choice | Subscribe form, subscriber data, email | L | N4, E1 | Done |
| E6 | Library picker for broadcasts | Admin broadcast page | S | N5 | Done |
| E7 | Report a content error | Contact page | S | – | Done |
| E8 | Daily message archive | New page, but it needs the records from E1 | M | E1 | Done |
| E9 | Arabic recitation | Reader, verse pages, email | M | – | Built, off: choose a reciter and get permission |

**Credit rule for every feature:** each page, section or email that uses this content must show its credit there, next to the content: the title, version, source or publisher, and our partner's name with a link to `/partners`. On pages, use `app/components/content/SourceCredit.js`. In emails, build the same lines with `app/api/utils/content/credits.js`. A feature without its credit is not finished.

## 2. Conditions we must follow

| Condition | How we meet it |
|---|---|
| Text stays exactly as published | Import by script, never edit by hand, never shorten. Exception: the typos in `tasks/content/corrections.js`, which QuranEnc allowed us to fix until they do. Escape for HTML only when displaying. |
| Free for every subscriber | No paid tier for this content. |
| Source is inside the message, next to the text | One shared credit helper (N1). A footer or "About" page is not enough. |
| Translation credit | Name + version + "Source: QuranEnc.com" |
| Hadith credit | "Source: HadeethEnc.com", with the grade and attribution |
| Show the verse with its **full** translation | Never truncate a translation; include its footnotes. |
| Tafsir in full **or** through "read more" | Always in full, with a link to the verse page (N2). |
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

## 3. How the daily email works now

1. `app/api/notify-users/route.js` runs once a day, or when the admin sends manually.
2. `app/api/utils/content/get-daily-content.js` picks the verse and hadith used longest ago, and stores them under today's date. Sending again on the same day repeats them.
3. Subscribers are grouped by language, and each group gets one BCC email built by `app/api/utils/email/daily-template.js`.
4. If one language fails, the others are still sent. The log and the admin page name the language that failed.

All texts come from stored content, so no outside content API is called while sending.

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

## 5. Group 2: extend current features (built)

| # | What changed | Main files |
|---|---|---|
| E1 | No repeats until the list is used up; Al-Muyassar for every verse; links to the verse page | `app/api/data/daily-verses.js`, `app/api/utils/content/daily-selection.js`, `app/api/utils/database/daily-messages.js` |
| E2 | A full hadith with its grade, attribution and source in the Arabic email | `app/api/data/daily-hadeeths.js` (571 hadiths) |
| E3, E4 | Clicking an ayah in the reader opens its tafsir or translation | `app/components/QuranSection/components/TafsirPanel.js`, `app/api/quran-content/` |
| E5 | Email in Arabic, English, French or Urdu; `/preferences` changes it through a signed link | `app/api/data/languages.js`, `app/api/preferences/`, `app/api/preferences-request/` |
| E6 | The broadcast page can insert a library item with its credit | `app/(admin)/admin/(dashboard)/broadcast/LibraryPicker.js`, `app/api/admin/library/` |
| E7 | "Report an error" links open the contact form with the page filled in | `app/(platform)/contact/page.js`, `app/components/content/SourceCredit.js` |
| E8 | `/archive` lists the messages sent after E1 goes live | `app/(platform)/archive/page.js` |
| E9 | Player in the reader and verse pages, link in the email; off | `app/api/data/recitation.js`, `app/components/content/Recitation.js` |

### Notes

- **Verses:** the list still has the original 79 entries, now as references. Four of them (2:286, 14:7, 35:28, 53:32) used to quote part of the ayah and now show all of it. Adding more needs someone qualified to review them; aim for 365.
- **Hadiths:** all are from "الفضائل والآداب", graded "صحيح" or "حسن", and 300 characters or fewer.
- **Other languages:** these emails have the verse and its translation, without a hadith, because only Arabic hadiths are imported.
- **Existing subscribers:** no migration is needed. A subscriber without a language gets Arabic.
- **Database:** the daily record uses a new collection, `daily_messages`, which MongoDB creates by itself. `DAILY_MESSAGES_MODEL` can change its name. It is included in the full backup.
- **Add a language:** import its translation, then add it to `app/api/data/languages.js`.
- **Error reports:** review them first, then forward real ones to admin@islamhouse.com. They are not forwarded automatically, because the contact form is public.

### E9. Switch on recitation

IslamHouse cannot license Quran recitations. Choose a reciter and get the publisher's permission, then fill in `app/api/data/recitation.js` and set `audioEnabled: true`. The files must be named by surah and ayah, such as `002255.mp3`.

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
| Confirm Al-Muyassar as the default tafsir (used in `/tafsir`, the reader and the email) | Project owner | – |
| Have native speakers review the English, French and Urdu email wording | Project owner | – |
| Find someone qualified to review new verses | Project owner | Growing the list in E1 |
| Ask for permission to use Al-Mukhtasar | Tafsir Center for Quranic Studies | N7 |
| Ask about translation audio | IslamHouse | N8 |
| Ask for permission to use a recitation | The recitation's publisher | E9 |
