import { describe, expect, it } from "vitest";
import { planTrip, publicQuote, quoteCab, quoteTour, type Catalog, type Stay, type StayRate } from "@/lib/engine";
import type { CabTrip, Trip } from "@/lib/schema";

// Invented round numbers, only for checking arithmetic.
const stay = (id: number, over: Partial<Stay>): Stay => ({ id, name: `Stay ${id}`, kind: "hotel", category: "3-deluxe", location: "srinagar", room_type: "Std", priority: 0, max_extra_beds: 1, child_free_upto: 5, adult_from: 12, ...over });
const rate = (stay_id: number, over: Partial<StayRate> = {}): StayRate => ({ stay_id, season_id: null, base_plan: "CP", room: 1000, extra_bed: 300, child_bed: null, child_no_bed: 200, breakfast: null, lunch: 100, dinner: 100, child_meal_percent: 50, ...over });
const cat = (over: Partial<Catalog> = {}): Catalog => ({
  seasons: [], stays: [stay(1, {})], stayRates: [rate(1)],
  vehicles: [{ id: 1, slug: "sedan", name: "Sedan", examples: "", seats: 4, bags: 2, image: "" }],
  vehicleRates: [{ vehicle_id: 1, season_id: null, per_day: 500, per_km: 10, driver_night: 50 }],
  routes: [{ id: 1, from_place: "srinagar-airport", to_place: "srinagar", distance_km: 15 }, { id: 2, from_place: "jammu", to_place: "srinagar", distance_km: 250 }],
  routeFares: [{ route_id: 2, vehicle_id: 1, one_way: 4000, round_trip: 7000 }],
  activities: [{ slug: "ride", name: "Ride", details: "", bucket: "sightseeing", unit: "person", price: 100, child_price: 50, child_free_below: 5 }, { slug: "decor", name: "Decor", details: "", bucket: "extra", unit: "booking", price: null, child_price: null, child_free_below: 0 }],
  pricing: { marginPercent: 0, cabMarginPercent: 0, taxPercent: 0 }, ...over,
});
const trip = (over: Partial<Trip> = {}): Trip => ({
  startDate: "2027-06-01", nights: 2, pickup: "srinagar-airport", pickupOther: "", drop: "srinagar-airport", dropOther: "", adults: 2, children: [], infants: 0, couples: 1, families: 0,
  category: "3-deluxe", hotelRequest: "", stayMix: "hotel", rooms: 1, extraBeds: 0, sharing: "", mealPlan: "CP", transport: "none", vehicles: [], tripType: "family", destinations: [], activities: [], requests: "", ...over,
});
const rec = (t: Trip, c: Catalog) => quoteTour(t, c).options.find((o) => o.tier === "Recommended")!;
const line = (o: { lines: { key: string; amount: number }[] }, k: string) => o.lines.find((l) => l.key === k)?.amount;

describe("tour price", () => {
  it("charges rooms per night", () => expect(rec(trip(), cat()).total).toBe(2000));
  it("adds only the meals the room rate leaves out", () => {
    const o = rec(trip({ mealPlan: "AP" }), cat());
    expect(line(o, "meals")).toBe(2 * 2 * 200);
  });
  it("applies each hotel's child ages", () => {
    const children = [{ age: 5, bed: false }, { age: 8, bed: false }];
    expect(rec(trip({ children }), cat()).total).toBe(2 * (1000 + 200));
    expect(rec(trip({ children }), cat({ stays: [stay(1, { child_free_upto: 3 })] })).total).toBe(2 * (1000 + 400));
  });
  it("counts a child over the adult age as an adult needing a bed", () => expect(rec(trip({ children: [{ age: 13, bed: false }] }), cat()).total).toBe(2 * 1300));
  it("uses the child bed rate when there is one, else the extra bed rate", () => {
    const t = trip({ children: [{ age: 9, bed: true }] });
    expect(rec(t, cat()).total).toBe(2600);
    expect(rec(t, cat({ stayRates: [rate(1, { child_bed: 250 })] })).total).toBe(2500);
  });
  it("gives children the meal percentage", () => expect(line(rec(trip({ mealPlan: "MAP", children: [{ age: 8, bed: false }] }), cat()), "meals")).toBe(2 * (200 + 50)));
  it("applies margin to every line, then tax on the sum", () => {
    const o = rec(trip({ transport: "full", vehicles: [{ slug: "sedan", qty: 1 }] }), cat({ pricing: { marginPercent: 20, cabMarginPercent: 0, taxPercent: 5 } }));
    expect(line(o, "stay")).toBe(2400); expect(line(o, "transport")).toBe(1800); expect(line(o, "tax")).toBe(210); expect(o.total).toBe(4410);
    expect(o.lines.reduce((a, l) => a + l.amount, 0)).toBe(o.total); expect(o.perPerson).toBe(2205);
  });
  it("switches to the season rate on the right nights, across new year", () => {
    const c = cat({ seasons: [{ id: 9, name: "Peak", start_md: "12-20", end_md: "01-05", priority: 1 }], stayRates: [rate(1), rate(1, { season_id: 9, room: 3000 })] });
    expect(rec(trip({ startDate: "2026-12-19" }), c).total).toBe(4000);
    expect(rec(trip({ startDate: "2027-01-05" }), c).total).toBe(4000);
    expect(rec(trip({ startDate: "2027-01-06" }), c).total).toBe(2000);
  });
  it("uses the Jammu fare for the road days and the day rate in between", () =>
    expect(line(rec(trip({ pickup: "jammu", drop: "jammu", transport: "full", vehicles: [{ slug: "sedan", qty: 2 }] }), cat()), "transport")).toBe(2 * (4000 + 500 + 4000)));
  it("prices airport transfers by distance when no fare is set", () => expect(line(rec(trip({ transport: "transfers", vehicles: [{ slug: "sedan", qty: 1 }] }), cat()), "transport")).toBe(300));
  it("charges activities by age", () => expect(line(rec(trip({ activities: ["ride"], children: [{ age: 4, bed: false }, { age: 6, bed: false }] }), cat()), "sightseeing")).toBe(250));
});

