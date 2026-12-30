import { LADDER, addDays, categoryName } from "./constants";
import { PLACES, place, pointName, type Place } from "./places";
import type { CabTrip, Trip } from "./schema";

export type Season = { id: number; name: string; start_md: string; end_md: string; priority: number };
export type Stay = { id: number; name: string; kind: "hotel" | "resort" | "houseboat"; category: string; location: string; room_type: string; priority: number; max_extra_beds: number; child_free_upto: number; adult_from: number };
export type StayRate = { stay_id: number; season_id: number | null; base_plan: string; room: number; extra_bed: number | null; child_bed: number | null; child_no_bed: number | null; breakfast: number | null; lunch: number | null; dinner: number | null; child_meal_percent: number };
export type Vehicle = { id: number; slug: string; name: string; examples: string; seats: number; bags: number; image: string };
export type VehicleRate = { vehicle_id: number; season_id: number | null; per_day: number | null; per_km: number | null; driver_night: number };
export type Route = { id: number; from_place: string; to_place: string; distance_km: number | null };
export type RouteFare = { route_id: number; vehicle_id: number; one_way: number; round_trip: number | null };
export type Activity = { slug: string; name: string; details: string; bucket: "sightseeing" | "extra"; unit: "person" | "vehicle" | "booking" | "room"; price: number | null; child_price: number | null; child_free_below: number };
export type Pricing = { marginPercent: number | null; cabMarginPercent: number | null; taxPercent: number | null };
export type Catalog = { seasons: Season[]; stays: Stay[]; stayRates: StayRate[]; vehicles: Vehicle[]; vehicleRates: VehicleRate[]; routes: Route[]; routeFares: RouteFare[]; activities: Activity[]; pricing: Pricing };

export type Day = { day: number; date: string; title: string; detail: string; overnight: string | null };
export type Line = { key: string; label: string; amount: number };
export type StayUse = { location: string; nights: number; name: string; category: string; room: string };
export type Option = {
  tier: string; category: string; stays: StayUse[];
  /** null when a needed rate is missing. The customer then sees "price on request". */
  total: number | null; perPerson: number | null; lines: Line[];
  /** Asked for but not in the total. Shown to the customer. */
  unpriced: string[];
  /** Why a price could not be worked out. Admin only. */
  gaps: string[];
};
export type Quote = { kind: "tour" | "cab"; days: Day[]; options: Option[]; vehicles: string; notes: string[]; validUntil: string; inclusions: string[]; exclusions: string[]; terms: string[] };
/** The quote as customers may see it. */
export const publicQuote = (q: Quote): Quote => ({ ...q, options: q.options.map((o) => ({ ...o, gaps: [] })) });

const inSeason = (s: Season, md: string) => (s.start_md <= s.end_md ? md >= s.start_md && md <= s.end_md : md >= s.start_md || md <= s.end_md);
/** Highest-priority season with a row for that date, else the base row. */
function rateOn<T extends { season_id: number | null }>(rows: T[], seasons: Season[], date: string): T | undefined {
  const active = seasons.filter((s) => inSeason(s, date.slice(5))).sort((a, b) => b.priority - a.priority || a.id - b.id);
  for (const s of active) { const hit = rows.find((r) => r.season_id === s.id); if (hit) return hit; }
  return rows.find((r) => r.season_id === null);
}

// ---------- itinerary ----------
const FILL = ["gulmarg", "pahalgam", "srinagar", "sonmarg", "doodhpathri", "yousmarg", "aharbal", "daksum"];

