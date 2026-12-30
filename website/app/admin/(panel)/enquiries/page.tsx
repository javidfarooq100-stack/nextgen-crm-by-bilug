import Link from "next/link";
import { EnquiryTable } from "@/components/admin/EnquiryTable";
import { requireAdmin } from "@/lib/auth";
import { STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
const SIZE = 50;
export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireAdmin();
  const { status = "", q: find = "", page = "1" } = await searchParams;
  const p = Math.max(1, Number(page) || 1), like = `%${find.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await db()`select id, ref, kind, name, whatsapp, travel_date, status, created_at from enquiries where (${status} = '' or status = ${status}) and (${find} = '' or name ilike ${like} or whatsapp ilike ${like} or ref ilike ${like} or city ilike ${like} or email ilike ${like}) order by created_at desc limit ${SIZE + 1} offset ${(p - 1) * SIZE}`;
  const link = (n: number) => `?${new URLSearchParams({ status, q: find, page: String(n) })}`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Enquiries</h1><div className="flex flex-wrap gap-3"><Link className="btn-line" href="/plan" target="_blank">New quotation for a customer</Link><a className="btn-dark" href={`/api/admin/export?${new URLSearchParams({ status })}`}>Download Excel</a></div></div>
      <form className="grid gap-3 rounded-xl bg-white p-4 sm:grid-cols-[1fr_14rem_auto] sm:items-end"><label><span className="lbl">Search</span><input name="q" className="field" defaultValue={find} placeholder="Name, number, city or enquiry" /></label><label><span className="lbl">Status</span><select name="status" className="field" defaultValue={status}><option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label><button className="btn-dark">Show</button></form>
      <section className="rounded-xl bg-white p-4"><EnquiryTable rows={rows.slice(0, SIZE) as never} /></section>
      <p className="flex gap-6 text-lg">{p > 1 && <Link className="link" href={link(p - 1)}>Newer</Link>}{rows.length > SIZE && <Link className="link" href={link(p + 1)}>Older</Link>}</p>
    </div>
  );
}
