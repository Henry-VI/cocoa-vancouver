import type { ImageMetadata } from "astro";

export type Sponsor = { name?: string; logo?: string; alt: string; url?: string };

// Turns an event page's `sponsors` list into logos ready to show, in the order they're listed.
// A full https:// URL is shown as it is; anything else must be an image in the page's folder,
// looked up in `folderImages` (the page's own `import.meta.glob`, since a glob is relative to
// the file that calls it). Sponsors without a logo are skipped.
//
// A logo that isn't in the folder is left out with a warning in the build log instead of
// throwing: city pages are prerendered, so one page's error would fail the whole build and
// stop every other city's page from deploying.
export function resolveSponsors(sponsors: Sponsor[], folderImages: Record<string, ImageMetadata>) {
  return sponsors.flatMap(({ name, logo, alt, url }) => {
    const path = logo?.trim();
    if (!path) return [];
    if (/^https?:\/\//.test(path)) return [{ name, src: path as string | ImageMetadata, alt, url }];
    const src = folderImages[path.startsWith("./") ? path : `./${path}`];
    if (!src) {
      console.warn(
        `Sponsor logo "${logo}" isn't in this event's folder, so it's left off the page. Put the image next to index.astro and write its path like "./logo-name.png".`,
      );
      return [];
    }
    return [{ name, src, alt, url }];
  });
}