export type Plan = { days: Day[]; nights: string[]; notes: string[] };
export function planTrip(t: Pick<Trip, "startDate" | "nights" | "pickup" | "drop" | "pickupOther" | "dropOther" | "destinations" | "stayMix">): Plan {
  const full = t.nights - 1;
  const notes: string[] = [];
  const chosen: Place[] = [];
  let used = 0;
  const left: string[] = [];
  for (const k of new Set(t.destinations)) {
    const p = place(k)!;
    if (t.stayMix === "houseboat" && p.overnight === "always") { notes.push(`${p.name} needs a night there, so it does not fit a houseboat-only trip.`); continue; }
    if (used + p.days <= full) { chosen.push(p); used += p.days; } else left.push(p.name);
  }
  if (left.length) notes.push(`There are not enough days for ${left.join(", ")}. Add nights to include ${left.length > 1 ? "them" : "it"}.`);
  for (const k of FILL) if (used < full && !chosen.some((p) => p.key === k)) { chosen.push(place(k)!); used++; }
  chosen.sort((a, b) => PLACES.indexOf(a) - PLACES.indexOf(b));

  const days: Day[] = [];
  const nights: string[] = [];
  const add = (title: string, detail: string, night: string | null) => {
    days.push({ day: days.length + 1, date: addDays(t.startDate, days.length), title, detail, overnight: night });
    if (night) nights.push(night);
  };
  const byRoad = (p: string) => p === "jammu" || p === "katra";
  if (byRoad(t.pickup)) add(`${pointName(t.pickup)} to Srinagar`, `Pickup in ${pointName(t.pickup)} and a full day's drive through the hills to Srinagar. Check in and rest.`, "srinagar");
  else if (t.pickup === "delhi") add("Fly from Delhi to Srinagar", "Take your flight from Delhi. We meet you at Srinagar airport and take you to your stay. The evening is free for Dal Lake.", "srinagar");
  else add("Arrive in Srinagar", `Pickup from ${t.pickup === "other" ? t.pickupOther : pointName(t.pickup)} and transfer to your stay. The evening is free for Dal Lake.`, "srinagar");

  const spare = full >= 5 || (t.stayMix === "hotel_resort_houseboat" && full >= 3);
  chosen.forEach((p, i) => {
    const next = chosen[i + 1];
    if (p.overnight === "always") {
      add(p.name, p.day, p.key);
      if (p.days === 3) add(`${p.name} at leisure`, `A full day in ${p.name} to explore the villages and river.`, p.key);
      add(`${p.name} to Srinagar`, "Drive back to Srinagar, with stops on the way.", "srinagar");
    } else {
      const stayOver = p.overnight === "optional" && t.stayMix !== "houseboat" && next && next.overnight !== "always" && (p.key === "pahalgam" ? full >= 3 : spare);
      add(p.name, p.day + (stayOver ? "" : p.key === "srinagar" ? "" : " Return to Srinagar in the evening."), stayOver ? p.key : "srinagar");
    }
    const month = Number(days[days.length - 1].date.slice(5, 7));
    if (p.snowMonths?.includes(month)) notes.push(`Snow often closes the road to ${p.name} at this time of year. We will confirm before you book.`);
    if (p.caution) notes.push(p.caution);
  });
  while (nights.length < t.nights) add("Srinagar at leisure", "A free day for shopping, a slow morning on the lake, or another visit. Tell us what you would like.", "srinagar");
  const end = t.drop === "other" ? t.dropOther : pointName(t.drop);
  add(byRoad(t.drop) ? `Srinagar to ${end}` : "Departure", byRoad(t.drop) ? `A full day's drive back to ${end}. Tour ends.` : t.drop === "delhi" ? "Transfer to Srinagar airport for your flight to Delhi. Tour ends." : `Transfer to ${end}. Tour ends.`, null);
  return { days, nights, notes };
}

// ---------- transport ----------
const landing = (p: string) => (p === "delhi" ? "srinagar-airport" : p);
class Missing extends Error {}

function transferFare(c: Catalog, v: Vehicle, from: string, to: string, date: string, round = false): number {
  const route = c.routes.find((r) => (r.from_place === from && r.to_place === to) || (r.from_place === to && r.to_place === from));
  const fixed = route && c.routeFares.find((f) => f.route_id === route.id && f.vehicle_id === v.id);
  if (fixed) return round ? (fixed.round_trip ?? fixed.one_way * 2) : fixed.one_way;
  const perKm = rateOn(c.vehicleRates.filter((r) => r.vehicle_id === v.id), c.seasons, date)?.per_km;
  if (route?.distance_km && perKm != null) return route.distance_km * perKm * (round ? 2 : 1);
  throw new Missing(`${v.name} fare, ${pointName(from)} to ${pointName(to)}`);
}
function dayFare(c: Catalog, v: Vehicle, date: string, sleepsOut: boolean): number {
  const r = rateOn(c.vehicleRates.filter((x) => x.vehicle_id === v.id), c.seasons, date);
  if (r?.per_day == null) throw new Missing(`${v.name} day rate for ${date}`);
  return r.per_day + (sleepsOut ? r.driver_night : 0);
}

