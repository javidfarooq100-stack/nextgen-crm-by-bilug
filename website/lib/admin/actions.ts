"use server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { login, logout, requireAdmin } from "../auth";
import { STATUSES } from "../constants";
import { DEFAULT_CONTENT, PHOTOS } from "../content";
import { TAG, getCatalog } from "../data";
import { db } from "../db";
import type { Quote } from "../engine";
import { addQuote, buildQuote, enquiryById } from "../enquiries";
import { RESOURCES, type Field } from "./resources";

export type State = { error?: string; ok?: string };

export async function loginAction(_: State, f: FormData): Promise<State> {
  const error = await login(String(f.get("email") ?? "").trim().toLowerCase(), String(f.get("password") ?? "").slice(0, 200));
  if (error) return { error };
  redirect("/admin");
}
export async function logoutAction() { await logout(); redirect("/admin/login"); }

function read(f: Field, form: FormData): unknown {
  const raw = String(form.get(f.name) ?? "").trim();
  if (f.type === "bool") return form.get(f.name) === "on";
  if (f.type === "tags") return form.getAll(f.name).map(String).filter((x) => f.options!.some((o) => o[0] === x));
  if (!raw) {
    if (f.required) throw new Error(`${f.label} is needed.`);
    return ["int", "money", "date", "season"].includes(f.type) ? (f.type === "int" && f.initial != null ? f.initial : null) : "";
  }
  if (["int", "money", "season", "vehicle"].includes(f.type)) {
    const n = Number(raw);
    if (!Number.isInteger(n)) throw new Error(`${f.label} must be a whole number.`);
    const min = f.type === "money" ? (f.min ?? 0) : (f.min ?? -1e6), max = f.type === "money" ? 1e7 : (f.max ?? 1e6);
    if (n < min || n > max) throw new Error(`${f.label} must be between ${min} and ${max}.`);
    return n;
  }
  if (f.type === "select" && !f.options!.some((o) => o[0] === raw)) throw new Error(`Choose a value for ${f.label}.`);
  if (f.pattern && !new RegExp(`^(?:${f.pattern})$`).test(raw)) throw new Error(`${f.label} is not in the right form. ${f.hint ?? ""}`);
  if (f.type === "image" && !raw.startsWith("/media/")) throw new Error("Upload the photograph with the button.");
  return raw.slice(0, 2000);
}
const friendly = (e: unknown) => {
  const code = (e as { code?: string }).code;
  return code === "23505" ? "There is already an entry like this. Edit that one instead." : code === "23514" ? "One of the values is not allowed here." : code ? "The database did not accept this. Check the values." : (e as Error).message;
};

export async function saveRow(resource: string, id: number | null, parentId: number | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const r = RESOURCES[resource];
  if (!r) return { error: "Unknown list." };
  const q = db();
  let newId = id;
  try {
    const row: Record<string, unknown> = Object.fromEntries(r.fields.map((f) => [f.name, read(f, form)]));
    if (r.childOf && parentId) row[RESOURCES[r.childOf].child!.parent] = parentId;
    if (id) await q`update ${q(r.table)} set ${q(row as never)} where id = ${id}`;
    else newId = (await q`insert into ${q(r.table)} ${q(row as never)} returning id`)[0].id;
  } catch (e) { return { error: friendly(e) }; }
  updateTag(TAG);
  if (!id && !r.childOf) redirect(`/admin/manage/${resource}/${newId}`);
  refresh();
  return { ok: "Saved." };
}
export async function deleteRow(resource: string, id: number): Promise<void> {
  await requireAdmin();
  const r = RESOURCES[resource];
  if (!r) return;
  const q = db();
  await q`delete from ${q(r.table)} where id = ${id}`;
  updateTag(TAG);
  if (!r.childOf) redirect(`/admin/manage/${resource}`);
  refresh();
}

