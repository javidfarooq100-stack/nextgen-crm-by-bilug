import type { Metadata } from "next";
import { lines } from "@/lib/content";
import { getCatalog } from "@/lib/data";
export const metadata: Metadata = { title: "Terms" };
export default async function Terms() {
  const { content: c } = await getCatalog();
  return <div className="wrap max-w-3xl py-10 text-lg"><h1 className="text-4xl">Terms</h1><ul className="mt-6 list-disc space-y-3 pl-5">{lines(c.terms).map((x) => <li key={x}>{x}</li>)}</ul><h2 className="mt-10 text-2xl md:text-2xl">Not included unless your quotation lists it</h2><ul className="mt-4 list-disc space-y-2 pl-5">{lines(c.exclusions).map((x) => <li key={x}>{x}</li>)}</ul></div>;
}