function tourTransport(t: Trip, c: Catalog, plan: Plan, unpriced: string[]): number {
  if (t.transport === "none") return 0;
  const from = landing(t.pickup), to = landing(t.drop);
  const last = plan.days.length - 1;
  let sum = 0;
  for (const { slug, qty } of t.vehicles) {
    const v = c.vehicles.find((x) => x.slug === slug);
    if (!v) throw new Missing(`Vehicle "${slug}" is not in the list`);
    const leg = (a: string, b: string, date: string) => (a === b || a === "other" || b === "other" ? 0 : transferFare(c, v, a, b, date));
    let one = 0;
    plan.days.forEach((d, i) => {
      const edge = i === 0 ? from : i === last ? to : "";
      if (t.transport === "full") one += edge === "jammu" || edge === "katra" ? leg(edge, "srinagar", d.date) : dayFare(c, v, d.date, !!d.overnight && d.overnight !== "srinagar");
      else if (i === 0) one += leg(from, "srinagar", d.date);
      else if (i === last) one += leg("srinagar", to, d.date);
      else if (t.transport === "point") one += leg(plan.nights[i - 1], plan.nights[i], d.date);
    });
    sum += one * qty;
  }
  if (from === "other") unpriced.push(`Pickup from ${t.pickupOther}`);
  if (to === "other") unpriced.push(`Drop at ${t.dropOther}`);
  return sum;
}

// ---------- stays ----------
const MEALS: Record<string, ("breakfast" | "lunch" | "dinner")[]> = { EP: [], CP: ["breakfast"], MAP: ["breakfast", "dinner"], AP: ["breakfast", "lunch", "dinner"] };

function stayNight(t: Trip, s: Stay, rates: StayRate[], seasons: Season[], date: string): { room: number; meals: number } {
  const r = rateOn(rates, seasons, date);
  if (!r) throw new Missing(`${s.name}: no rate for ${date}`);
  // Children at or above the hotel's adult age take a place in a room or an adult extra bed.
  const grown = t.children.filter((k) => k.age >= s.adult_from).length;
  const kids = t.children.filter((k) => k.age < s.adult_from);
  const people = t.adults + grown;
  const adultBeds = Math.max(t.extraBeds, people - t.rooms * 2, 0);
  const kidBeds = kids.filter((k) => k.bed).length;
  const noBed = kids.filter((k) => !k.bed && k.age > s.child_free_upto).length;
  if (adultBeds + kidBeds > t.rooms * s.max_extra_beds) throw new Missing(`${s.name}: needs ${adultBeds + kidBeds} extra beds in ${t.rooms} room(s), more than it allows`);
  const need = (n: number, price: number | null, what: string) => {
    if (n === 0) return 0;
    if (price == null) throw new Missing(`${s.name}: ${what} rate not set`);
    return n * price;
  };
  const room = t.rooms * r.room + need(adultBeds, r.extra_bed, "extra bed") + need(kidBeds, r.child_bed ?? r.extra_bed, "child extra bed") + need(noBed, r.child_no_bed, "child without bed");
  const eaters = kids.filter((k) => k.age > s.child_free_upto || k.bed).length;
  let meals = 0;
  for (const m of MEALS[t.mealPlan]) if (!MEALS[r.base_plan].includes(m)) {
    const price = need(1, r[m], m);
    meals += people * price + Math.round((eaters * price * r.child_meal_percent) / 100);
  }
  return { room, meals };
}

const step = (cat: string, by: number) => LADDER[LADDER.indexOf(cat) + by];
const distance = (a: string, b: string) => Math.abs(LADDER.indexOf(a) - LADDER.indexOf(b));

