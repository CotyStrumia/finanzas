import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";

const schemaPath = fileURLToPath(new URL("../turso/schema.sql", import.meta.url));
const schema = readFileSync(schemaPath, "utf8");

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error(
    "Faltan TURSO_DATABASE_URL y/o TURSO_AUTH_TOKEN. Corré este script con `npm run db:migrate` (usa --env-file=.env.local).",
  );
  process.exit(1);
}

const db = createClient({ url, authToken });

console.log(`Aplicando ${schemaPath} contra ${url} ...`);
await db.executeMultiple(schema);
console.log("Esquema aplicado correctamente.");

const tables = await db.execute(
  "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
);
console.log(
  "Tablas en la base:",
  tables.rows.map((r) => r.name).join(", "),
);

db.close();
