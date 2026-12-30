import writeExcel from "write-excel-file/node";
import { currentAdmin } from "@/lib/auth";
import { fmtDate, todayIST } from "@/lib/constants";
import { getCatalog } from "@/lib/data";
import { db } from "@/lib/db";
import type { Quote } from "@/lib/engine";
import { requirements, type Enquiry } from "@/lib/enquiries";

export async function GET(req: Request) {
  if (!(await currentAdmin())) return new Response("Log in first", { status: 401 });
  const status = new URL(req.url).searchParams.get("status") ?? "";
  const [rows, cat] = await Promise.all([
    db()`select e.*, (select data from quotes q where q.enquiry_id = e.id order by version desc limit 1) as quote from enquiries e where ${status} = '' or status = ${status} order by created_at desc limit 20000`,
    getCatalog(),
  ]);
  const head = ["Enquiry", "Received", "Type", "Status", "Name", "WhatsApp", "Email", "City", "Travel date", "Requirements", "Recommended price (₹)", "Source", "Notes"];
  const data = rows.map((r) => {
    const e = r as unknown as Enquiry, q = r.quote as Quote;
    const best = q.options.find((o) => o.tier === "Recommended") ?? q.options[0];
    const text = [e.ref, e.created_at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }), e.kind, e.status, e.name, e.whatsapp, e.email, e.city, fmtDate(e.travel_date), requirements(e, cat).map(([k, v]) => `${k}: ${v}`).join("; ")];
    return [...text.map((value) => ({ type: String, value })), best?.total == null ? null : { type: Number, value: best.total, format: "#,##0" }, { type: String, value: Object.values(e.source).join(", ") }, { type: String, value: e.admin_notes }];
  });
  const file = await writeExcel([head.map((value) => ({ value, fontWeight: "bold" as const })), ...data], { sheet: "Enquiries", stickyRowsCount: 1, columns: [10, 20, 8, 12, 22, 18, 26, 16, 14, 60, 20, 26, 40].map((width) => ({ width })) }).toBuffer();
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="bilug-enquiries-${todayIST()}.xlsx"`, "Cache-Control": "no-store" } });
}
