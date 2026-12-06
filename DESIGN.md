---
name: "Corrozie — Anastasia Darycheva"
description: "An editorial portfolio for digital and graphic design."
colors:
  ground: "#111111"
  surface: "#191919"
  ink: "#f2f0eb"
  muted: "#b3b0aa"
  line: "#343434"
  accent: "#ff5147"
  portrait-red: "#c92e29"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial, sans-serif"
    fontSize: "clamp(90px, 9.3vw, 156px)"
    fontWeight: 600
    lineHeight: 0.91
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Barlow Condensed, Arial, sans-serif"
    fontSize: "clamp(56px, 6.7vw, 100px)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.65
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  reading-body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  reading-lead:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(22px, 2.1vw, 30px)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  label:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.65
  button:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.65
rounded:
  square: "0px"
  circle: "50%"
spacing:
  gutter: "clamp(22px, 5vw, 88px)"
  section: "112px"
  section-compact: "85px"
  section-mobile: "64px"
  work-row: "56px"
  work-column: "32px"
  caption-top: "18px"
  control-block: "12px"
  control-inline: "22px"
  case-body-top: "84px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.button}"
    rounded: "{rounded.square}"
    padding: "12px 22px"
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ground}"
  text-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
  navigation:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  nav-contact:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0px 20px"
  nav-contact-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  filter:
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "8px 18px"
  filter-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  project-entry:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
  project-open:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.circle}"
    width: "47px"
    height: "47px"
  contact-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "15px 0px"
  case-nav:
    textColor: "{colors.muted}"
---

# Design System: Corrozie

## Overview

**Creative North Star: "The Personal Design Index"**

A portrait poster opens into an editorial collection of work. Condensed, uppercase headings give the portfolio its direct voice; warm paper-colored text and quiet captions let substantial project imagery lead. The graphite ground stays continuous across the introduction, work index and case narratives.

The supplied monochrome portrait is an identity asset: preserve its face, silhouette and photographic texture. The vermilion block, fine orbit and small asterisk belong to the portfolio's frame; each project's original imagery keeps its own visual identity. Captions make authorship and project type visible without adding unsupported commercial authority.

**Key Characteristics:**

- Oversized condensed typography paired with calm sans-serif reading text.
- Graphite ground, warm paper ink and a deliberate vermilion accent.
- Real artwork in square-cornered frames with captions outside the image.
- Editorial alignment, open spacing and fine rules instead of raised cards.
- Brief, optional movement with persistent touch and keyboard access.

Captured from `src/styles.css`, `scripts/build.mjs` and `src/main.js`, with the durable identity constraints in `PRODUCT.md`. Checked against the desktop, tablet and mobile captures in `.impeccable/review/`. The frontmatter records implemented values; responsive variants and behavior are described below.

## Colors

Warm neutrals give the work a quiet surround; the single bright accent identifies the author and signals interaction.

### Primary

- **Vermilion** (`accent`): emphasized surname and heading fragments, the asterisk, fine portrait orbit, selection, focus outlines and interactive hover states.
- **Portrait Red** (`portrait-red`): the deeper, solid rectangle behind the monochrome portrait. It provides mass while the brighter accent carries the line and type.

### Neutral

- **Graphite** (`ground`): the continuous page ground and dark text on light controls.
- **Raised Graphite** (`surface`): image loading grounds and case-image surrounds; it is a tonal support, not a raised card.
- **Warm Paper** (`ink`): primary text, default primary buttons, selected filters and circular project arrows.
- **Stone** (`muted`): reading paragraphs, supporting copy, dates and metadata.
- **Hairline Graphite** (`line`): structural dividers between navigation, sections, captions and narrative rows.

**The Work Keeps Its Color Rule.** Portfolio chrome uses graphite, paper and vermilion; project artwork keeps its own palette.

## Typography

**Display Font:** Barlow Condensed, with Arial and sans-serif fallbacks. The locally hosted face is weight 600.

**Body Font:** Manrope, with Arial and sans-serif fallbacks. The locally hosted variable face covers weights 200–800; the interface uses 400, 500, 600 and the wordmark's 700.

The contrast is between tall, forceful title forms and clear, unhurried prose. Labels use the body family; there is no separate mono face or manufactured all-caps label system.

### Hierarchy

- **Display:** the `display` token sets the two-line name. Keep the explicit line breaks and uppercase treatment. The case title adapts this role with `clamp(76px, 10vw, 148px)` at line height `.95`; the work-index title uses `clamp(90px, 12vw, 176px)` at `.9`.
- **Headline:** the `headline` token carries section headings. Contact uses the same face with its own larger fluid size. Case narrative headings use a quieter fixed size (`44px`, line height `1.05`).
- **Title:** the `title` token identifies projects. Titles stay in normal case and sit below the artwork, separate from metadata.
- **Body:** the `body` token supplies the base rhythm. Case paragraphs use `reading-body` and a maximum width of `760px`; the `reading-lead` token introduces the brief. Supporting paragraphs use Stone.
- **Label:** the `label` token describes desktop navigation; other captions and metadata step down to `11–12px`. Primary actions use the distinct `button` role.

**The Two Voices Rule.** Barlow Condensed carries uppercase display and section titles; Manrope carries navigation, captions and reading.

## Layout

A shared centered wrapper uses the `gutter` token and a maximum content width of `1440px`. Header, section rules, artwork and footer align to its outer edges. Spacing is role-based rather than a claimed universal numerical scale; use the frontmatter's observed section, grid and control values.

