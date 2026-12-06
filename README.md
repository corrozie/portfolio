# Corrozie — Anastasia Daricheva / Анастасия Дарычева

Personal portfolio: **https://corrozie.github.io/portfolio/**

A static portfolio in English and Russian with selected work, six detailed case studies, project filters, an image viewer, a local motion film and a public English résumé. Dark graphite, vermilion and the designer's original monochrome portrait.

## Run locally

Use Node.js 22 or newer. No runtime framework or third-party JavaScript dependencies.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4173/portfolio/. The preview serves generated files from `dist`.

## Update content

- **All visible text and metadata:** `src/i18n/en.js` and `src/i18n/ru.js`. These include the homepage, navigation, contacts, cases, filters, captions, image alternatives and accessible control names. Keep the same keys in both files; plural forms follow each language's grammar.
- **Shared project routes and media:** `src/content.js`. Each project has a unique `slug`, year, internal category, images and optional local video. Professional contact URLs are also shared here. Existing case URLs should remain stable.
- **Page layouts:** `scripts/build.mjs`; it renders both languages from the same templates. Localization helpers are in `src/i18n/index.js`.
- **Images and video:** `public/assets/`. Reference filenames and dimensions in `src/content.js`, then add matching alt text and captions to both language files. A `small` image enables responsive `srcset`.
- **Résumé:** replace `public/files/anastasia-darycheva-resume.pdf`, retaining the filename or updating both references in `scripts/build.mjs`.
- **Colors, typography, spacing and responsive styles:** `src/styles.css`; design rationale in `DESIGN.md`.
- **Interactions:** `src/main.js`.
- **Fonts:** self-hosted WOFF2 in `public/fonts/`, with SIL Open Font License copies. Manrope has Latin and Cyrillic subsets. English display type remains Barlow Condensed; Russian display text uses the matching condensed Oswald Cyrillic subset.

## Languages

English retains the original routes, including `/portfolio/work/echowave/`. Russian uses the same routes under `/portfolio/ru/`, for example `/portfolio/ru/work/echowave/`. Both versions are complete static HTML with localized titles, descriptions, Open Graph metadata, structured names and alternate-language links.

The EN / RU links preserve the route, query string and anchor. The selected catalog category is kept in the URL. English is the default for a first visit, regardless of browser language. `src/language.js` remembers an explicit choice in `localStorage` under `corrozie.language` and restores Russian on subsequent English entry URLs. Explicit Russian URLs can also be shared. If storage is unavailable, the language links and localized pages still work; without JavaScript, both static language versions remain usable.

To add a project, add its shared route/media in `src/content.js` and its text under the same slug in both language files. `npm run build` checks translation completeness, plural forms, all local links, assets and metadata. The résumé PDF is English and is labelled accordingly in both languages.

After edits, run `npm run build` and review the local site. Commit and push to `main`. `.github/workflows/pages.yml` automatically builds and deploys to GitHub Pages; deployment status is visible in the repository's Actions tab.

## Structure and publication

The build produces a real HTML file for each route, so direct case links and refresh work on GitHub Pages without a client-side router. The base path is `/portfolio/`, configured in `scripts/build.mjs`; change it and the origin if moving the site. `dist` is generated and not committed.

Project imagery is real work supplied in the designer's source portfolio. Coursework, prototypes, team contributions and fictional brand concepts are labelled. The Vespera project explicitly identifies its original AI visual production. The public résumé is a newly typeset English version; the original personal document and unused material are excluded. There is no analytics service, contact-form backend or externally hosted project media.

## Design research

Research considered the project-led navigation of Dennis Snellenberg (https://dennissnellenberg.com), the interaction restraint of Rauno Freiberg (https://rauno.me), and the readable role attribution of Brittany Chiang (https://brittanychiang.com), alongside the user's supplied references. The portfolio's composition and implementation are original.
