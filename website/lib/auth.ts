import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "bilug_admin";
const DAYS = 14;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(24).toString("base64url");

export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const a = Buffer.from(hash, "hex");
  return timingSafeEqual(a, scryptSync(password, salt, a.length));
}
// Hashing against this when the email is unknown keeps the timing the same.
const DUMMY = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function clientIp() {
  const h = await headers();
  return sha((h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim()).slice(0, 24);
}
/** True while under the limit. Counts this attempt. */
export async function allow(key: string, max: number, minutes: number) {
  const q = db();
  await q`delete from rate_limits where at < now() - interval '1 day'`;
  const [{ n }] = await q`with i as (insert into rate_limits (key) values (${key}) returning 1)
    select count(*)::int as n from rate_limits where key = ${key} and at > now() - make_interval(mins => ${minutes})`;
  return n < max;
}

export async function login(email: string, password: string): Promise<string | null> {
  const ip = await clientIp();
  if (!(await allow(`login:${ip}`, 8, 15)) || !(await allow(`login:${sha(email)}`, 20, 15))) return "Too many attempts. Wait 15 minutes and try again.";
  const q = db();
  const [user] = await q`select id, password_hash from admin_users where email = ${email}`;
  const ok = checkPassword(password, user?.password_hash ?? DUMMY);
  if (!user || !ok) return "Email or password is wrong.";
  const token = newToken();
  await q`delete from admin_sessions where expires_at < now()`;
  await q`insert into admin_sessions values (${sha(token)}, ${user.id}, now() + make_interval(days => ${DAYS}))`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
  return null;
}
export async function logout() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await db()`delete from admin_sessions where token_hash = ${sha(t)}`;
  jar.delete(COOKIE);
}
export const currentAdmin = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [u] = await db()`select u.id, u.email from admin_sessions s join admin_users u on u.id = s.user_id where s.token_hash = ${sha(t)} and s.expires_at > now()`;
  return (u as { id: number; email: string } | undefined) ?? null;
});
export async function requireAdmin() {
  const u = await currentAdmin();
  if (!u) redirect("/admin/login");
  return u;
}
