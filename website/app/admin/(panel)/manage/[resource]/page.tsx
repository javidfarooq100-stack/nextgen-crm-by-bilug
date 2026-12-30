import Link from "next/link";
import { notFound } from "next/navigation";
import { MENU, RESOURCES, showValue } from "@/lib/admin/resources";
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
      <section className="overflow-x-auto rounded-xl bg-white p-4">{rows.length ? <table className="w-full min-w-[36rem] text-left text-lg"><thead><tr className="text-base text-reed">{cols.map((c) => <th key={c.name} className="py-2 pr-4 font-normal">{c.label}</th>)}{kid && <th className="font-normal">{r.child!.title}</th>}</tr></thead><tbody>{rows.map((x) => <tr key={x.id} className="border-t border-mist">{cols.map((c, i) => <td key={c.name} className="py-2.5 pr-4">{i === 0 ? <Link className="link" href={`/admin/manage/${resource}/${x.id}`}>{showValue(c, x[c.name])}</Link> : showValue(c, x[c.name])}</td>)}{kid && <td className={x.rates ? "" : "font-semibold text-chinar"}>{x.rates || "None yet"}</td>}</tr>)}</tbody></table> : <p className="text-lg">Nothing here yet.</p>}</section>
    </div>
  );
}
