import Link from "next/link";
import { notFound } from "next/navigation";
import { RowForm, type Lists } from "@/components/admin/Forms";
import { MENU, RESOURCES, showValue } from "@/lib/admin/resources";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
export default async function Edit({ params }: { params: Promise<{ resource: string; id: string }> }) {
  await requireAdmin();
  const { resource, id: raw } = await params;
  const id = raw === "new" ? null : Number(raw);
  if (!MENU.includes(resource) || (id != null && !Number.isInteger(id))) notFound();
  const r = RESOURCES[resource], q = db();
  const [row] = id ? await q`select * from ${q(r.table)} where id = ${id}` : [null];
  if (id && !row) notFound();
  const kid = r.child && RESOURCES[r.child.key];
  const [seasons, vehicles, kids] = await Promise.all([q`select id, name from seasons order by start_md`, q`select id, slug, name from vehicles order by sort, id`, id && kid ? q`select * from ${q(kid.table)} where ${q(r.child!.parent)} = ${id} order by ${q.unsafe(kid.order)}` : []]);
  const lists: Lists = { seasons: seasons.map((s) => [String(s.id), s.name]), vehicles: vehicles.map((v) => [String(v.id), v.name]), vehicleSlugs: vehicles.map((v) => [v.slug, v.name]) };
  const box = "rounded-xl bg-white p-5";
  return (
    <div className="space-y-6">
      <div><Link className="link text-lg" href={`/admin/manage/${resource}`}>{r.title}</Link><h1 className="mt-2 text-4xl">{row ? r.list.slice(0, resource === "routes" ? 2 : 1).map((n) => showValue(r.fields.find((f) => f.name === n)!, row[n])).join(" to ") : `Add ${r.one}`}</h1></div>
      <section className={box}><RowForm resource={resource} id={id} fields={r.fields} row={row ? { ...row } : null} lists={lists} one={r.one} /></section>
      {id && kid && <><div><h2 className="text-3xl">{r.child!.title}</h2><p className="mt-1 max-w-3xl text-lg">{r.child!.help}</p></div>{kids.map((k) => <section key={k.id} className={box}><RowForm resource={r.child!.key} id={k.id} parentId={id} fields={kid.fields} row={{ ...k }} lists={lists} one={kid.one} /></section>)}<section className={`${box} border-2 border-dashed border-reed/50`}><h3 className="mb-4 text-2xl">Add a {kid.one}</h3><RowForm key={kids.length} resource={r.child!.key} id={null} parentId={id} fields={kid.fields} row={null} lists={lists} one={kid.one} /></section></>}
      {!id && kid && <p className="text-lg">Add it first, then you can enter its {r.child!.title.toLowerCase()}.</p>}
    </div>
  );
}
