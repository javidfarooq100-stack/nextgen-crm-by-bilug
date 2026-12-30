import "server-only";
import type postgres from "postgres";
import { db } from "./db";
import { getCatalog, type Settings } from "./data";
import { lines, type Content } from "./content";
import { quoteCab, quoteTour, type Catalog, type Quote } from "./engine";
import { CAB_TYPES, type CabTrip, type Trip } from "./schema";
import { MEAL_PLANS, STAY_MIXES, TRANSPORT, TRIP_TYPES, PICKUPS, addDays, categoryName, fmtDate, inr, nameOf, plural, todayIST } from "./constants";
import { place, pointName } from "./places";
import { newToken } from "./auth";

export type Enquiry = { id: number; ref: string; token: string; kind: "tour" | "cab"; status: string; name: string; whatsapp: string; email: string; city: string; travel_date: string; input: Trip | CabTrip; source: Record<string, string>; admin_notes: string; created_at: Date };
export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function buildQuote(kind: "tour" | "cab", input: Trip | CabTrip, c: Catalog & Settings): Quote {
  const validUntil = addDays(todayIST(), c.pricing.validDays);
  const text = { validUntil, terms: lines(c.content.terms) };
  if (kind === "cab") {
    const t = input as CabTrip;
    const r = quoteCab(t, c);
    return {
      kind, ...text, days: [], vehicles: r.vehicles, notes: [],
      options: [{ tier: "Estimate", category: "Private cab", stays: [], total: r.total, perPerson: null, lines: r.lines, unpriced: [], gaps: r.gaps }],
      inclusions: ["Vehicle, driver and fuel for the trip described"], exclusions: ["Entry tickets, and local union cabs where outside vehicles are not allowed", "Extra kilometres, hours or stops beyond this plan"],
      terms: text.terms.filter((x) => !/hotel/i.test(x)),
    };
  }
  return { kind, ...text, ...quoteTour(input as Trip, c), inclusions: lines(c.content.inclusions), exclusions: lines(c.content.exclusions) };
}

export async function saveEnquiry(kind: "tour" | "cab", contact: { name: string; whatsapp: string; email: string; city: string }, input: Trip | CabTrip, source: Record<string, string>) {
  const c = await getCatalog();
  const quote = buildQuote(kind, input, c);
  const token = newToken();
  const date = kind === "tour" ? (input as Trip).startDate : (input as CabTrip).date;
  const id = await db().begin(async (q) => {
    const json = (x: unknown) => q.json(x as postgres.JSONValue);
    const [e] = await q`insert into enquiries (token, kind, name, whatsapp, email, city, travel_date, input, source, consent)
      values (${token}, ${kind}, ${contact.name}, ${contact.whatsapp}, ${contact.email}, ${contact.city}, ${date}, ${json(input)}, ${json(source)}, true) returning id`;
    await q`insert into quotes (enquiry_id, version, data) values (${e.id}, 1, ${json(quote)})`;
    return e.id as number;
  });
  return { id, token };
}

const withQuote = async (where: { id: number } | { token: string }) => {
  const q = db();
  const [e] = "id" in where ? await q`select * from enquiries where id = ${where.id}` : await q`select * from enquiries where token = ${where.token}`;
  if (!e) return null;
  const [v] = await q`select data, version, author, created_at from quotes where enquiry_id = ${e.id} order by version desc limit 1`;
  return { enquiry: e as unknown as Enquiry, quote: v.data as Quote, version: v.version as number, author: v.author as string, quotedAt: v.created_at as Date };
};
export const enquiryById = (id: number) => withQuote({ id });
export const enquiryByToken = (token: string) => withQuote({ token });

export async function addQuote(enquiryId: number, quote: Quote, author: string) {
  await db()`insert into quotes (enquiry_id, version, data, author)
    select ${enquiryId}, coalesce(max(version), 0) + 1, ${db().json(quote as unknown as postgres.JSONValue)}, ${author} from quotes where enquiry_id = ${enquiryId}`;
}

