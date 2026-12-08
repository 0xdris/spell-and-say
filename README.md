# Spell & Say (working name)

Spelling and pronunciation practice for KG to Primary 6. Free for now. A PWA for Android and iPhone.

## What works

- **Pupils:** add a pupil with name, age, class, an animal avatar and a 4-digit PIN. Pupils log in with their PIN.
- **Practice:** each word goes through spelling, saying it aloud, and (P3 to P6) meaning and a sentence.
- **Pronunciation:** listen, record yourself, play it back, then tap "I said it!". Recordings stay on the device and are never uploaded.
- **Feedback:** rules-based. Letter-by-letter corrections, error-pattern tips, meaning and sentence checks, and a model sentence after a wrong try. No paid model.
- **Dictionary check:** sentence words are checked against an MIT-licensed word list. Capitalised names are skipped.
- **Stars and streaks:** a star for each right step, saved straight away. Streak badges at 3, 7, 14 and 30 days.
- **Star Forest:** a new area opens each week from the day the pupil joined.
- **Stickers:** one animal per streak day. The collection shows locked ones with the day they unlock.
- **Parent tip:** shown for KG and P1 pupils.
- **Guardian view:** on this device only. Guardian sets a PIN and an agreement to the privacy notice. From there: view progress, edit a pupil, reset a PIN, or remove a pupil and their progress.
- **Privacy notice:** plain-language, in the app. Needs a lawyer's review and a real contact email.
- **Offline:** the app shell loads with no connection (checked in headless Chrome).

## Not done yet

- **Guardian view across devices** needs the Supabase backend and a project to connect to.
- **Teacher review of content:** word lists, sentences, tips, meanings and Common Entrance coverage are drafts.
- **Legal review:** the privacy notice must be checked against Nigeria's Data Protection Act 2023 before outside use.
- **Real phone testing:** the browser smoke tests ran in desktop Chrome at phone width. Microphone recording, voice playback and the install flow still need checking on a real Android phone and an iPhone.
- **App store versions:** not started.

## Commands

    npm test              # unit tests (48), no browser needed
    npm run dev           # development server
    npm run build         # production build
    npm run preview -- --port 4173   # serve the build
    npm run smoke         # browser test: add pupil, PIN, spell a word, reach pronunciation (needs preview running)
    npm run offline-check # browser test: app loads offline (needs preview running)

The browser tests use the Chrome installed at `/usr/bin/google-chrome`. Set `CHROME` to use another one.

## Decisions in the code

- **Bands, not per-class settings.** The brief defines three behaviours, so one lookup keeps the UI and feedback consistent.
- **P3 gets the sentence and meaning steps** even though it sits in the flexible band for pacing.
- **Spelling is exact.** A wrong letter is corrected, not accepted.
- **Meanings use approved answer lists**, because typed meanings are hard to grade fairly.
- **Pronunciation is self-rated.** Automatic speech scoring is unreliable on iPhone.
- **Progress is saved on each right step**, so an app that closes mid-session keeps its stars and streak.
- **PINs are stored as SHA-256 hashes.** This is a stand-in until accounts exist.
- **The dictionary check does not block.** It shows a warning once, and a second Check accepts the sentence.

## Content

All word lists and example sentences are drafts written from general knowledge of the Nigerian primary English syllabus. Have a teacher check them against your siblings' school schemes before a child uses them.
