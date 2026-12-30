import { getCatalog } from "@/lib/data";
import { enquiryByToken } from "@/lib/enquiries";
import { quotePdf } from "@/lib/pdf";
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const [found, cat] = await Promise.all([enquiryByToken((await params).token), getCatalog()]);
  if (!found) return new Response("Not found", { status: 404 });
  const pdf = await quotePdf(found.enquiry, found.quote, cat);
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="Bilu-G-Travels-${found.enquiry.ref}.pdf"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
