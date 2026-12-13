/**
 * Prints the live schema of the Airtable base: every table and its fields, with select options,
 * linked tables and formulas. Read-only, so it's safe to run at any time.
 *
 *   npm run schema              (every table)
 *   npm run schema -- Events    (one or more tables, by name)
 *   npm run schema -- --json    (Airtable's raw response, for details not printed here)
 *
 * Reads AIRTABLE_TOKEN and AIRTABLE_BASE_ID from `.env`. The token needs `schema.bases:read`.
 */

import { env, argv, exit } from "node:process";

interface Field {
  id: string;
  name: string;
  type: string;
  description?: string;
  options?: {
    choices?: { name: string }[];
    linkedTableId?: string;
    formula?: string;
    result?: { type: string };
    prefersSingleRecordLink?: boolean;
  };
}

interface Table {
  id: string;
  name: string;
  primaryFieldId: string;
  fields: Field[];
}

const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = env;
if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
  console.error("Set AIRTABLE_TOKEN and AIRTABLE_BASE_ID in .env first (see .env.example).");
  exit(1);
}

const response = await fetch(`https://api.airtable.com/v0/meta/bases/${AIRTABLE_BASE_ID}/tables`, {
  headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
});
if (!response.ok) {
  console.error(`Airtable returned ${response.status}: ${await response.text()}`);
  exit(1);
}

const { tables } = (await response.json()) as { tables: Table[] };
const args = argv.slice(2);
const wanted = args.filter((arg) => !arg.startsWith("--"));
const shown = wanted.length ? tables.filter((t) => wanted.includes(t.name)) : tables;

const missing = wanted.filter((name) => !tables.some((t) => t.name === name));
if (missing.length) console.error(`No table named ${missing.join(", ")}. Tables: ${tables.map((t) => t.name).join(", ")}`);

if (args.includes("--json")) {
  console.log(JSON.stringify(shown, null, 2));
} else {
  const tableName = (id: string) => tables.find((t) => t.id === id)?.name ?? id;

  const describe = ({ type, options }: Field) => {
    if (options?.choices) return `${type}: ${options.choices.map((c) => c.name).join(", ")}`;
    if (options?.linkedTableId) {
      return `link to ${tableName(options.linkedTableId)}${options.prefersSingleRecordLink ? " (one record)" : ""}`;
    }
    if (options?.formula) return `formula (${options.result?.type ?? "?"}): ${options.formula}`;
    return type;
  };

  for (const table of shown) {
    console.log(`\n## ${table.name}  (${table.id})`);
    for (const field of table.fields) {
      const primary = field.id === table.primaryFieldId ? " [primary]" : "";
      const note = field.description ? `  // ${field.description}` : "";
      console.log(`- ${field.name}${primary}: ${describe(field)}${note}`);
    }
  }
}
