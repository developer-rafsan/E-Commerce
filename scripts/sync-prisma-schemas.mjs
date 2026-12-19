import { readFileSync, writeFileSync } from "node:fs";

const sqlitePath = new URL("../prisma/schema.prisma", import.meta.url);
const postgresPath = new URL("../prisma/schema.postgresql.prisma", import.meta.url);
const sqliteSchema = readFileSync(sqlitePath, "utf8");
const postgresSchema = sqliteSchema.replace(
  /(datasource\s+db\s*\{\s*provider\s*=\s*)"sqlite"/,
  '$1"postgresql"',
);

if (postgresSchema === sqliteSchema) throw new Error("Could not locate the SQLite datasource provider in prisma/schema.prisma.");

if (process.argv.includes("--check")) {
  if (readFileSync(postgresPath, "utf8") !== postgresSchema) {
    console.error("PostgreSQL Prisma schema is stale. Run npm run db:sync-schemas.");
    process.exitCode = 1;
  }
} else {
  writeFileSync(postgresPath, postgresSchema);
}
