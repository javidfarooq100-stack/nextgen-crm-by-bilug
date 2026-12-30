import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
export const metadata: Metadata = { title: "Privacy" };
export default async function Privacy() {
  const { content: c } = await getCatalog();
  return (
    <div className="wrap max-w-3xl space-y-5 py-10 text-lg leading-relaxed">
      <h1 className="text-4xl">Privacy</h1>
      <p>When you ask for a quotation we save your name, WhatsApp number, email, city and trip details, including children&apos;s ages, because hotels price by age. We use them to prepare your quotation and to contact you about your trip.</p>
      <p>We share what is needed with the hotels, houseboats and drivers for your booking. We do not sell your details.</p>
      <p>Your quotation has a private link. Anyone you give that link to can open it.</p>
      <p>We count page visits, WhatsApp clicks and enquiries to see which posts bring visitors.{(c.gaId || c.metaPixelId) && " We also use " + [c.gaId && "Google Analytics", c.metaPixelId && "the Meta Pixel"].filter(Boolean).join(" and ") + ", which set cookies."}</p>
      <p>To see, correct or delete your details, or to stop messages, write to <a className="link break-all" href={`mailto:${c.email}`}>{c.email}</a> or call {c.phone1}.</p>
    </div>
  );
}
