import Link from "next/link";
import { fmtDate } from "@/lib/constants";
type Row = { id: number; ref: string; kind: string; name: string; whatsapp: string; travel_date: string; status: string; created_at: Date };
const tone: Record<string, string> = { New: "bg-canopy", Contacted: "bg-mist", Quoted: "bg-mist", Confirmed: "bg-wa text-white", Cancelled: "bg-white border border-reed" };
export function EnquiryTable({ rows }: { rows: Row[] }) {
  if (!rows.length) return <p className="mt-4 text-lg">No enquiries here yet.</p>;
  return <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[44rem] text-left text-lg"><thead><tr className="text-base text-reed">{["Enquiry", "Customer", "WhatsApp", "Travel date", "Received", "Status"].map((h) => <th key={h} className="py-2 pr-4 font-normal">{h}</th>)}</tr></thead><tbody>{rows.map((e) => <tr key={e.id} className="border-t border-mist"><td className="py-2.5 pr-4"><Link className="link" href={`/admin/enquiries/${e.id}`}>{e.ref}</Link> {e.kind === "cab" ? "cab" : "tour"}</td><td className="pr-4 font-semibold">{e.name}</td><td className="pr-4 whitespace-nowrap">{e.whatsapp}</td><td className="pr-4 whitespace-nowrap">{fmtDate(e.travel_date)}</td><td className="pr-4 whitespace-nowrap">{new Date(e.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td><td><span className={`rounded-md px-2.5 py-1 text-base font-semibold ${tone[e.status]}`}>{e.status}</span></td></tr>)}</tbody></table></div>;
}