The desktop header is `94px` high. The introduction uses two columns (`1.04fr 1fr`), with the copy and original portrait each having a clear field. Work entries use a two-column grid; a wide entry spans both columns and changes its image ratio from `1.4` to `2.1`. The about area pairs a heading column with a wider narrative column. The contact links follow a `1.7fr 1fr` split.

Case pages prioritize reading. The narrative sits beside a `220px` sticky contents column with an `8%` gap; metadata uses four columns. Image covers use `object-fit: contain`, galleries keep full-width images, and decision rows pair a short title with a longer explanation.

- At `1100px` and below, the introduction, navigation gaps and section spacing compress; the case contents column becomes `160px` with a `5%` gap.
- At `760px` and below, navigation becomes an in-flow dropdown below the header, major grids stack, metadata becomes two columns and the case contents become a wrapping row. The header becomes `76px`. Section spacing uses `section-mobile`; work images all use the `1.4` ratio.
- Mobile title sizing, an ordered copy-then-portrait flow and a two-column action row preserve a clear reading sequence. The final mobile portrait stage is `340px` high. The inherited gutter never drops below `22px`.
- At `360px` and below, display and section type step down again; skills become a single column. At `1650px` and above, the hero settles at its full desktop height and maximum name size.

## Elevation & Depth

The interface uses no decorative box shadows. Depth comes from the contrast of original artwork, slight changes of dark ground, thin borders, overlap within the portrait composition and generous space between entries. The image viewer uses a near-black native modal and an opaque-dark backdrop; it does not introduce a floating-card aesthetic.

**The Flat Frame Rule.** Images and text sit on a continuous dark ground, separated by whitespace and hairlines; reserve circles for directional controls and the portrait orbit.

## Shapes

Frames, primary actions, filter controls and outlined navigation actions have square corners. Circles are localized: the project-opening arrow, the portrait orbit, its small marker and the discipline dot. Borders are thin and restrained. The portrait rectangle stays geometric while the original cutout can cross its left edge on larger screens; its photograph is never replaced with an illustration or synthetic face.

## Components

### Primary actions and text links

The primary action is a Warm Paper rectangle with Graphite text, a small inline arrow and a minimum height of `50px`. Hover changes the ground to Vermilion and lifts it by `2px`; pressing restores its position. Text links use a quiet bottom rule and a minimum height of `44px`, turning the text and rule Vermilion on hover. Keep arrows inline SVGs.

Every anchor, button and summary has the shared keyboard focus treatment: a `2px` Vermilion outline with a `6px` offset. The visible skip link follows the same palette. Links remain understandable without hover.

### Navigation

Desktop navigation is a compact horizontal row. Text items reveal a fine accent underline on hover; the contact item is a square outlined action that fills Warm Paper on hover. On mobile, the Menu button exposes the same links in a full-width dark dropdown. Its two lines rotate into a close mark. The menu closes on link selection, Escape or an outside click; Escape restores focus to its trigger.

### Project entries

Each project is one linked image-and-caption group, not a padded panel. Artwork fills a clipped frame; the title, project type and year sit outside it. A light circular arrow sits in the lower-right corner. Hover scales the image only slightly (`1.025`) within its frame and turns the arrow accent while rotating it. The entire entry retains the shared focus outline. Keep the supplied artwork and truthful context visible.

### Category controls

The work index uses square, outlined filter buttons with a `44px` minimum height. The selected button fills Warm Paper and uses Graphite text; hover accents the border. Selection is expressed through `aria-pressed`, and filtering announces the resulting project count. There are no text-input or form-field primitives in the current portfolio.

### Case narrative and image viewer

Contents links use Stone and turn Vermilion on hover. Narrative sections, decisions and outcome use headings, body copy and hairline separation. The image zoom control is a full-width button with a small dark bordered label. The native image dialog can close through its visible button, Escape or the surrounding backdrop, then restores focus to the originating image control. Keep the image's descriptive alternative text.

### Contact

Contact actions are large text links on a single bottom rule with an arrow at the right edge. They turn Vermilion on hover and retain the shared keyboard outline. Email and Telegram remain actual links rather than a simulated contact form.

### Motion

Entrance movement is brief: copy fades upward over `.8s`, the portrait enters over `1s`, and scroll reveals use `.7s` opacity and translation transitions. Reveals are progressively enabled only when the observer exists; content is present without JavaScript. Images scale over `.65s`; controls use `.2–.25s`. The fine portrait orbit follows the pointer gently only for a fine hover-capable pointer and returns to center on leave. Native scrolling remains intact.

When reduced motion is requested, CSS disables animations and transitions, removes reveal and orbit transforms, and uses automatic rather than smooth scrolling. JavaScript also keeps reveals visible and skips pointer movement.

## Do's and Don'ts

### Do:

- **Do** use the shared outer edges and continuous Graphite ground across pages.
- **Do** keep Barlow Condensed for uppercase display titles and Manrope for reading and controls.
- **Do** preserve the supplied monochrome portrait and original project artwork.
- **Do** place project titles, dates and honest authorship context beside the work.
- **Do** preserve the visible focus outline, touch-sized controls and reduced-motion behavior.

### Don't:

- **Don't** wrap every work entry in a rounded or shadowed card.
- **Don't** recolor project screenshots to match the portfolio's accent.
- **Don't** replace the photographic portrait with a generated interpretation.
- **Don't** hide essential context or navigation behind a hover-only treatment.
- **Don't** add fabricated client logos, commercial credentials, performance metrics or a fake contact form.
