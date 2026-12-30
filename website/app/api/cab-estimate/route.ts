import { getCatalog } from "@/lib/data";
import { quoteCab } from "@/lib/engine";
import { cabProblems, cabTripSchema } from "@/lib/schema";
export async function POST(req: Request) {
  const p = cabTripSchema.safeParse(await req.json().catch(() => null));
  if (!p.success || cabProblems(p.data).length) return Response.json({ total: null, ready: false });
  const { total, vehicles } = quoteCab(p.data, await getCatalog());
  return Response.json({ total, vehicles, ready: true });
}
