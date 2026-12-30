export const SEGMENTS = [["tour-3n", "Tour, 3 nights"], ["tour-4n", "Tour, 4 nights"], ["tour-5n", "Tour, 5 nights"], ["tour-6n", "Tour, 6 nights"], ["honeymoon", "Honeymoon"], ["offbeat", "Offbeat"], ["cab-day", "Cab, per day"], ["cab-trip", "Cab, day trip"]] as const;
export const CLASSES = [["3-star", "Budget or 3 star"], ["4-star", "4 star"], ["5-star", "5 star"], ["sedan", "Sedan"], ["suv", "Ertiga or Innova"], ["crysta", "Innova Crysta"], ["tempo", "Tempo Traveller"]] as const;
export const BASES = [["person", "Per person"], ["couple", "Per couple"], ["vehicle", "Per vehicle"]] as const;
export type Rate = { company: string; segment: string; class: string; price: number; price_to: number | null; basis: string };

/** Couple prices are halved so they compare with per-person ones; a published range counts as its middle. */
export const unitPrice = (r: Rate) => Math.round(((r.price + (r.price_to ?? r.price)) / 2) / (r.basis === "couple" ? 2 : 1));

export function summarise(rates: Rate[]) {
  const groups = new Map<string, Rate[]>();
  for (const r of rates) { const k = `${r.segment}|${r.class}`; groups.set(k, [...(groups.get(k) ?? []), r]); }
  return SEGMENTS.flatMap(([s, segment]) => CLASSES.flatMap(([c, name]) => {
    const g = groups.get(`${s}|${c}`);
    if (!g) return [];
    const v = g.map(unitPrice).sort((a, b) => a - b), m = v.length >> 1;
    return [{ segment, class: name, low: v[0], middle: v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2), high: v[v.length - 1], prices: v.length, companies: new Set(g.map((r) => r.company)).size }];
  }));
}