export async function saveSettings(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const num = (k: string, max: number) => { const s = String(f.get(k) ?? "").trim(); if (!s) return null; const n = Number(s); if (!Number.isFinite(n) || n < 0 || n > max) throw new Error("Percentages must be between 0 and " + max + "."); return n; };
  try {
    const pricing = { marginPercent: num("marginPercent", 200), cabMarginPercent: num("cabMarginPercent", 200), taxPercent: num("taxPercent", 50), validDays: Math.min(60, Math.max(1, Math.round(Number(f.get("validDays")) || 7))) };
    const content = Object.fromEntries(Object.keys(DEFAULT_CONTENT).map((k) => [k, String(f.get(k) ?? "").trim().slice(0, 5000)]));
    if (!/^\d{10}$/.test(content.phone1)) throw new Error("The WhatsApp number must be 10 digits.");
    if (["heroImage", ...Object.values(PHOTOS)].some((k) => content[k] && !content[k].startsWith("/media/"))) throw new Error("Upload the photograph with the button.");
    if (content.instagram && !/^[\w.]{1,30}$/.test(content.instagram)) throw new Error("Enter the Instagram name without @ or a link.");
    if (content.gaId && !/^G-[A-Z0-9]+$/.test(content.gaId)) throw new Error("The Google Analytics ID looks like G-ABC123.");
    if (content.metaPixelId && !/^\d{5,20}$/.test(content.metaPixelId)) throw new Error("The Meta Pixel ID is numbers only.");
    const q = db();
    for (const [key, value] of Object.entries({ pricing, content })) await q`insert into settings values (${key}, ${q.json(value)}) on conflict (key) do update set value = excluded.value`;
  } catch (e) { return { error: friendly(e) }; }
  updateTag(TAG);
  return { ok: "Saved. The website uses these from now on." };
}

export async function updateEnquiry(id: number, _: State, f: FormData): Promise<State> {
  await requireAdmin();
  const status = String(f.get("status"));
  if (!(STATUSES as readonly string[]).includes(status)) return { error: "Choose a status." };
  await db()`update enquiries set status = ${status}, admin_notes = ${String(f.get("admin_notes") ?? "").slice(0, 5000)}, updated_at = now() where id = ${id}`;
  refresh();
  return { ok: "Saved." };
}
export async function deleteEnquiry(id: number): Promise<void> {
  await requireAdmin();
  await db()`delete from enquiries where id = ${id}`;
  redirect("/admin/enquiries");
}
export async function recalculate(id: number): Promise<void> {
  const admin = await requireAdmin();
  const found = await enquiryById(id);
  if (!found) return;
  await addQuote(id, buildQuote(found.enquiry.kind, found.enquiry.input, await getCatalog()), `${admin.email} (recalculated)`);
  refresh();
}

const money = z.number().int().min(-1e8).max(1e8);
const s = (n: number) => z.string().trim().max(n);
const editSchema = z.object({
  vehicles: s(300), validUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  options: z.array(z.object({ tier: s(60).min(1), category: s(60), lines: z.array(z.object({ key: s(40), label: s(120).min(1, "Every price line needs a name."), amount: money })).max(20), stays: z.array(z.object({ location: s(40), nights: z.number().int().min(1).max(30), name: s(160), category: s(80), room: s(80) })).max(20), unpriced: z.array(s(300)).max(30) })).min(1).max(5),
  days: z.array(z.object({ day: z.number().int(), date: s(10), title: s(160), detail: s(1500), overnight: s(40).nullable() })).max(25),
  notes: z.array(s(500)).max(30), inclusions: z.array(s(500)).max(40), exclusions: z.array(s(500)).max(40), terms: z.array(s(500)).max(40),
});
export type QuoteEdit = z.infer<typeof editSchema>;
export async function saveQuote(id: number, edit: QuoteEdit): Promise<State> {
  const admin = await requireAdmin();
  const p = editSchema.safeParse(edit);
  if (!p.success) return { error: p.error.issues[0].message };
  const found = await enquiryById(id);
  if (!found) return { error: "This enquiry no longer exists." };
  const people = found.enquiry.kind === "tour" ? (() => { const t = found.enquiry.input as { adults: number; children: unknown[] }; return t.adults + t.children.length; })() : 0;
  const quote: Quote = {
    kind: found.quote.kind, ...p.data,
    // Totals always come from the lines, so the two can never disagree.
    options: p.data.options.map((o) => { const total = o.lines.length ? o.lines.reduce((a, l) => a + l.amount, 0) : null; return { ...o, gaps: [], total, perPerson: total != null && people ? Math.round(total / people) : null }; }),
  };
  if (quote.options.some((o) => o.total != null && o.total < 0)) return { error: "A total cannot be below zero." };
  await addQuote(id, quote, admin.email);
  await db()`update enquiries set status = 'Quoted', updated_at = now() where id = ${id} and status in ('New','Contacted')`;
  refresh();
  return { ok: "Saved. The customer's link now shows this version." };
}
