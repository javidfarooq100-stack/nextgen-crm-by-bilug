import "./env";
import { readdirSync, readFileSync } from "node:fs";
import { connect } from "../lib/db";
const q = connect();
await q`create table if not exists schema_migrations (name text primary key, at timestamptz not null default now())`;
await q`alter table schema_migrations enable row level security`;
const done = new Set((await q`select name from schema_migrations`).map((r) => r.name));
for (const f of readdirSync("db").filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(f)) continue;
  await q.begin(async (t) => { await t.unsafe(readFileSync(`db/${f}`, "utf8")); await t`insert into schema_migrations (name) values (${f})`; });
  console.log("applied", f);
}
await q.end();
