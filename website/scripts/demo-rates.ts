import "./env";
import { connect } from "../lib/db";
import { LADDER } from "../lib/constants";
// INVENTED rates so the site can be tried on a developer's machine. Refuses any database that is not local.
const host = new URL(process.env.DATABASE_URL ?? "postgres://none").hostname;
if (!["localhost", "127.0.0.1"].includes(host)) { console.error("Demo rates are invented and only load into a local database."); process.exit(1); }
const q = connect();
await q.begin(async (t) => {
  await t`delete from stays where supplier = 'DEMO'`;
  const places = ["srinagar", "gulmarg", "pahalgam", "gurez", "lolab", "keran", "bangus"];
  for (const [i, category] of LADDER.entries()) for (const [j, location] of places.entries()) {
    const room = 1500 + i * i * 450 + (j ? 400 : 0);
    const [s] = await t`insert into stays (name, kind, category, location, supplier) values (${`Demo ${category} hotel, ${location}`}, 'hotel', ${category}, ${location}, 'DEMO') returning id`;
    await t`insert into stay_rates (stay_id, base_plan, room, extra_bed, child_no_bed, lunch, dinner, child_meal_percent) values (${s.id}, 'CP', ${room}, ${Math.round(room * 0.3)}, ${Math.round(room * 0.15)}, 350, 400, 60)`;
  }
  for (const [category, room] of [["3-budget", 2000], ["3-premium", 3500], ["5-star", 9000]] as const) {
    const [s] = await t`insert into stays (name, kind, category, location, supplier) values (${`Demo ${category} houseboat`}, 'houseboat', ${category}, 'srinagar', 'DEMO') returning id`;
    await t`insert into stay_rates (stay_id, base_plan, room, extra_bed, child_no_bed, lunch) values (${s.id}, 'MAP', ${room}, 800, 400, 350)`;
  }
  const day: Record<string, number> = { sedan: 2000, ertiga: 2600, innova: 3000, crysta: 3600, "tempo-9": 4500, "tempo-12": 5000, "tempo-17": 6500, urbania: 9000 };
  await t`delete from vehicle_rates`;
  for (const [slug, d] of Object.entries(day)) await t`insert into vehicle_rates (vehicle_id, per_day, per_km, driver_night) select id, ${d}, ${Math.round(d / 100)}, 300 from vehicles where slug = ${slug}`;
  const km: [string, string, number][] = [["srinagar-airport", "srinagar", 15], ["srinagar-station", "srinagar", 12], ["srinagar", "gulmarg", 50], ["srinagar", "pahalgam", 90], ["srinagar", "sonmarg", 80], ["jammu", "srinagar", 250], ["katra", "srinagar", 240], ["gulmarg", "pahalgam", 140]];
  for (const [a, b, d] of km) await t`update routes set distance_km = ${d} where from_place = ${a} and to_place = ${b}`;
  await t`update activities set price = 1000 where slug in ('shikara','gondola-1')`;
  await t`insert into settings values ('pricing', ${t.json({ marginPercent: 15, cabMarginPercent: 10, taxPercent: 5, validDays: 7 })}) on conflict (key) do update set value = excluded.value`;
});
await q.end();
console.log("Demo rates loaded. They are invented.");
