# Cocoa design guide

How Cocoa looks, how it's built, and how to work on it. Read this before changing anything visual
on the site. It records the decisions behind the current design, so new sections match the ones
already there.

Cocoa is a Hack Club website jam: teens build their first personal website at in-person events
across the US and Canada. The look is **cosy and hand-made**: chocolate browns, soft pastels, a
bubbly display font and outlines that look drawn by hand.

## Working on a design

New sections usually arrive as a screenshot of a Figma frame. When implementing one:

- **The checkered background is a placeholder.** The real background is the painted art in
  `SiteBackground` (see [Background](#background)). Don't give new sections a background of
  their own. Coloured blocks that are part of the design, like the footer, keep their colour.
- **Figma frames are 1920px wide.** Measure positions and sizes against 1920 and convert them to
  proportions (see [Sizing](#sizing-and-responsiveness)), never fixed pixels.
- **Make it responsive across the full range:** small phones (~320px), tablets, laptops, 1920
  desktops and 2560px+ monitors (the owner works on a 27" 1440p screen). Check at least 500,
  ~900, 1920 and 2560 wide.
- **Check Chromium and Firefox.** The owner browses in Firefox. Anything involving SVG filters,
  masks or clipping must be checked in both, because they have rendered differently here before.
- **Keep the design's copy word for word**, but list any typos or inconsistencies you spot (for
  example "orgainzing") in your reply so the owner can decide. Fix obvious typos in labels only
  when you say so.
- **Ask when something is missing** rather than inventing it: photos that aren't already in the
  repo, link URLs, or content the design implies but doesn't give. Placeholders are fine if the owner
  agrees; mark them with a `TODO` comment.
- **Don't commit** unless asked. The owner commits their own work.
- Always write **"Hack Club"**, never "Hackclub", "hack club" or "HackClub".

## Stack

- [Astro](https://astro.build) 7 with a single page, [src/pages/index.astro](src/pages/index.astro).
- Tailwind CSS v4, configured in CSS in [src/styles/global.css](src/styles/global.css) (`@theme`).
  There is no `tailwind.config` file.
- daisyUI 5 for standard components, themed to Cocoa (see [daisyUI](#daisyui)).
- Node 24 (pinned in `.nvmrc` and `.node-version`; Astro needs ≥ 22.23.4).
- Images are rendered with Astro's `<Image>` (or `WobblyImage`, below) so they're optimised.
  Images shared across the site live in `src/assets`. An event page keeps its own images in its
  own folder instead (`src/pages/<city>/logo.png`, `venue.jpg`), imported with a `./` path, so
  each city page is self-contained. Astro optimises them the same either way.

## Colour

Use the theme tokens, never raw hex values.

| Token | Hex | Used for |
| --- | --- | --- |
| `chocolate-300` | `#b88e80` | Card fills. Too faint for text on the painted background |
| `chocolate-500` | `#7a5547` | Default text colour, the footer background, the hero arrow, the hero date line and its star |
| `chocolate-700` | `#5c3d31` | Every outline, the arrows, hover text on white |
| `pastel-blue-300` / `500` / `700` | `#c4dfe4` / `#a3b8bd` / `#819598` | Primary button fill / hover / border, link hover colour on dark backgrounds |
| `pastel-yellow-300` | `#fdf3c1` | Headings on the brown footer |
| `pastel-yellow-700` | `#c4b66a` | Available, not used on the homepage (daisyUI's `warning`) |
| `pastel-pink-*` | `#f0a5b8` … | Available, not used yet |

- Text on brown fills (cards, footer) is **white**. Use `text-white/85` or `/75` for quieter text.
- The page sits on the painted background (pink sky to snow). Text straight on it is
  `chocolate-500` or darker; anything longer goes in a `Card`.

## Background

The painted art (`src/assets/site-bg.png`, 2560 × 8085) is drawn by
[SiteBackground.astro](src/components/SiteBackground.astro) behind everything above the footer.

- **It covers the page and keeps its top**, so the sky is always behind the hero, like
  `background-size: cover; background-position: top`. The art is about 1:3.2, close to the page
  from 1440 to 1920 wide. Phones and tablets are much taller, so they show a strip down the
  middle. Very wide screens lose some snow at the bottom.
- **The bottom fades to white** into the gap above the footer, wherever the art gets cut.
- **It's an optimised `<picture>`, not a CSS background:** AVIF with a WebP fallback, a centre
  crop for screens under 768 and under 1280 (they never show the sides), and 1920 or 2560 wide on
  desktops. That's 70–230 kB instead of the 7.4 MB PNG. If the art changes, keep the file name
  or update the import, and check the crops still cover the middle of the picture.
- **The art is busy**, so check new text on it at 375, 1440 and 2560 wide, where different parts
  of the picture sit behind each section.

## Typography

Fonts load from Google Fonts in [src/layouts/Layout.astro](src/layouts/Layout.astro).

- **Cherry Bomb One** (`font-display`): headings, card titles, the nav. Never for body text.
- **Fredoka** (`font-sans`, the default): everything else.
  - Regular (400): body copy and answers.
  - Medium (`font-medium`, 500): the hero date line, footer links.
  - Semibold (`font-semibold`, 600): the email form and buttons, FAQ questions, footer credits.

Use the type tokens instead of picking sizes:

| Token | Use |
| --- | --- |
| `text-nav`, `text-hero`, `text-hero-sub`, `text-cta` | The hero only (sized to the viewport) |
| `text-section-title` | Large section titles |
| `text-card-heading` | Prominent card headings: event names, the FAQ title, past-events heading |
| `text-card-title` | Normal card titles ("Step 1", "What's Cocoa?") |
| `text-card-body` | Body copy inside cards |

## Sizing and responsiveness

- **The page stops widening at 1920px.** Each section's wrapper uses
  `mx-auto max-w-page px-gutter`. Beyond 1920 the 1920 layout is shown centred, with the painted
  background still filling the full width. That's intentional and fixes layouts breaking on large monitors.
- **Use `--page-vw` instead of `vw`** for anything that should scale with the page width. It acts
  like `1vw` but stops at 1920px. Raw `vw` keeps growing and breaks the layout on wide screens.
  For example: `lg:w-[min(calc(27*var(--page-vw)),55vh)]`.
- **Sections below the hero are `@container`s** and size their contents in `cqw` (percentages
  of the section's width), usually as `clamp(min, Ncqw, max)` so they never get too small or
  too big. This keeps the Figma proportions at every width. Convert Figma measurements with
  `size ÷ 1728 × 100` (1728 = 1920 minus the gutters) to get `cqw`.
- **Breakpoints:**
  - Mobile: one column, content capped at `max-w-md`–`max-w-2xl` and centred.
  - `md` (768px): grids may go to 2–3 columns.
  - `lg` (1024px): the desktop layout from Figma.
- **Vertical spacing between blocks** uses `vh` (`py-[6vh]`, `gap-[4vh]`) on mobile, and `cqw`
  from `lg` up.
- **Decorative arrows are hidden below `lg`** (`hidden lg:block`).
- **Interleaved layouts** (the zigzag steps) keep a sensible order in the source for mobile and
  rearrange on desktop with `lg:col-start-*` and `lg:grid-flow-row-dense`.

## The hand-drawn look

The signature of the design is the **wobbly outline**: a thick `chocolate-700` line whose edges
have broad lumps plus small rounded scallops, and whose thickness varies slightly, like a marker
drawing. Anything with an outline should use it, not a CSS border.

It's plain generated geometry from [src/lib/wobble.ts](src/lib/wobble.ts). **Don't use SVG
filters (`feTurbulence` / `feDisplacementMap`) for it.** Firefox and Chrome render them with very
different strength, which is why this code exists.

| Need | Use |
| --- | --- |
| A box with an outline and brown fill (cards, headings) | `<Card>` ([Card.astro](src/components/Card.astro)): padding, white text, outline included |
| An outline behind custom content (form, FAQ row) | `<Outline class="[rx:…] [stroke-width:…]" />` inside a `relative isolate` parent ([Outline.astro](src/components/Outline.astro)). Pass `fill="fill-pastel-…"` for a pastel fill instead of brown |
| A screenshot of a website in a hand-drawn browser window | `<SiteWindow src alt address fill seed />` ([SiteWindow.astro](src/components/SiteWindow.astro)), with a 16:10 screenshot |
| A photo or map with a rounded wobbly frame | `<WobblyImage src alt radius strokeWidth seed />` ([WobblyImage.astro](src/components/WobblyImage.astro)) |
| An arrow or other drawn line | `wobblyLine(cubic(...) or polyline(...), strokeWidth, seed)` rendered as `<path fill="currentColor">` |
| A wavy top edge on a coloured block | `wobblyEdge(width, height, seed)`, as on the footer |

Notes:

- **`Outline` redraws itself in the browser** (a small script with a `ResizeObserver`), so it
  fits whatever size its parent becomes. It reads `rx` and `stroke-width` from its own classes.
- **`WobblyImage`, arrows and edges are generated at build time.** Give each a **unique `seed`**:
  it picks the wobble and, for images, the clip path id. Use a block of numbers per section
  (100s for the hero, 300s for steps, 500s for events…).
- **Typical sizes:** card outlines `clamp(5px,0.6cqw,10px)` thick with a `clamp(1rem,1.7cqw,2rem)`
  radius. Photo frames 6px thick with a radius of about 30 (in the image's own pixels). Arrows
  5–7 units thick.
- **`<details>` hides everything except its `<summary>` while closed**, including an outline
  placed inside it. Put the `Outline` on a wrapper around the `<details>` (see the FAQ).
- **Photos come from [photos.hackclub.com](https://photos.hackclub.com/)** and are plain
  rectangles, so every photo gets `WobblyImage`. Crop them to 4:3 (event cards use 374:238) at
  about 1200px wide, and pass `frameWidth` (400 for 4:3, 374 for event cards): the wobble is
  tuned for frames a few hundred units wide and would flatten to a straight line at full size.

## daisyUI

daisyUI is set up with a single custom theme, `cocoa`, in [src/styles/global.css](src/styles/global.css).
It's the only theme (the stock ones are off), so **any daisyUI component already uses the Cocoa
palette**. Reach for daisyUI for standard UI (buttons, inputs, collapses, badges, modals, tooltips,
alerts…) instead of building it from scratch, and keep the wobbly components for anything outlined.

The theme maps daisyUI's colour roles to Cocoa tokens (it references them, so change a colour in
`@theme` and daisyUI follows):

| daisyUI role | Cocoa token | Meaning here |
| --- | --- | --- |
| `base-100` / `200` / `300` | white / `pastel-yellow-300` / `pastel-yellow-500` | Page and soft surfaces |
| `base-content` | `chocolate-500` | Default text |
| `primary` | `pastel-blue-300` (text `chocolate-700`) | Main call to action |
| `secondary` | `chocolate-300` (text white) | Card-coloured elements |
| `accent` | `pastel-yellow-300` (text `chocolate-700`) | Highlights |
| `neutral` | `chocolate-700` (text white) | Dark elements, outlines |
| `info` / `success` / `warning` / `error` | `pastel-blue-300` / `pastel-yellow-500` / `pastel-yellow-700` / `pastel-pink-300` | States (the palette has no green or red) |

The shape settings:
- Fields and buttons are pills: `--radius-field: 9999px`.
- Boxes have `1.75rem` corners.
- Borders are `2px`.
- Shadows and grain are off (`--depth: 0`, `--noise: 0`), to keep the look flat and hand-made.

A few component defaults are adjusted below the theme, in `@layer utilities` inside `:where()`.
They beat daisyUI's own styles but have no specificity, so **a Tailwind class on the element
always wins**:

- **`.btn` scales with its text** (`height: auto`, padding and border in `em`) instead of
  daisyUI's fixed heights. Size a button by setting the font size on it or its parent (for
  example `text-cta`), not with `btn-sm`/`btn-lg`.
- **`.btn-primary`** gets the `pastel-blue-700` border and `pastel-blue-500` hover.
- **`.collapse`** has no radius or padding of its own. The markup sets them to match the
  hand-drawn outline drawn around it.
- **`.link`** underlines sit 2px below the text.

If you add a component that doesn't look Cocoa out of the box, add a default for it here the same
way, rather than repeating the same classes on every use.

## Components and patterns

- **Section headings** sit in their own `Card`, as in "Here's how you can get involved!",
  "Frequently Asked Questions" and the past-events heading.
- **The showcase** ("This is what you can learn to make!") is pastel on purpose, to break up
  the brown: a `pastel-yellow-300` heading (an `Outline` with a pastel fill and `chocolate-700`
  text) and `SiteWindow`s in blue, pink and yellow, tilted slightly like pinned-up pictures.
  Keep pastels for sections like this, not for ordinary cards. Screenshots are cropped to 16:10
  with the content centred; sites with a plain background are padded with that colour rather
  than cut.
- **Primary button:** `btn btn-primary`.
- **Secondary button on brown:** `btn btn-outline border-white text-white hover:border-white
  hover:bg-white hover:text-chocolate-700`.
- **Link hover:**
  - Text on brown turns `pastel-blue-300`. List links also slide `translate-x-1`.
  - Inline credit links draw an underline in from the left.
  - Link cards tilt and grow slightly (`hover:-rotate-[0.5deg] hover:scale-[1.01]`).
- **Keyboard focus** must be visible wherever hover is styled (`focus-visible:` variants).
- **Expandable content** is a daisyUI collapse on native `<details>`/`<summary>`
  (`collapse`, `collapse-title`, `collapse-content`). It needs no JavaScript and animates open.
  Separate column stacks keep opening one item from shifting the other column. Give a group's
  `<details>` the same `name` (the FAQ uses `name="faq"`) so only one is open at a time.
- **Links inside HTML strings** (FAQ answers) are styled from the parent with `[&_a]:link`.
- **Copy in data arrays** (`steps`, `events`, `faqColumns`, `linkGroups`) in the page frontmatter,
  so editing content doesn't mean touching markup. FAQ answers are trusted HTML strings
  (`set:html`) so they can hold links.
- **Popups** are a daisyUI `modal` on a native `<dialog>`, with a `Card` inside a transparent
  `modal-box` and a `modal-backdrop` form so clicking outside closes it. They sit outside any
  section, so use `text-popup-title` / `text-popup-body` rather than the card tokens. The big
  event map is the one exception: its `modal-box` holds a framed map instead of a `Card`.
- **The hero map** (`EventMap`) is a Leaflet map of OpenStreetMap tiles, clipped to a wobbly
  frame that its script redraws on resize. Pins come from `/api/map-pins.json`. Its tiles load at
  low priority (via a `createTile` override) so the painted background and photos download first.
  Clicking a pin opens a Leaflet popup (styled as a small pastel-yellow card) with the event's
  name and a link to its page. Clicking anywhere else on the map, or its expand button, opens a
  bigger copy in a modal. The big map is only built on first open, and its pins are in the tab
  order; the small map's aren't, since the hero would otherwise have dozens of tab stops.
- **Section ids** match the nav and footer links: `#about`, `#get-involved`, `#showcase`,
  `#past-events`, `#faq`, plus `#map` and `#email` in the hero.

## Motion

Motion is subtle: small distances (under 1rem), tilts under 1°, a barely-there spring. The page
should feel sketched in, not slick, and if you notice the motion before the content, it's too much. All of it is off
when the device asks for reduced motion. The styles live in `global.css`; use the `ease-bounce`
token (`--ease-bounce`) for anything that settles or springs.

- **Scroll-in:** add `data-reveal` to a card, photo or list item below the hero (`Card` and
  `WobblyImage` take it as a prop). It rises, untilts and fades in when it scrolls into view, and
  things arriving together are staggered. The script is in `Layout`.
- **Arrows draw themselves in:** use `<DrawnArrow lines={[cubic(…), polyline(…)]} …/>`
  ([DrawnArrow.astro](src/components/DrawnArrow.astro)), not raw `wobblyLine` paths.
- **FAQ answers** fade and drift down into place as a question opens (`animate-answer-in`).
- **Hover and press:** buttons squish when pressed, photos lean with `photo-tilt-left` or
  `photo-tilt-right`, and link cards and the FAQ arrow use `ease-bounce`. New map pins drop in
  with `animate-pin-drop`.
- **Outlines don't move.** Hand-drawn outlines and edges stay still: no boiling or redrawing
  animation.
- **Don't animate text while it's being read**, or anything in the hero besides its arrow and
  the map pins.

## Accessibility

- Every image needs real alt text that describes the photo. `WobblyImage` turns it into an
  `aria-label` on the SVG.
- Decorative SVGs (arrows, edges, icons) get `aria-hidden="true"`.
- Keep text contrast readable: white on brown, `chocolate-500` or darker on white or the painted
  background. Don't use `chocolate-300` for text on brown or on the background.
- The painted background is decorative: an empty `alt` and `aria-hidden`.

## Code style

- Match the surrounding code: Tailwind classes inline, short comments that explain *why* (not
  *what*), the same naming.
- Add new design values as `@theme` tokens in `global.css` rather than repeating arbitrary
  values. Watch for name clashes between namespaces: `--spacing-page` once overrode `max-w-page`,
  which is why the gutter is `--spacing-gutter`.

## Checking your work

There's no test suite, so check visually. One way, from the repo root:

```sh
npm run build && npx astro preview --port 4329
# Chromium (Edge on this machine):
msedge --headless --hide-scrollbars --window-size=1920,1080 --screenshot=out.png http://localhost:4329/
# Firefox (Developer Edition here), with a throwaway profile:
firefox -headless -no-remote -profile <tmp-dir> -screenshot out.png -window-size 1920,1080 http://localhost:4329/
```

- **The hero is a full viewport tall**, so headless screenshots never reach the sections below
  it. Copy `dist/index.html` to a test page that hides the other sections with CSS. Don't cut
  them out of the HTML: the `Outline` script is inlined next to its first use, in the hero.
- **Delete test pages from `dist/`** and stop the preview server when you're done.
