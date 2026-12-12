# Morning Pulse HK

An English personal dashboard for Hong Kong, built with Next.js App Router, React and Tailwind CSS. The server reads public data. Personal content stays in the browser unless you export it or paste it into another service.

## Deploy from the ZIP

1. Extract the ZIP. Open the **morning-pulse-hk** folder. It should contain `package.json`, `app`, `components`, `lib` and `public` at its top level. A static file host cannot run the live API routes.
2. Create an empty private repository on [GitHub](https://github.com/new) under your personal account. Choose **uploading an existing file** or **Add file → Upload files**. Drag the extracted project’s contents into the browser and commit. Include the configuration files at the top level. Keep backups, `node_modules` and `.next` out of Git.
3. Sign in at [Vercel](https://vercel.com/new) with GitHub. Choose a personal **Hobby** account, select the repository and click **Import**. Grant access only to that repository if prompted.
4. Choose **Next.js**. The root directory should be the folder containing `package.json`. Use the default build and output settings and Node.js 24.x. Leave environment variables empty. Click **Deploy**.
5. Open the resulting HTTPS production URL. Verify `/manifest.json`, `/api/conditions` and `/api/news` at that same origin. The app should show a current HKO time and dated headlines or an explicit feed status. Open **News → Sources & updates** (or the unavailable feed count) to inspect each publisher. See the automated checks below for a fuller verification.
6. Keep using the same production URL on each device. Preview deployment addresses have distinct browser storage. Push future changes to the production branch to redeploy.

The [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) is intended for personal, non-commercial use and has usage limits. This app does not require a database, paid external weather service, scheduled jobs, analytics, or an OpenAI API key. An existing ChatGPT Plus login works in the separate ChatGPT tab. Some publishers may restrict their original articles. The deployed web address and public-data routes may be publicly accessible even with a private Git repository.

## Install on iPhone

1. In **Safari**, load the production HTTPS address and wait for the first page to finish loading.
2. Tap **Share**. Depending on your Safari layout, tap **More (…)** first.
3. Scroll to **Add to Home Screen**. If it is hidden, choose **Edit Actions** and add it.
4. Turn on **Open as Web App** if shown. Confirm the name, tap **Add**, then open the sunrise icon from your Home Screen.
5. Open the installed copy online once. If your Safari tab already contains data and the installed copy is empty, transfer a JSON export into the installed app.

[Apple’s illustrated installation guide](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

On desktop, use the app in a recent browser or select the browser’s install option where available. Offline launch needs a prior successful production visit and browser support for service workers.

## Daily use

- **Today** shows Hong Kong time and date. Tap the weather area for current warnings and the local forecast. Tap the transit strip for the ten station checks, road notices and official links. Confirm safety-critical decisions with [HKO](https://www.hko.gov.hk/en/), [MTR](https://www.mtr.com.hk/en/customer/main/) and the [Transport Department](https://www.td.gov.hk/en/special_news/spnews.htm).
- Type directly in any of the three priority slots. Enter advances to the next field. Priorities, the daily game and the daily task reset at **04:00 Hong Kong time**. If the app is suspended, it checks again on resume. Unsubmitted drafts stay saved.
- Type a thought and choose **Save idea** or press Command/Control + Enter. The local organizer uses the opening statement, extracts actions and questions, and fills remaining steps with topic-based suggestions. Use short sentences for better results. The original note is preserved.
- **Deep Critique in ChatGPT** copies a structured prompt. Choose **Open ChatGPT**, paste, send, then paste the response into **Save Feedback**. The article learning button also copies a prompt. Clipboard denial opens a selectable text box. No ChatGPT credentials are requested.
- **Daily spark** switches between a word with a pronunciation guide and optional device speech, a sourced fact, a timed game and a short HK task. The offline catalogue rotates 28 words, 13 facts, 14 concept lessons, six puzzle types with varying numbers and five tasks per weather setting. The indoor choice is used when data is uncertain or warnings are active.
- **Catch me up** appears below the quote on Today when followed topics have unread coverage. Open up to five reports at once, newest first. A shared article appears once. Expand Story so far for earlier reporting or More context for supporting material when available. Bookmark a report to keep it under News → Saved. The bus fare and bank rate case studies include editable monthly cost examples. Closing keeps unread reports in place. Marking the displayed batch as read leaves later arrivals and all other reports untouched.
- **Events → Replay 10 Dec 2026** steps through three archived rate reports. The replay stays separate from live results and your unread count.
- **Events** compares global headlines across publishers. Open a live group or a dated deep dive to follow it. You can also enter an English name or phrase. The app matches phrases against headlines and excerpts, live stories against shared headline terms and edited features against topic keywords. Results can include unrelated reports. New matches appear on Today and Events. Choose New only to catch up and Mark all read when finished.
- Track up to 12 topics. Each keeps the latest 20 unique matches published in the past 30 days, including links and excerpts. The device collects them during refreshes while open. Coverage can have gaps between visits. Backups include these histories. The original deep dives stay dated and the daily quote rotates at 4 am HKT.
- **News** provides seven filters. Scan uses the first available summary sentence. Full Briefing uses the available feed excerpt and links to the original. A headline without an independent excerpt is labelled. Select the bookmark to save a story. Typing notes saves the story as well. Removing an annotated story asks for confirmation.
- **Enrich Context** shows the source excerpt, an educational lens and a three-entry timeline where earlier coverage is available. It matches two or more headline terms across current and saved stories and earlier results from supported publishers. These are dates of reporting. A keyword match does not establish causation. When evidence is thin, the app shows fewer entries. Related saved stories need at least one significant shared word.
- **Learn Concept from Scratch** selects a topic lesson by keywords, explains the mechanism with an analogy, and asks one question. The general fallback is opportunity cost. Lessons are educational context, separate from reported facts.
- **Study Deck** starts with the last seven Hong Kong study days. Daily words are logged automatically, including missed days when you return. Opening a lesson logs the concept. Repeat encounters refresh its date and retain progress. **Due** includes overdue cards from earlier weeks. Correct recall moves a card forward 1, 3, 7, 14, then 30 days. A miss makes it due again. Flashcards use self-assessment. The quiz tracks cumulative hits, attempts, consecutive correct answers and the best streak. Article practice does not change the weekly score.

## Transfer and protect your data

1. On the source device, choose the sliders icon or **Settings & backups → Export JSON**.
2. Send the file to the other device using AirDrop, iCloud Drive or another private method.
3. On the receiving device, first export any data you need to keep. Choose **Import JSON**, select the file, review the counts and confirm replacement.
4. Check **Saved**, the idea list and **Study Deck**. A previous day’s priorities clear when the backup crosses 04:00 HKT.

Import is a full replacement, with a 10 MB file limit. There is no automatic merge or online sync. The JSON is unencrypted and includes personal text. Do not commit it or upload it to a public website. Browser storage can be cleared or evicted. A storage warning means changes may only be in memory. Export before closing if one appears. Simultaneous edits in several tabs can overwrite each other.

## Local development and release checks

Install [Node.js](https://nodejs.org/) 24 LTS with npm. From the extracted folder run

```sh
npm install
npm test
npm run dev
```

Open [localhost:3000](http://localhost:3000). Stop the development server with Control+C. Keep the generated `package-lock.json` in your repository for repeatable deployments. The archive supplies package ranges because package downloads were blocked during assembly.

To build and test the optimized application, run

```sh
npm run build
npx playwright install chromium webkit
npm run test:browser
npm start
```

The browser checks start their own production server on port 3000 and stop it on completion. They use test-only network fixtures for consistent results. WebKit with an iPhone viewport is an approximation. Also test the installed production app on a physical iPhone.

In another terminal, run one of these commands to check live publishers and transport. Substitute your own URL for the deployed example.

```sh
npm run check:live
npm run check:live -- https://your-project.vercel.app
```

The live check prints per-feed counts and signals missing providers. It may report a temporary publisher outage, no recent stories, or gaps outside MTR service hours. A failed external feed does not block priorities or the study deck. Test offline after loading the production app once by switching off connectivity and reopening the same URL. Check that your notes persist, live reports show unavailable, and recent cached headlines are marked with their snapshot time.

## Data and implementation notes

| Route | Inputs and behavior |
| --- | --- |
| `/api/conditions` | [HKO Open Data](https://data.weather.gov.hk/weatherAPI/doc/HKO_Open_Data_API_Documentation.pdf) via rhrread, flw, fnd and warnsum, [MTR Next Train](https://data.gov.hk/en-data/dataset/mtr-data2-nexttrain-data) and [TD Special Traffic News](https://data.gov.hk/en-data/dataset/hk-td-tis_19-special-traffic-news-v2). Checks one station per supported rail line. A missing station is unavailable. Highs and lows show their forecast date, which can be tomorrow. |
| `/api/news` | Two [RTHK English](https://news.rthk.hk/rthk/en/rss.feed) feeds, two [SCMP](https://www.scmp.com/rss) feeds, BBC [Technology](https://feeds.bbci.co.uk/news/technology/rss.xml), [World](https://feeds.bbci.co.uk/news/world/rss.xml) and [Business](https://feeds.bbci.co.uk/news/business/rss.xml), [FT Markets](https://www.ft.com/markets?format=rss), [HKFP](https://hongkongfp.com/feed/), [HK Government releases](https://www.info.gov.hk/gia/rss/general_en.xml), [Guardian Technology](https://www.theguardian.com/technology/rss), [Guardian World](https://www.theguardian.com/world/rss), Associated Press via Google News, and a [Reuters-only Google News query](https://news.google.com/rss/search?q=site%3Areuters.com%20when%3A2d&hl=en-US&gl=US&ceid=US%3Aen). Reuters retired its [public RSS feeds](https://feeder.co/knowledge-base/rss-content/rss-lists-popular-and-useful-rss-feeds/). Google-syndicated entries require a matching publisher name, publisher domain and Google article link. |
| `/api/context` | Accepts two to four bounded headline terms. Searches Google News for earlier coverage from the same publisher list. Only public headline words are used. The app does not send your notes, priorities or deck. |

All routes use fixed upstream hosts, short timeouts, bounded response sizes and partial failure handling. RSS items need an allowed URL, a title and a parseable publication timestamp. The news route limits each feed to 20 recent entries in the last seven days, removes duplicate URLs and returns source health. Publisher identification cannot independently establish that every reporting claim is true. Topic filters and related stories use local keyword rules. No fabricated news is inserted into live routes.

Vercel CDN cache lifetimes are one minute for conditions, five minutes for news and one hour for context. Visible clients refresh conditions every two minutes and news every ten minutes. The server does not persist personal content. The production service worker caches the shell and static files only. A separate browser snapshot holds recent feed data. Live weather and transit are suppressed offline. Bump the shell version in `public/sw.js` whenever changing bundled public assets. The app assumes deployment at the domain root.

## Project tree

```text
morning-pulse-hk/
├── .gitignore
├── README.md
├── package.json
├── next.config.mjs
├── playwright.config.mjs
├── postcss.config.mjs
├── app/
│   ├── globals.css
│   ├── layout.js
│   ├── page.js
│   └── api/
│       ├── conditions/route.js
│       ├── context/route.js
│       └── news/route.js
├── components/
│   ├── Chrome.jsx
│   ├── Clock.jsx
│   ├── Daily.jsx
│   ├── Deck.jsx
│   ├── Events.jsx
│   ├── Following.jsx
│   ├── Launchpad.jsx
│   ├── News.jsx
│   ├── StoryContext.jsx
│   ├── Weather.jsx
│   └── usePulse.js
├── lib/
│   ├── briefing.js
│   ├── cases.js
│   ├── daily.js
│   ├── events.js
│   ├── follow.js
│   ├── quotes.js
│   ├── vocabulary.js
│   ├── learning.js
│   ├── server.js
│   ├── state.js
│   ├── stories.js
│   ├── time.js
│   └── transport.js
├── public/
│   ├── apple-touch-icon.png
│   ├── books.svg
│   ├── harbour.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── manifest.json
│   ├── mark.svg
│   ├── maskable-512.png
│   └── sw.js
├── scripts/
│   └── check-live.mjs
└── tests/
    ├── browser.spec.mjs
    ├── events.test.mjs
    ├── follow.test.mjs
    ├── feeds.test.mjs
    ├── offline.test.mjs
    └── pulse.test.mjs
```
