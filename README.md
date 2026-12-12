# Corrozie — Anastasia Daricheva / Анастасия Дарьичева

Personal portfolio: https://corrozie.github.io/portfolio/ · repository: https://github.com/corrozie/portfolio

Static, fully bilingual portfolio. The December 2026 source review accounts for **41 retained source records, 38 catalog entries, 23 source-flagged favorites and 28 case studies**. The source flags remain intact. The homepage now presents an editorial selection of 19 works in seven discipline/series groups; the user explicitly excluded sports-club work, Urban photo studio and the standalone EchoWave logo tile from that selection. The catalog contains 38 works and links to the appropriate section of each case.

## Run

Node.js 22 or newer; no runtime framework or third-party JavaScript dependencies.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4173/portfolio/. `dist` is generated and excluded from Git. The build validates bilingual keys, record coverage, favorite coverage, local media, links, metadata and anchors.

## Content

- `src/data/portfolio.json`: the central bilingual content source. `records` preserve the 41 retained source entries, categories, favorite flags, anchors, bilingual image captions, external links and local video. Records marked `caseOnly` appear within their parent case explanations. `cases` group record IDs and provide bilingual context, task, contribution and outcome. New work needs both English and Russian copy here.
- `src/i18n/en.js` and `ru.js`: navigation, homepage, contact, filters, controls and metadata. Always update both languages together. Graphics, project coverage and interactions must stay equivalent; Russian copy should read naturally.
- `src/content.js`: verified email and Telegram.
- `scripts/build.mjs`: shared layouts and static routing. Existing project slugs remain stable. `src/data/home.json` controls the editorial homepage groups, order, record anchors and About collage. It is intentionally separate from Notion favorite flags. The build catches missing or duplicate selected previews. For a single-record series, `previewImages` and bilingual `previewTitles` select independent homepage cards with unique preview IDs. They share one catalog record; image anchors link each card to its own case detail. Image `full: true` gives that asset a full gallery row.
- `public/assets/v2/`: optimized local images, responsive small variants, ten controlled films and ten lightweight silent previews. Keep original artwork colors. Avoid expiring Notion media URLs.
- `public/files/anastasia-daricheva-resume-en.pdf` and `-ru.pdf`: the owner-provided official EN/RU PDFs, copied byte-for-byte. Do not regenerate or edit them. Each site language links to the matching file with its own content-hash query to avoid stale downloads.
- `src/styles.css`: layout, type, color and motion; `DESIGN.md` describes the system. Self-hosted Manrope supports Latin/Cyrillic; display type uses Barlow Condensed and a corresponding Oswald Cyrillic subset, with font licenses in `public/fonts`.

The surname is **Дарьичева** in Russian and **Daricheva** in English. Education: IT in the Media Industry at Kosygin Russian State University / профиль «IT в медиаиндустрии», РГУ имени А. Н. Косыгина. HTML/CSS are not listed as design tools.

## Groups and source coverage

EchoWave groups 5 records, Saint Petersburg 4, Koty sports club 2, and TouchDesigner experiments 6. The remaining 24 records each have their own case: 41 source records become 28 cases without duplicating files as projects. There are 23 source-flagged favorites; 19 are currently shown in Selected Work according to the user’s editorial corrections. The catalog presents 38 entries; three logo/identity records remain inside their parent cases. Category keys retain the source semantics: UX/UI, Printing, Digital, Motion, 3D.

The earlier full source review read all 43 pages and both complete catalog/favorite query result sets. Three PDF blocks inside the student communications record could not be read: `Резюме предвыборная программа.pdf`, `Резюме Ася финал.pdf`, `презентация Студсовет.pdf`. Notion exposes them as unsupported external-object blocks without a download reference; their fallback Super page is unavailable. Their contents were not inferred. That case's six available images are included. Other records' two readable PDF decks contributed sixteen rendered slides. Coursework, test assignments, team attribution, fictional brands and AI-assisted Vespera production are identified honestly.

## Language and accessibility

English is the default for a fresh visit. Russian has `/portfolio/ru/` routes. EN / RU links preserve the route, query string and case anchor. `src/language.js` remembers selection in `localStorage` (`corrozie.language`); explicit Russian links remain shareable. Both languages have complete static HTML, localized document metadata, canonical/alternate links and structured names. Language links also work with blocked storage or disabled JavaScript.

Native scrolling/cursor, visible keyboard focus, a disclosure menu, filter pressed states and an Escape-close image dialog support navigation. Motion previews load only when visible, pause offscreen/in background and have per-preview controls, plus a shared pause button in the catalog. Full films use native controls and never autoplay. At the owner's explicit request, full site motion starts automatically even when the system requests reduced motion. The site has no motion switch and never changes OS settings. The obsolete `corrozie.motion` value is removed without touching the language key. Every preview also has a labeled keyboard-accessible play/pause button when autoplay is blocked. Decorative loops stop offscreen and in background tabs.

## Publication

Commit and push to `main`. `.github/workflows/pages.yml` builds, checks and publishes through GitHub Pages. Direct case URLs and refresh work because every route has its own HTML file. Always verify desktop, tablet and phone, both languages, normal/reduced motion and the public site after deployment. No analytics, backend or contact popup is used.

## Scene behavior

`src/scenes.js` owns the event-driven scene renderer. The first homepage visit in a tab has a finite arc/portrait/type opening; same-origin navigation, language switches and back navigation retain the settled composition. Native scroll progress drives the brand word, orbit and portrait at different speeds, with reduced amplitudes on narrow screens. The red disc and portrait share a circular boundary and one transform; only the internal illumination moves separately. Pointer depth is separately eased and returns on leave. Depth-ordered object cutouts use local section positions; no decorative About or contact scene remains. The portrait retains automatic full motion under both system preferences; new decorative spatial motion is reduced by the system preference. The cursor remains native, and buttons keep stable text and hit areas. No canvas or animation dependency is required.

