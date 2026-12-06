# Corrozie — Anastasia Darycheva

Personal portfolio: **https://corrozie.github.io/portfolio/**

A static, English-language portfolio with selected work, six detailed case studies, project filters, an image viewer, a local motion film and a public English résumé. Dark graphite, vermilion and the designer's original monochrome portrait.

## Run locally

Use Node.js 22 or newer. No runtime framework or third-party JavaScript dependencies.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4173/portfolio/. The preview serves generated files from `dist`.

## Update content

- **Projects, contact details, case text:** `src/content.js`. Each project has a unique `slug`, metadata, narrative sections, image list and optional local video. Existing case URLs should remain stable.
- **Homepage and shared page layouts:** `scripts/build.mjs` (home introduction, About, navigation, contact section and SEO metadata).
- **Images and video:** `public/assets/`. Add locally stored media and reference its filename, actual dimensions and descriptive alt text in `src/content.js`. A `small` image enables responsive `srcset`.
- **Résumé:** replace `public/files/anastasia-darycheva-resume.pdf`, retaining the filename or updating both references in `scripts/build.mjs`.
- **Colors, typography, spacing and responsive styles:** `src/styles.css`; design rationale in `DESIGN.md`.
- **Interactions:** `src/main.js`.
- **Fonts:** self-hosted Latin WOFF2 in `public/fonts/`, with SIL Open Font License copies.

After edits, run `npm run build` and review the local site. Commit and push to `main`. `.github/workflows/pages.yml` automatically builds and deploys to GitHub Pages; deployment status is visible in the repository's Actions tab.

## Structure and publication

The build produces a real HTML file for each route, so direct case links and refresh work on GitHub Pages without a client-side router. The base path is `/portfolio/`, configured in `scripts/build.mjs`; change it and the origin if moving the site. `dist` is generated and not committed.

Project imagery is real work supplied in the designer's source portfolio. Coursework, prototypes, team contributions and fictional brand concepts are labelled. The Vespera project explicitly identifies its original AI visual production. The public résumé is a newly typeset English version; the original personal document and unused material are excluded. There is no analytics service, contact-form backend or externally hosted project media.

## Design research

Research considered the project-led navigation of Dennis Snellenberg (https://dennissnellenberg.com), the interaction restraint of Rauno Freiberg (https://rauno.me), and the readable role attribution of Brittany Chiang (https://brittanychiang.com), alongside the user's supplied references. The portfolio's composition and implementation are original.
