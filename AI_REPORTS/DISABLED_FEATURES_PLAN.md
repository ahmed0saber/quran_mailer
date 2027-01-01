# Disabled Features Plan

Three features are built but switched off while permissions are settled. Visitors see no trace of them, and the site is complete without them. The codes (N7, N8, E9) refer to the [IslamHouse integration plan](./ISLAMHOUSE_INTEGRATION_PLAN.md).

- **Last reviewed:** 2027-01-01

| Order | Feature | Why it is off | Who to ask | Status |
|---|---|---|---|---|
| 1 | Al-Mukhtasar tafsir (N7) | Allowed by IslamHouse, which suggested also asking the publisher | Tafsir Center for Quranic Studies | Not asked yet |
| 2 | Quran recitation (E9) | IslamHouse does not hold the rights | The recitation's publisher | Reciter not chosen yet |
| 3 | Translation audio (N8) | Not mentioned in IslamHouse's permission | admin@islamhouse.com | Not asked yet |

Ask about recitation at the same time as Al-Mukhtasar, because that reply may take the longest. Keep each feature off until there is a written yes.

## 1. Al-Mukhtasar tafsir

**Why enable it:** readers get another respected tafsir to compare with Al-Muyassar and Al-Yaseer.

**Why it is off:** IslamHouse wrote that we may use it, that its rights are limited to printing, and that the Tafsir Center does not prevent electronic publishing. They suggested writing to the Center too. This is advice from IslamHouse, not a condition, but this project waits for the Center's written agreement before enabling it, as the integration plan says.

- [ ] Get the written agreement of the Tafsir Center and keep it
- [ ] Set `enabled: true` for `arabic_mokhtasar` in `tasks/content/config.js`
- [ ] Run `npm run import:quranenc -- arabic_mokhtasar`
- [ ] Check `/tafsir/mokhtasar/1`, its credit, and the partners page

## 2. Quran recitation

**Why enable it:** subscribers can hear the day's ayah. It adds a player to the ayah pages and the reader, and a "listen" link to the daily email.

**Why it is off:** IslamHouse cannot license recitations and told us to contact the publisher of the one we choose.

- [ ] Choose a reciter and find the publisher
- [ ] Get written permission to play the files on the website and link to them from the emails
- [ ] Make sure there is one file per ayah, named by surah and ayah, such as `002255.mp3`
- [ ] Fill in `audioPath` (ending with `/`), `reciter`, `publisher` and `url` in `app/api/data/recitation.js`, then set `audioEnabled: true`
- [ ] Check the player on `/tafsir/moyassar/2/255`, in the reader, and the link in a daily email

## 3. Translation audio

**Why enable it:** it helps people who prefer listening or find reading hard. It adds a player beside each English and French ayah.

**Why it is off:** IslamHouse's email did not mention these files. They may also contain Arabic recitation, which IslamHouse cannot license.

- [ ] Ask IslamHouse whether we may link to the audio files
- [ ] Ask whether the files contain Arabic recitation. If they do, its publisher must agree too
- [ ] Set `audioEnabled: true` for `english_rwwad` and `french_rashid` in both `tasks/content/config.js` and `app/api/data/content-sources.json`
- [ ] Check the players on `/translations/english/1` and `/translations/french/1`

## After enabling any feature

- [ ] Run `npm test` and `npm run build`
- [ ] Update the status table above, and the status line in the integration plan
- [ ] Commit and deploy

## Also inactive: the weekly content check

This is not switched off. GitHub runs scheduled workflows only from the default branch, so `.github/workflows/content-updates.yml` starts once it is merged into `main`. Checking regularly for newer versions is one of IslamHouse's conditions.

- [ ] Until the merge, run `npm run check:content` every week (needs Node.js 22.13 or newer)
- [ ] After the merge, run the workflow once from the Actions tab to confirm that it works
