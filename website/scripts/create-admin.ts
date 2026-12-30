import "./env";
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { connect } from "../lib/db";
// Reads ADMIN_EMAIL and ADMIN_PASSWORD, or asks. Running it again for the same email resets the password.
const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL ?? (await rl.question("Admin email: "))).trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? (await rl.question("Password (12 characters or more): "));
rl.close();
if (!email.includes("@") || password.length < 12) { console.error("Need an email and a password of at least 12 characters."); process.exit(1); }
const salt = randomBytes(16).toString("hex");
const hash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
const q = connect();
const [u] = await q`insert into admin_users (email, password_hash) values (${email}, ${hash}) on conflict (email) do update set password_hash = excluded.password_hash returning id`;
await q`delete from admin_sessions where user_id = ${u.id}`;
await q.end();
console.log("Admin ready:", email);
