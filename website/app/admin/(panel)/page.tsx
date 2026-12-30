import Link from "next/link";
import { STATUSES } from "@/lib/constants";
import { getCatalog } from "@/lib/data";
import { db } from "@/lib/db";
import { EnquiryTable } from "@/components/admin/EnquiryTable";
import { requireAdmin } from "@/lib/auth";

export default async function Overview() {
  await requireAdmin();
  const q = db();
  const [cat, latest, [n], status, campaigns, gaps] = await Promise.all([
    getCatalog(),
    q`select id, ref, kind, name, whatsapp, travel_date, status, created_at from enquiries order by created_at desc limit 8`,
    q`select count(distinct visitor) filter (where name = 'page_view')::int as visitors, count(distinct visitor) filter (where name = 'form_start')::int as starts, count(*) filter (where name = 'enquiry')::int as enquiries, count(*) filter (where name = 'whatsapp_click')::int as clicks from events where created_at > now() - interval '30 days'`,
    q`select status, count(*)::int as n from enquiries group by status`,
    q`select coalesce(nullif(source->>'utm_campaign',''), source->>'landing', 'Unknown') as name, count(*)::int as n, count(*) filter (where status = 'Confirmed')::int as won from enquiries where created_at > now() - interval '30 days' group by 1 order by 2 desc limit 8`,
    q`select g as gap, count(distinct z.enquiry_id)::int as n from (select distinct on (enquiry_id) enquiry_id, data from quotes where created_at > now() - interval '60 days' order by enquiry_id, version desc) z, jsonb_array_elements(z.data->'options') o, jsonb_array_elements_text(o->'gaps') g group by g order by 2 desc limit 12`,
  ]);
  const p = cat.pricing;
  const todo: [string, string][] = [];
  if (p.marginPercent == null || p.cabMarginPercent == null || p.taxPercent == null) todo.push(["Set your margin and tax", "/admin/settings"]);
  if (!cat.stayRates.length) todo.push(["Add hotels and houseboats with their rates", "/admin/manage/stays"]);
  if (!cat.vehicleRates.length) todo.push(["Add a day rate for each vehicle", "/admin/manage/vehicles"]);
  if (!cat.routeFares.length && !cat.routes.some((r) => r.distance_km)) todo.push(["Add route fares or distances", "/admin/manage/routes"]);
  const box = "rounded-xl bg-white p-5";
  const Rows = ({ rows, empty }: { rows: [string, number | string][]; empty: string }) => rows.length ? <table className="mt-3 w-full text-lg"><tbody>{rows.map(([k, v]) => <tr key={k} className="border-t border-mist"><th scope="row" className="py-2 pr-3 text-left font-normal break-words">{k}</th><td className="py-2 text-right font-bold whitespace-nowrap">{v}</td></tr>)}</tbody></table> : <p className="mt-3 text-lg">{empty}</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Overview</h1>
      {todo.length > 0 && <section className="rounded-xl bg-canopy p-5 text-lg"><h2 className="text-2xl md:text-2xl">Before the website can show prices</h2><ul className="mt-2 list-disc pl-5">{todo.map(([t, h]) => <li key={h} className="py-1"><Link className="font-semibold underline" href={h}>{t}</Link></li>)}</ul></section>}
      <section className={box}><div className="flex justify-between"><h2 className="text-2xl md:text-2xl">Latest enquiries</h2><Link className="link text-lg" href="/admin/enquiries">See all</Link></div><EnquiryTable rows={latest as never} /></section>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className={box}><h2 className="text-2xl md:text-2xl">Last 30 days</h2><Rows empty="" rows={[["Visits", n.visitors], ["Started a form", n.starts], ["Sent an enquiry", n.enquiries], ["Clicked WhatsApp", n.clicks]]} /></section>
        <section className={box}><h2 className="text-2xl md:text-2xl">All enquiries by status</h2><Rows empty="" rows={STATUSES.map((s) => [s, status.find((x) => x.status === s)?.n ?? 0])} /></section>
        <section className={box}><h2 className="text-2xl md:text-2xl">Where enquiries came from</h2><Rows empty="No enquiries in the last 30 days." rows={campaigns.map((c) => [c.name, `${c.n}${c.won ? `, ${c.won} confirmed` : ""}`])} /></section>
      </div>
      <section className={box}><h2 className="text-2xl md:text-2xl">Rates customers needed but we did not have</h2><Rows empty="None. Every recent quotation priced itself." rows={gaps.map((g) => [g.gap, `${g.n} ${g.n === 1 ? "enquiry" : "enquiries"}`])} /></section>
    </div>
  );
}