/** Consecutive nights in one place, and the kind of stay wanted there. */
function segments(t: Trip, plan: Plan) {
  const out: { location: string; kind: Stay["kind"]; dates: string[] }[] = [];
  plan.nights.forEach((location, i) => {
    const boat = location === "srinagar" && (t.stayMix === "houseboat" || (t.stayMix !== "hotel" && i === 0));
    const kind = boat ? "houseboat" : t.stayMix === "hotel_resort_houseboat" && location !== "srinagar" ? "resort" : "hotel";
    const prev = out[out.length - 1];
    if (prev?.location === location && prev.kind === kind) prev.dates.push(plan.days[i].date);
    else out.push({ location, kind, dates: [plan.days[i].date] });
  });
  return out;
}

function priceStays(t: Trip, c: Catalog, plan: Plan, category: string) {
  let room = 0, meals = 0;
  const stays: StayUse[] = [];
  const gaps: string[] = [];
  for (const seg of segments(t, plan)) {
    const here = c.stays.filter((s) => s.location === seg.location);
    // Hotels must match the class asked for. Houseboats and resorts are graded unevenly, so the nearest class is used and named on the quote.
    let pool = seg.kind === "hotel" ? here.filter((s) => s.kind === "hotel" && s.category === category) : here.filter((s) => s.kind === seg.kind);
    if (seg.kind === "resort" && pool.length === 0) pool = here.filter((s) => s.kind === "hotel" && s.category === category);
    const label = `${seg.kind === "houseboat" ? "houseboat" : `${categoryName(category)} ${seg.kind}`} in ${pointName(seg.location)}`;
    const tried: string[] = [];
    const priced = pool.flatMap((s) => {
      const rates = c.stayRates.filter((r) => r.stay_id === s.id);
      try {
        const n = seg.dates.map((d) => stayNight(t, s, rates, c.seasons, d));
        return [{ s, room: n.reduce((a, x) => a + x.room, 0), meals: n.reduce((a, x) => a + x.meals, 0) }];
      } catch (e) { if (!(e instanceof Missing)) throw e; tried.push(e.message); return []; }
    });
    priced.sort((a, b) => distance(a.s.category, category) - distance(b.s.category, category) || a.s.priority - b.s.priority || a.room + a.meals - (b.room + b.meals));
    const pick = priced[0];
    if (!pick) {
      gaps.push(...(tried.length ? tried : [`No ${label} in the supplier list`]));
      stays.push({ location: seg.location, nights: seg.dates.length, name: "To be confirmed", category: seg.kind === "houseboat" ? "Houseboat" : categoryName(category), room: "" });
      continue;
    }
    room += pick.room; meals += pick.meals;
    stays.push({ location: seg.location, nights: seg.dates.length, name: pick.s.name, category: categoryName(pick.s.category) + (pick.s.kind === "houseboat" ? " houseboat" : ""), room: pick.s.room_type });
  }
  return { room, meals, stays, gaps };
}

// ---------- quote ----------
const sell = (net: number, margin: number) => Math.round(net * (1 + margin / 100));
const withTax = (lines: Line[], tax: number) => {
  const sub = lines.reduce((a, l) => a + l.amount, 0);
  const t = Math.round((sub * tax) / 100);
  return { lines: t ? [...lines, { key: "tax", label: `Taxes (${tax}%)`, amount: t }] : lines, total: sub + t };
};

