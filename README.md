# Cocoa

The main site for [Cocoa](https://cocoa.hackclub.com), a beginner-friendly website jam by Hack Club.

This repo is the public site: the homepage, and a template to help you create your event's page

## Running it locally

You'll need [Node 24](https://nodejs.org) (Astro needs ≥ 22.23.4).

```sh
npm install
npm run dev    # Dev server runs at http://localhost:4321
```

The site will run fine with no configuration needed, but you'll notice that the map will be empty! This is because the repo is missing the Airtable PAT token required to pull the list of events and their locations from the database.

| Command | What it does |
| --- | --- |
| `npm install` | Install any required packages and dependencies, (You'll need to run this command the first time you run the dev server, otherwise it will fail)  |
| `npm run dev` | Dev server at http://localhost:4321 |

## Adding your city's event page

Organizing a Cocoa? Follow the steps below to copy the template and setup your city's event page. Please keep any photos, assets etc, inside your event's folder! We encourage you to add your own spin on the template, or create something new entirely. Regardless, please keep the original Cocoa footer intact - there's some important links on there that we need to keep on every page!

1. **Copy the whole [`src/pages/template/`](src/pages/template/) folder** and rename the copy
   after your city, lowercase, keeping the `index.astro` inside it:

   That becomes `cocoa.hackclub.com/[your-event]`. Copy the folder rather than just the file — the
   imports may break if you move the index.astro file outside the folder.

2. **Fill in the `event` block** at the top of your new `index.astro`. Everything you need to
   change is marked `▶ TODO`: your city, the date and times, the venue and its Google Maps link,
   a one-line welcome, your schedule, your sponsors, and any FAQs specific to your event.

   Here's a snippet of some of the many options you can change:
   ```
      // ───────────────────────────────────────────────────────────────────────────
      //  EDIT EVERYTHING BELOW.  This is your event's content; the page reads from it.
      // ───────────────────────────────────────────────────────────────────────────
      const event = {
        // ▶ TODO: your city. Shown in the title, hero and browser tab.
        city: "[Your City]",
      
        // ▶ TODO: the date(s) of your event. Keep the format consistent with the main site.
        date: "Jan 16th–17th, 2027",
      
        // ▶ TODO: the hours on the day, e.g. "10:00 AM – 6:00 PM".
        time: "[Start time] – [End time]",
   ```

3. **Swap the venue photo.** Your folder comes with a placeholder `venue.jpg`. Replace it with a
   photo of your own venue, cropped to 4:3 at around 1200px wide — if you don't have one yet,
   there are plenty from past events at
   [photos.hackclub.com](https://photos.hackclub.com).

   The simplest way is to just overwrite `venue.jpg` and change nothing else. If you'd rather
   name it something else, or add more photos, keep them in your folder and import them with a
   `./` path:

   ```js
   import venuePhoto from "./venue.jpg";          // the placeholder
   import venuePhoto from "./lincoln-library.jpg"; // your own, same folder
   ```

   Keep photos in your own folder rather than `src/assets` — that way your page is
   self-contained, and nobody has to guess which images belong to which city. Astro optimises
   them just the same, and two cities can both have a `venue.jpg` without clashing.

4. **Swap the logo.** Your folder also has a `logo.png`, which is the
   standard Cocoa logo. If your event has its own version,
   overwrite `logo.png` the same way you did the photo (transparent png), and
   update the logo's alt text in `index.astro` if your version reads differently.

5. **Add your sponsors (optional).** If your event has sponsors, show them off in the
   "Thanks to our sponsors!" section. Put each sponsor's logo in your folder, then add a line for
   each one to the `sponsors` list in the `event` block:

   ```js
   sponsors: [
     { name: "Acme Corp", logo: "./acme.png", alt: "Acme Corp", url: "https://acme.com" },
     { name: "Main Street Bakery", logo: "./bakery.svg", alt: "Main Street Bakery", url: "https://mainstreetbakery.com" },
   ],
   ```

   - **`name`** is the sponsor's name, shown under their logo. Leave it as `""` to show just
     the logo (handy when the logo already spells out the name).
   - **`logo`** is the path to the image in your folder, starting with `./`. PNG, JPG, WebP,
     AVIF and SVG all work. Go for a logo with a **transparent background**: logos sit on a
     light blue tile, so a white background shows up as a white box.
   - **`alt`** is the sponsor's name, so people using screen readers know who it is.
   - **`url`** is the sponsor's website. Clicking the logo opens it in a new tab. Leave it as
     `""` if they don't have one, and the logo and name just won't be a link.

   Add as many as you like: the logos shrink to fit the more there are. One sponsor gets one
   big tile, five or more wrap into rows of smaller ones.

   Your folder comes with a placeholder: an entry called "Your sponsor's name" using
   `sponsor-logo.png`. Replace it with your real sponsors and delete the file. **No sponsors?** Empty the list (`sponsors: []`) and
   the whole section disappears from your page.

   If a logo path is wrong, the build stops and tells you which logo it couldn't find. Check
   the file is in your folder and the name matches exactly, including the extension.

6. **Have a look.** Run `npm run dev` and open `http://localhost:4321/toronto`.

7. **Open a pull request.** Someone will review it and get it live.

One thing not to change: the sign-up link is shared across every event page and set once in
`src/lib/site.ts`, so leave it out of your copy.

Curious what you're starting from? The template renders as-is at `/template`.

## Project layout

- `src/pages/index.astro` — the homepage, section by section, with its copy in data arrays
- `src/content/docs/` — the organizer guide, as Markdown
- `src/components/` — the hand-drawn look: `Card`, `Outline`, `WobblyImage`, `SiteWindow`,
  `EventMap`, `Footer`
- `src/lib/wobble.ts` — generates the hand-drawn outlines, lines and edges
- `src/styles/global.css` — design tokens and the daisyUI theme

[DESIGN.md](DESIGN.md) is the design guide: the palette, the type scale, how the hand-drawn
outlines work and how to keep a new section consistent with the rest. It was orignally written by AI, for AI, but it's a useful starting point for if you want to build something consistent with the stock Cocoa theme. We encourage you to play around and make your city's page your own though!

## Contributing

Pull requests are welcome, especially city pages and fixes to the organizer guide.

Questions? Ask in `#cocoa` on the [Hack Club Slack](https://hackclub.com/slack), or email
[cocoa@hackclub.com](mailto:cocoa@hackclub.com).

## License

The **source code** in this repo is MIT licensed — see [LICENSE](LICENSE).

The **contents of `src/assets/` are not**. That folder holds photographs of real people at Hack
Club events and screenshots of personal websites their authors made. Those remain the property of
their respective owners and aren't covered by the MIT grant above. The
Cocoa and Hack Club names and logos aren't covered either.
