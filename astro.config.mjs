// @ts-check
import { defineConfig, envField } from "astro/config";
import node from "@astrojs/node";
import tailwindcss from "@tailwindcss/vite";
import { readFile, writeFile } from "node:fs/promises";

// Astro links each page's scripts but not the chunks they import (such as the shared
// `wobble` code), so the browser only finds those once a script has downloaded: one extra
// round trip before the map can start. After the build, this adds a `modulepreload` for every
// chunk a prerendered page's scripts import, so they all download at once.
const preloadScriptImports = {
  name: "preload-script-imports",
  hooks: {
    "astro:build:done": async ({ dir, pages }) => {
      const imports = new Map();
      // The static imports of one chunk and theirs in turn, as /_astro/ URLs. Bundled chunks
      // import each other with relative paths, so only "./" imports are followed
      const importsOf = async (url, seen = new Set()) => {
        if (!imports.has(url)) {
          const code = await readFile(new URL(`.${url}`, dir), "utf8");
          const found = code.matchAll(/(?:^|[;}])\s*import\s*(?:[\w$*{},\s]+from\s*)?["']\.\/([^"']+\.js)["']/g);
          imports.set(url, [...found].map((m) => new URL(m[1], `file://${url}`).pathname));
        }
        for (const dep of imports.get(url)) {
          if (!seen.has(dep)) {
            seen.add(dep);
            await importsOf(dep, seen);
          }
        }
        return seen;
      };

      for (const { pathname } of pages) {
        const file = new URL(`${pathname}${pathname === "" || pathname.endsWith("/") ? "" : "/"}index.html`, dir);
        let html;
        try {
          html = await readFile(file, "utf8");
        } catch {
          continue; // rendered on request, so there's no HTML file to add to
        }
        const preloads = new Set();
        for (const [, src] of html.matchAll(/<script type="module" src="(\/_astro\/[^"]+\.js)"/g)) {
          for (const dep of await importsOf(src)) preloads.add(dep);
        }
        if (!preloads.size) continue;
        const links = [...preloads].map((href) => `<link rel="modulepreload" href="${href}">`).join("");
        await writeFile(file, html.replace("</head>", `${links}</head>`));
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // Every route renders on the server, except the homepage, which opts back into being static
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [preloadScriptImports],
  // Read at runtime from the environment (or `.env` in dev), never bundled into the build.
  // Both are optional so the site runs with no `.env` at all: an organizer can clone the repo,
  // build their city's page and preview the whole site without credentials. Without them the
  // homepage map simply has no pins (see src/lib/places.ts); everything else is unaffected.
  env: {
    schema: {
      AIRTABLE_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      AIRTABLE_BASE_ID: envField.string({ context: "server", access: "secret", startsWith: "app", optional: true }),
    },
  },
  // A warm, light code theme that sits well on the organizer guide's white pages
  markdown: {
    shikiConfig: { theme: "rose-pine-dawn" },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