/** What the customer asked for, as label and value. Used on the quote, PDF, email and admin. */
export function requirements(e: Enquiry, c: Catalog): [string, string][] {
  const rows: [string, string][] = [];
  const add = (k: string, v: string | false | undefined) => { if (v) rows.push([k, v]); };
  if (e.kind === "cab") {
    const t = e.input as CabTrip;
    const transfer = t.type === "one_way" || t.type === "round_trip";
    add("Trip", nameOf(CAB_TYPES, t.type) + (t.type === "multi_day" ? `, ${t.days} days` : ""));
    add("Pickup", `${fmtDate(t.date)} at ${t.time}, ${t.pickup === "other" ? t.pickupOther : pointName(t.pickup)}`);
    add("Drop", transfer && (t.drop === "other" ? t.dropOther : pointName(t.drop)));
    add("Passengers", String(t.passengers)); add("Bags", String(t.bags)); add("Requests", t.requests);
    return rows;
  }
  const t = e.input as Trip;
  add("Travel dates", `${fmtDate(t.startDate)} to ${fmtDate(addDays(t.startDate, t.nights))}`);
  add("Duration", `${plural(t.nights, "night")}, ${t.nights + 1} days`);
  add("Pickup", t.pickup === "other" ? t.pickupOther : nameOf(PICKUPS, t.pickup)); add("Drop", t.drop === "other" ? t.dropOther : nameOf(PICKUPS, t.drop));
  add("Guests", [plural(t.adults, "adult"), t.children.length && `${plural(t.children.length, "child", "children")} (age ${t.children.map((k) => `${k.age}${k.bed ? ", extra bed" : ", no bed"}`).join("; ")})`, t.infants && plural(t.infants, "infant")].filter(Boolean).join(", "));
  add("Party", [t.couples && plural(t.couples, "couple"), t.families && plural(t.families, "family", "families")].filter(Boolean).join(", "));
  add("Stay", `${t.category === "custom" ? "Custom hotels" : categoryName(t.category)}, ${nameOf(STAY_MIXES, t.stayMix).toLowerCase()}`);
  add("Hotel request", t.hotelRequest);
  add("Rooms", plural(t.rooms, "room") + (t.extraBeds ? `, ${plural(t.extraBeds, "extra bed")}` : "")); add("Room sharing", t.sharing);
  add("Meals", `${t.mealPlan} – ${nameOf(MEAL_PLANS, t.mealPlan)}`);
  add("Transport", nameOf(TRANSPORT, t.transport)); add("Trip type", nameOf(TRIP_TYPES, t.tripType));
  add("Places asked for", t.destinations.map((d) => place(d)?.name ?? d).join(", "));
  add("Activities", t.activities.map((a) => c.activities.find((x) => x.slug === a)?.name ?? a).join(", ")); add("Requests", t.requests);
  return rows;
}
export const priceText = (o: Quote["options"][number]) => (o.total == null ? "price on request" : inr(o.total) + (o.perPerson ? ` (${inr(o.perPerson)} per person)` : ""));

/** The message a customer sends us, or we send them, on WhatsApp. */
export function whatsappText(e: Enquiry, q: Quote, c: Catalog & { content: Content }, from: "customer" | "team") {
  return [
    from === "customer" ? `Hello Bilu G Travels Kashmir, I have a question about quotation ${e.ref}.` : `Hello ${e.name}, this is Bilu G Travels Kashmir. Here is your quotation ${e.ref}.`,
    "", ...(from === "customer" ? [`Name: ${e.name}`] : []), ...requirements(e, c).map(([k, v]) => `${k}: ${v}`), `Vehicle: ${q.vehicles}`,
    "", "*Quotation (estimate)*", ...q.options.map((o) => `${o.tier}, ${o.category}: ${priceText(o)}`),
    "", `Full quotation: ${siteUrl()}/quote/${e.token}`,
  ].join("\n");
}
