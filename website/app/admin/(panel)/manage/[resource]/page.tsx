import Link from "next/link";
import { notFound } from "next/navigation";
import { MENU, RESOURCES, showValue } from "@/lib/admin/resources";
import { summarise, type Rate } from "@/lib/competitors";
import { inr } from "@/lib/constants";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
export default async function List({ params }: { params: Promise<{ resource: string }> }) {
  await requireAdmin();
  const { resource } = await params;
  if (!MENU.includes(resource)) notFound();
  const r = RESOURCES[resource], q = db();
  const kid = r.child && RESOURCES[r.child.key];
  const rows = await (kid ? q`select t.*, (select count(*)::int from ${q(kid.table)} k where k.${q(r.child!.parent)} = t.id) as rates from ${q(r.table)} t order by ${q.unsafe(r.order)}` : q`select * from ${q(r.table)} order by ${q.unsafe(r.order)}`);
  const cols = r.list.map((n) => r.fields.find((f) => f.name === n)!);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">{r.title}</h1><Link className="btn-main" href={`/admin/manage/${resource}/new`}>Add {r.one}</Link></div>
      {r.help && <p className="max-w-3xl text-lg">{r.help}</p>}
      {resource === "competitors" && rows.length > 0 && <section className="overflow-x-auto rounded-xl bg-white p-4"><h2 className="text-2xl md:text-2xl">Market range</h2><p className="mt-1 text-lg">Tours are per person, with couple prices halved. Where a company shows a range, its midpoint is used. Cabs are per vehicle. Group size and GST differ between companies, so check the list below before you match a price.</p><table className="mt-3 w-full min-w-[36rem] text-left text-lg"><thead><tr className="text-base text-reed">{["Compare under", "Class", "Lowest", "Middle", "Highest", "Companies", "Prices"].map((h) => <th key={h} className="py-2 pr-4 font-normal">{h}</th>)}</tr></thead><tbody>{summarise(rows as unknown as Rate[]).map((g) => <tr key={g.segment + g.class} className="border-t border-mist"><td className="py-2.5 pr-4">{g.segment}</td><td className="pr-4">{g.class}</td><td className="pr-4">{inr(g.low)}</td><td className="pr-4 font-semibold">{inr(g.middle)}</td><td className="pr-4">{inr(g.high)}</td><td className="pr-4">{g.companies}</td><td>{g.prices}</td></tr>)}</tbody></table></section>}
      <section className="overflow-x-auto rounded-xl bg-white p-4">{rows.length ? <table className="w-full min-w-[36rem] text-left text-lg"><thead><tr className="text-base text-reed">{cols.map((c) => <th key={c.name} className="py-2 pr-4 font-normal">{c.label}</th>)}{resource === "competitors" && <th className="font-normal">Source</th>}{kid && <th className="font-normal">{r.child!.title}</th>}</tr></thead><tbody>{rows.map((x) => <tr key={x.id} className="border-t border-mist">{cols.map((c, i) => <td key={c.name} className="py-2.5 pr-4">{i === 0 ? <Link className="link" href={`/admin/manage/${resource}/${x.id}`}>{showValue(c, x[c.name])}</Link> : showValue(c, x[c.name])}</td>)}{resource === "competitors" && <td><a className="link" href={x.source_url} target="_blank" rel="noreferrer">Open page</a></td>}{kid && <td className={x.rates ? "" : "font-semibold text-chinar"}>{x.rates || "None yet"}</td>}</tr>)}</tbody></table> : <p className="text-lg">Nothing here yet.</p>}</section>
    </div>
  );
}