describe("never invents a price", () => {
  const none = (t: Trip, c: Catalog) => { const o = rec(t, c); expect(o.total).toBeNull(); expect(o.lines).toEqual([]); expect(o.gaps.length).toBeGreaterThan(0); };
  it("margin not set", () => none(trip(), cat({ pricing: { marginPercent: null, cabMarginPercent: null, taxPercent: 5 } })));
  it("tax not set", () => none(trip(), cat({ pricing: { marginPercent: 5, cabMarginPercent: 5, taxPercent: null } })));
  it("no hotel in class", () => none(trip({ category: "5-star" }), cat()));
  it("no rate", () => none(trip(), cat({ stayRates: [] })));
  it("no child rate", () => none(trip({ children: [{ age: 8, bed: false }] }), cat({ stayRates: [rate(1, { child_no_bed: null })] })));
  it("no meal rate", () => none(trip({ mealPlan: "MAP" }), cat({ stayRates: [rate(1, { dinner: null })] })));
  it("no fare", () => none(trip({ pickup: "katra", transport: "full", vehicles: [{ slug: "sedan", qty: 1 }] }), cat()));
  it("stranger trip", () => none(trip({ tripType: "stranger" }), cat()));
  it("too few seats", () => none(trip({ adults: 6, rooms: 3, transport: "full", vehicles: [{ slug: "sedan", qty: 1 }] }), cat()));
  it("leaves an unpriced extra out and says so", () => { const o = rec(trip({ activities: ["decor"] }), cat()); expect(o.total).toBe(2000); expect(o.unpriced).toEqual(["Decor"]); });
  it("hides the reasons from customers", () => {
    const q = { kind: "tour" as const, validUntil: "", inclusions: [], exclusions: [], terms: [], ...quoteTour(trip(), cat({ stayRates: [] })) };
    expect(publicQuote(q).options.every((o) => o.gaps.length === 0)).toBe(true);
  });
});

describe("options", () => {
  it("offers the class below and above the one chosen", () => expect(quoteTour(trip(), cat()).options.map((o) => o.category)).toEqual(["3 Star Budget", "3 Star Deluxe", "3 Star Premium"]));
  it("drops a tier at the end of the scale", () => expect(quoteTour(trip({ category: "2-star" }), cat()).options.map((o) => o.tier)).toEqual(["Recommended", "Premium"]));
  it("puts the first night on a houseboat when mixed", () => {
    const c = cat({ stays: [stay(1, {}), stay(2, { kind: "houseboat", category: "luxury" })], stayRates: [rate(1), rate(2, { room: 5000 })] });
    const o = rec(trip({ stayMix: "hotel_houseboat" }), c);
    expect(o.stays.map((s) => [s.name, s.nights])).toEqual([["Stay 2", 1], ["Stay 1", 1]]); expect(o.total).toBe(6000);
  });
});

describe("itinerary", () => {
  it("always has one more day than nights and ends in Srinagar", () => {
    const places = [[], ["gurez"], ["gulmarg", "pahalgam"], ["lolab", "keran", "sonmarg"], ["gurez", "bangus", "pahalgam", "daksum"]];
    for (let nights = 1; nights <= 21; nights++) for (const destinations of places) for (const stayMix of ["hotel", "houseboat", "hotel_houseboat", "hotel_resort_houseboat"] as const) {
      const p = planTrip({ ...trip(), nights, destinations, stayMix });
      expect(p.days).toHaveLength(nights + 1); expect(p.nights).toHaveLength(nights); expect(p.nights.at(-1)).toBe("srinagar");
      if (stayMix === "houseboat") expect(new Set(p.nights)).toEqual(new Set(["srinagar"]));
    }
  });
  it("says when a place does not fit", () => expect(planTrip(trip({ destinations: ["gurez"] })).notes.join()).toContain("not enough days for Gurez"));
  it("warns about snow", () => expect(planTrip(trip({ nights: 5, startDate: "2027-01-10", destinations: ["gurez"] })).notes.join()).toContain("Snow"));
});

describe("cab", () => {
  const cab = (o: Partial<CabTrip> = {}): CabTrip => ({ date: "2027-06-01", time: "10:00", pickup: "jammu", pickupOther: "", drop: "srinagar", dropOther: "", passengers: 3, bags: 2, vehicle: "sedan", type: "one_way", days: 1, requests: "", ...o });
  it("one way, either direction", () => { expect(quoteCab(cab(), cat()).total).toBe(4000); expect(quoteCab(cab({ pickup: "srinagar", drop: "jammu" }), cat()).total).toBe(4000); });
  it("round trip fare", () => expect(quoteCab(cab({ type: "round_trip" }), cat()).total).toBe(7000));
  it("several days with driver nights", () => expect(quoteCab(cab({ type: "multi_day", days: 3 }), cat()).total).toBe(1600));
  it("adds vehicles for a bigger party", () => expect(quoteCab(cab({ passengers: 7 }), cat())).toMatchObject({ qty: 2, total: 8000 }));
  it("does not price an unknown place", () => expect(quoteCab(cab({ pickup: "other" }), cat()).total).toBeNull());
});
