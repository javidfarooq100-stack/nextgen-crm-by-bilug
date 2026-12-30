export type Place = {
  key: string; name: string; blurb: string; day: string; art: string;
  /** Full days the visit takes. Remote valleys end with the drive back to Srinagar. */
  days: 1 | 2 | 3;
  /** "optional": overnight when there is room for it. "always": too far for a day trip. */
  overnight?: "optional" | "always";
  offbeat?: boolean;
  /** Months (1-12) when snow commonly closes the road. */
  snowMonths?: number[];
  caution?: string;
};

export const PLACES: Place[] = [
  { key: "gulmarg", name: "Gulmarg", art: "gulmarg", days: 1, overnight: "optional", blurb: "Meadow in summer, ski slope in winter, and the Gondola up to Apharwat.", day: "Drive up through pine forest to Gulmarg. Time for the meadow, the Gondola if you have tickets, and snow activities in season." },
  { key: "pahalgam", name: "Pahalgam", art: "pahalgam", days: 1, overnight: "optional", blurb: "The Lidder river, pine slopes, and Aru and Betaab valleys close by.", day: "Drive to Pahalgam past the saffron fields of Pampore. Aru, Betaab and Chandanwari are visited in local union cabs." },
  { key: "srinagar", name: "Srinagar", art: "dal", days: 1, blurb: "Dal Lake, shikaras, Mughal gardens and the old city.", day: "Srinagar sightseeing: Nishat and Shalimar gardens, the Boulevard along Dal Lake, and the old city." },
  { key: "sonmarg", name: "Sonmarg", art: "sonmarg", days: 1, blurb: "Glacier views and the Sindh river, on the road to Ladakh.", day: "Day trip to Sonmarg along the Sindh river. Ponies or local cabs go on towards Thajiwas glacier." },
  { key: "doodhpathri", name: "Doodhpathri", art: "gulmarg", days: 1, offbeat: true, blurb: "Rolling meadows cut by a milky stream, with few crowds.", day: "Day trip to the meadows and stream of Doodhpathri." },
  { key: "yousmarg", name: "Yousmarg", art: "gulmarg", days: 1, offbeat: true, blurb: "Quiet meadow ringed by pine, with a walk to Nilnag lake.", day: "Day trip to Yousmarg, with a walk or pony ride through the pines." },
  { key: "aharbal", name: "Aharbal", art: "pahalgam", days: 1, offbeat: true, blurb: "The big waterfall on the Vishow river.", day: "Day trip through apple orchards to Aharbal waterfall." },
  { key: "daksum", name: "Daksum", art: "pahalgam", days: 1, offbeat: true, blurb: "Forest and river beyond Kokernag.", day: "Day trip to Daksum by way of Kokernag gardens." },
  { key: "sinthan", name: "Sinthan Top", art: "sonmarg", days: 1, offbeat: true, snowMonths: [11, 12, 1, 2, 3, 4], blurb: "High pass with wide views and late snow.", day: "A long day out to Sinthan Top. Early start." },
  { key: "bangus", name: "Bangus Valley", art: "gulmarg", days: 2, overnight: "always", offbeat: true, snowMonths: [11, 12, 1, 2, 3], blurb: "Wild high grassland in Kupwara.", day: "Drive to Bangus Valley in Kupwara and stay nearby.", caution: "Entry to Bangus depends on local permission." },
  { key: "lolab", name: "Lolab Valley", art: "pahalgam", days: 2, overnight: "always", offbeat: true, blurb: "Orchards, springs and forest villages.", day: "Drive north to Lolab Valley and explore its villages and springs." },
  { key: "keran", name: "Keran", art: "pahalgam", days: 2, overnight: "always", offbeat: true, snowMonths: [12, 1, 2, 3], blurb: "Village on the Kishanganga river at the Line of Control.", day: "Drive over Pharkian Pass to Keran on the Kishanganga.", caution: "Keran is near the Line of Control. Carry original ID; entry needs local permission." },
  { key: "gurez", name: "Gurez Valley", art: "sonmarg", days: 3, overnight: "always", offbeat: true, snowMonths: [11, 12, 1, 2, 3, 4], blurb: "Log villages under Habba Khatoon peak.", day: "Drive over Razdan Pass to Gurez Valley.", caution: "Gurez is near the Line of Control. Carry original ID; entry needs local permission." },
];
export const place = (k: string) => PLACES.find((p) => p.key === k);
/** Every point a route can start or end at. */
export const ROUTE_POINTS: [string, string][] = [
  ["srinagar-airport", "Srinagar Airport"], ["srinagar-station", "Srinagar Railway Station"], ["srinagar", "Srinagar"],
  ["jammu", "Jammu"], ["katra", "Katra"], ["delhi", "Delhi"],
  ...PLACES.filter((p) => p.key !== "srinagar").map((p) => [p.key, p.name] as [string, string]),
];
export const pointName = (k: string) => ROUTE_POINTS.find((p) => p[0] === k)?.[1] ?? k;