## Current interaction rules

Decorative About loops and contact stars are removed, along with their observers and styles. Card arrows remain absent. The native cursor, focus corners, functional video controls and both languages are preserved.

Artwork has one rounded aperture without grey backgrounds, borders or padding. Cards use their source proportions, and the homepage poster section presents three portrait works above one landscape work, with proportionate widths. Case covers/gallery images size to their real artwork bounds; the lightbox container is transparent. Original project colours and artwork remain untouched.

Hover zooms inner media by2.5% and applies20% black dimming, without moving labels or click targets. Reduced motion keeps dimming and focus feedback while removing spatial zoom. Corrozie is slightly smaller; Russian name typography is independently fitted to provide more space beside the portrait.

Prepared collage assets remain in public/assets/collage and are mapped in src/data/home.json. Original source mapping: notebook record350309bba77f800baec9f372df782cc8 (third6000×4500 mockup); tote350309bba77f80229b17d2509926c231 (first6000×4500 mockup, revised alpha in echowave-tote-cutout.webp). The rear poster is now The Final Glorious Evolution; the five-object collage and real flower excerpt remain clickable.

## VITIUM sync — 8 December 2026

VITIUM adds one source record and one case, with all ten available image assets (three AI fashion presentations, six front/back print artworks and the original SVG logo). The owner corrected its context to a self-initiated concept; the Notion description and both site languages reflect that correction. At that sync, all previous 43 transferred records were retained as requested. This scoped sync does not claim a new full reconciliation with the live Notion catalog. Art Direction remains source metadata, without introducing a tag interface.

## Editorial refinement — 11 December 2026

Subscription form, Evgeny Schwartz and Neurohub are removed from publication and their unused public images deleted. Their anchors remain in excludedAnchors to preserve the owner’s decision during future syncs. EchoWave logo and identity records form one explanatory section after the case applications; Saint Petersburg identity is likewise case-only. These three source rows do not become catalog cards. University communications now uses the Student council election image as its cover. All counts derive from visible records and current cases.

The About tote uses echowave-tote-clean.webp: the built-in cleanup supplied only a new alpha silhouette, intersected with the original alpha; original artwork RGB remains untouched. It sits in front of both posters, with a slight clockwise tilt around its handle tip at the rear poster edge. Matching scroll depth keeps the handle attached to that edge. The full-film files are unchanged. Preview segments: Vespera 27.1–33.3, wet black stone 7.2–12.0, then 33.3–43.0 (amber excluded); Fashion 15–22 and 33–41. Silent versioned MP4 previews and matching first-frame posters are local assets.

## Resume and typography refinement — 11 December 2026

The supplied official EN/RU resumes replace the previous PDFs without content edits. The hero Scroll to explore band is removed. Selected Work uses the first chapter’s rule as its single divider. The poster section uses the existing portrait Glorious Evolution artwork to show three vertical posters above Excellent Shot’s landscape artwork, capped at500px on desktop and stacked on phones. No works were added.

Visible HTML text uses centralized nonbreaking spacing for English/Russian short function words and prose em dashes. Descriptive heading separators use colons; the Vespera/VITIUM branded titles retain their original dashes. About’s English lead uses a colon, and the long Russian VITIUM clause is rephrased naturally. URLs, metadata and PDF bytes are not typeset.

## Playback and navigation refinement — 12 December 2026

Fashion’s silent preview now uses16–21s and33–41s. Its original full film is unchanged. Project cards and About objects open the case at its beginning; in-case section anchors remain available. Posters opens a dedicated catalogue filter; central home data defines its complete poster/application membership. Original source categories and the main all-projects destination remain intact.

Context-to-brief separation is48px desktop/36px phone. Empty brief labels/columns are omitted. The red hero disc is slightly inset beneath the coat clip, with a one-pixel photo adjustment. About uses echowave-tote-v14.webp: an extracted matte with original dark handle opacity restored and original artwork RGB preserved. A larger flower shares the tote’s depth and sits at its lower-right corner.

## Contextual entries and exclusive catalogue — 12 December 2026

Case buttons open the case beginning. Multi-part previews point to source sections, and VITIUM preview cards point to their print; standalone projects start at the beginning. Catalogue classification is exclusive: standalone posters have Posters as their catalogue category and are omitted from Digital/Print filters. Original source disciplines are retained in data and case content. Brand-series applications stay with their existing series rather than the standalone poster group.

Fashion now cuts16–20s directly into33.25–41s, removing the group-shot flash. The collage caption/rule is removed. Its repaired handle uses a newly extracted silhouette registered per row to the photographed outer edges, preserving original artwork RGB. Whole-word title wrapping and brand/subtitle blocks remove arbitrary internal word breaks; source metadata titles remain unchanged.

## T-shirt mockup replacement — 12 December 2026

The owner-supplied EchoWave black/white T-shirt mockups and Saint Petersburg floral T-shirt image replace only their previous flat T-shirt mockups. Native1448×1086 WebP images and780px thumbnails are local; captions and accessible text are bilingual. Tote imagery and case covers are unchanged. The three original PNGs were also uploaded directly to Notion and replaced in the corresponding existing image blocks on source pages350309bba77f80229b17d2509926c231 and350309bba77f806cb5a5d8f0c785aba7.

The collage notebook is above the tote at z-index6, including keyboard focus. Its position, dimensions, angle and scroll depth remain unchanged.
