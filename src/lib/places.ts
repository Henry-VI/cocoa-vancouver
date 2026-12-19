/**
 * The approved Cocoa events, for the map: each one's city and, once it has one, a link to its event
 * page. These come from the "Sanitized" table of a dedicated Airtable base that holds nothing but
 * this public information, synced from the main base so applicants' personal details never reach
 * this server (see AIRTABLE.md).
 */

import { AIRTABLE_BASE_ID, AIRTABLE_TOKEN } from "astro:env/server";
import { createAirtable } from "./airtable.ts";

const TABLE = "Sanitized";
const CITY_FIELD = "City";
const URL_FIELD = "Event Page URL";
const PLACES_CACHE_MS = 60_000;

// Both credentials are optional, so the site runs with no `.env` at all: an organizer building
// their city's page gets the whole site, with an empty map instead of an error. A public request,
// so a 429 fails fast and we serve the cached list rather than block for 30s and keep the base's
// rate limit from Hack Club's other tools
const airtable =
  AIRTABLE_TOKEN && AIRTABLE_BASE_ID
    ? createAirtable(AIRTABLE_TOKEN, AIRTABLE_BASE_ID, { rateLimitWaitMs: 0 })
    : undefined;

if (!airtable && import.meta.env.DEV) {
  console.info("No AIRTABLE_TOKEN/AIRTABLE_BASE_ID set, so the map has no pins. That's fine for building an event page; see .env.example if you need them.");
}

export interface EventPlace {
  city: string;
  /** The event's page, when it has one. Always an http(s) URL */
  url?: string;
}

// Only a real web link is kept, so a stray "javascript:" or typo never becomes a link on the map
const webUrl = (raw: string | undefined) => {
  try {
    const url = new URL(raw?.trim() ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
};

// The last list that loaded, served while a refresh is in flight or after one fails, so a blip at
// Airtable doesn't empty the map. `freshAt` is when it last loaded (or last failed to).
let lastGood: EventPlace[] | undefined;
let freshAt = 0;
let inFlight: Promise<EventPlace[]> | undefined;

/** Every approved event, one per city. Reads only the `City` and `Event Page URL` fields. */
export function getEventPlaces(): Promise<EventPlace[]> {
  // No credentials: an empty map, not an error
  if (!airtable) return Promise.resolve([]);
  if (lastGood && Date.now() - freshAt < PLACES_CACHE_MS) return Promise.resolve(lastGood);
  if (inFlight) return inFlight;

  inFlight = airtable
    .list<Partial<Record<typeof CITY_FIELD | typeof URL_FIELD, string>>>(TABLE, {
      fields: [CITY_FIELD, URL_FIELD],
    })
    .then((records) => {
      const unique = new Map<string, EventPlace>();
      for (const { fields } of records) {
        const city = fields[CITY_FIELD]?.trim();
        if (!city) continue;
        const url = webUrl(fields[URL_FIELD]);
        // A city listed twice keeps whichever row has a page link
        const key = city.toLowerCase();
        if (!unique.has(key) || (url && !unique.get(key)!.url)) unique.set(key, { city, url });
      }
      lastGood = [...unique.values()];
      freshAt = Date.now();
      return lastGood;
    })
    .catch((error) => {
      // A failed refresh keeps serving the last good list and waits the cache window before
      // trying again; only the very first load has nothing to fall back on
      freshAt = Date.now();
      if (lastGood) return lastGood;
      throw error;
    })
    .finally(() => {
      inFlight = undefined;
    });

  return inFlight;
}
