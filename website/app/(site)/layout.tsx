import Link from "next/link";
import { Header, Logo, StickyCta } from "@/components/site/Shell";
import { Track } from "@/components/site/Track";
import { waLink, waNumber } from "@/lib/content";
import { getCatalog } from "@/lib/data";
import { CATEGORIES } from "@/lib/constants";
import { CAMPAIGNS } from "@/lib/campaigns";

export const dynamic = "force-dynamic";
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { content: c } = await getCatalog();
  const wa = waLink(waNumber(c), "Hello Bilu G Travels Kashmir, I would like to plan a trip to Kashmir.");
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <Header phone={c.phone1} />
      <main id="main">{children}</main>
      <footer className="bg-ink pt-12 pb-28 text-lg text-white md:pb-12">
        <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo full />
            <p className="mt-4 text-xl font-semibold">Bilu G Travels Kashmir</p>
            <p>Your Trusted Local Travel Partner</p>
            <p className="mt-4 text-mist">Director: Mr. Javid Farooq<br />{c.address}{c.gstin && <><br />GSTIN: {c.gstin}</>}</p>
            <p className="mt-4"><a className="hover:underline" href={`tel:+91${c.phone1}`}>{c.phone1}</a>, <a className="hover:underline" href={`tel:+91${c.phone2}`}>{c.phone2}</a><br /><a className="break-all hover:underline" href={`mailto:${c.email}`}>{c.email}</a>{c.instagram && <><br /><a className="hover:underline" href={`https://www.instagram.com/${c.instagram}`}>Instagram: @{c.instagram}</a></>}</p>
          </div>
          <nav aria-label="Packages"><p className="font-semibold">Packages</p><ul className="mt-3 space-y-1.5 text-mist">{CATEGORIES.slice(0, 9).map(([k, n]) => <li key={k}><Link className="hover:underline" href={`/tours/${k}`}>{k === "stranger-trips" ? n : `${n} packages`}</Link></li>)}</ul></nav>
          <nav aria-label="More"><p className="font-semibold">More</p><ul className="mt-3 space-y-1.5 text-mist">{CAMPAIGNS.map((x) => <li key={x.slug}><Link className="hover:underline" href={`/offers/${x.slug}`}>{x.nav}</Link></li>)}<li><Link className="hover:underline" href="/b2b-dmc">For travel agents</Link></li><li><Link className="hover:underline" href="/terms">Terms</Link></li><li><Link className="hover:underline" href="/privacy">Privacy</Link></li></ul></nav>
        </div>
      </footer>
      <StickyCta wa={wa} />
      <Track gaId={c.gaId} pixelId={c.metaPixelId} />
    </>
  );
}