export function quoteTour(input: Trip, c: Catalog): Pick<Quote, "days" | "options" | "vehicles" | "notes"> {
  const t: Trip = { ...input, destinations: [...input.destinations] };
  const plan = planTrip(t);
  const notes = [...plan.notes];
  if (t.pickup === "delhi" || t.drop === "delhi") notes.push("Flights between Delhi and Srinagar are not included.");

  const base = t.category === "custom" ? "3-premium" : t.category;
  const tiers = t.stayMix === "houseboat"
    ? [["Recommended", base]]
    : ([["Budget", t.category === "custom" ? "3-budget" : step(base, -1)], ["Recommended", base], ["Premium", step(base, 1)]].filter((x) => x[1]) as [string, string][]);

  const unpriced: string[] = [], shared: string[] = [];
  let transport = 0;
  try { transport = tourTransport(t, c, plan, unpriced); } catch (e) { if (!(e instanceof Missing)) throw e; shared.push(e.message); }
  if (t.transport !== "none") {
    const seats = t.vehicles.reduce((a, v) => a + (c.vehicles.find((x) => x.slug === v.slug)?.seats ?? 0) * v.qty, 0);
    if (seats < t.adults + t.children.length) shared.push(`Vehicles seat ${seats}, party is ${t.adults + t.children.length}`);
  }

  // A shared trip costs whatever the final group splits, so a private price would mislead.
  if (t.tripType === "stranger") shared.push("Stranger trip: set the price by hand once the group is known");

  const buckets = { sightseeing: 0, extra: 0 };
  for (const slug of new Set(t.activities)) {
    const a = c.activities.find((x) => x.slug === slug);
    if (!a) continue;
    if (a.price == null) { unpriced.push(a.name); continue; }
    const kids = t.children.filter((k) => k.age >= a.child_free_below).length;
    const cars = t.vehicles.reduce((n, v) => n + v.qty, 0) || 1;
    buckets[a.bucket] += a.unit === "person" ? a.price * t.adults + (a.child_price ?? a.price) * kids : a.price * (a.unit === "vehicle" ? cars : a.unit === "room" ? t.rooms : 1);
  }
  if (t.category === "custom" && t.hotelRequest) unpriced.push(`Your hotel request: ${t.hotelRequest}`);

  const { marginPercent: m, taxPercent: tax } = c.pricing;
  if (m == null) shared.push("Tour margin is not set in Settings");
  if (tax == null) shared.push("Tax percentage is not set in Settings");

  const guests = t.adults + t.children.length;
  const options = tiers.map(([tier, category]): Option => {
    const s = priceStays(t, c, plan, category);
    const gaps = [...shared, ...s.gaps];
    const head = { tier, category: t.stayMix === "houseboat" ? "Houseboat" : categoryName(category), stays: s.stays, unpriced, gaps };
    if (gaps.length || m == null || tax == null) return { ...head, total: null, perPerson: null, lines: [] };
    const raw: [string, string, number][] = [
      ["stay", "Accommodation", s.room],
      ["transport", "Transportation", transport],
      ["meals", s.meals || t.mealPlan === "EP" ? "Meals" : "Meals (included in room rate)", s.meals],
      ["sightseeing", "Sightseeing and activities", buckets.sightseeing],
      ["extras", "Additional services", buckets.extra],
    ];
    const { lines, total } = withTax(raw.map(([key, label, net]) => ({ key, label, amount: sell(net, m) })), tax);
    return { ...head, lines, total, perPerson: Math.round(total / guests) };
  });
  const names = t.transport === "none" ? "Own transport" : t.vehicles.map((v) => `${v.qty > 1 ? v.qty + " × " : ""}${c.vehicles.find((x) => x.slug === v.slug)?.name ?? v.slug}`).join(", ");
  return { days: plan.days, options, vehicles: names, notes };
}

export function quoteCab(t: CabTrip, c: Catalog): { total: number | null; lines: Line[]; gaps: string[]; vehicles: string; qty: number } {
  const v = c.vehicles.find((x) => x.slug === t.vehicle);
  if (!v) return { total: null, lines: [], gaps: ["Vehicle is not in the list"], vehicles: t.vehicle, qty: 1 };
  const qty = Math.ceil(t.passengers / v.seats);
  const vehicles = (qty > 1 ? `${qty} × ` : "") + v.name;
  const { cabMarginPercent: m, taxPercent: tax } = c.pricing;
  const gaps: string[] = [];
  let net = 0;
  try {
    if (t.type === "full_day") net = dayFare(c, v, t.date, false);
    else if (t.type === "multi_day") for (let i = 0; i < t.days; i++) net += dayFare(c, v, addDays(t.date, i), i < t.days - 1);
    else if (t.pickup === "other" || t.drop === "other") throw new Missing("Custom address: price by hand");
    else net = transferFare(c, v, t.pickup, t.drop, t.date, t.type === "round_trip");
  } catch (e) { if (!(e instanceof Missing)) throw e; gaps.push(e.message); }
  if (m == null) gaps.push("Cab margin is not set in Settings");
  if (tax == null) gaps.push("Tax percentage is not set in Settings");
  if (gaps.length || m == null || tax == null) return { total: null, lines: [], gaps, vehicles, qty };
  return { ...withTax([{ key: "transport", label: vehicles, amount: sell(net * qty, m) }], tax), gaps, vehicles, qty };
}
