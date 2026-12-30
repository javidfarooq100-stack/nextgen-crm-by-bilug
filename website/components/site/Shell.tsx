"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { WaIcon } from "./bits";

const NAV = [["/packages", "Tour packages"], ["/plan", "Plan my trip"], ["/cabs", "Book a cab"], ["/#about", "About us"]];
/** The official logo. The full version, with its tagline, sits on a white plate where the background is dark. */
export function Logo({ full = false }: { full?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return full ? <img src="/logo-full.png" alt="Bilu.G Travels, Travel Company & Events" width={1200} height={291} className="h-auto w-64 rounded-lg bg-white p-3" />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src="/logo.png" alt="Bilu.G Travels" width={720} height={129} className="h-auto w-48 md:w-56" />;
}
export function Header({ phone }: { phone: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  return (
    <header className="sticky top-0 z-30 border-b border-mist bg-white">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Bilu G Travels Kashmir, home"><Logo /></Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {NAV.map(([h, t]) => <Link key={h} href={h} className="text-lg font-semibold hover:text-lake hover:underline">{t}</Link>)}
          <a href={`tel:+91${phone}`} className="text-lg font-semibold whitespace-nowrap">{phone}</a>
        </nav>
        <details ref={menu} className="md:hidden">
          <summary className="list-none rounded-lg border border-reed/50 px-4 py-2 text-lg font-semibold [&::-webkit-details-marker]:hidden">Menu</summary>
          <nav className="absolute inset-x-0 top-16 border-b border-mist bg-white px-4 pb-4 shadow-lg" aria-label="Main">
            {NAV.map(([h, t]) => <Link key={h} href={h} onClick={() => { menu.current!.open = false; }} className="block border-b border-mist py-3 text-xl font-semibold">{t}</Link>)}
            <a href={`tel:+91${phone}`} className="block py-3 text-xl font-semibold">Call {phone}</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
/** Phones: a bar with the two actions that matter. Desktop: a floating WhatsApp button. */
export function StickyCta({ wa }: { wa: string }) {
  const path = usePathname();
  const busy = path === "/plan" || path === "/cabs";
  return (
    <>
      {!busy && !path.startsWith("/quote/") && (
        <div className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-[1fr_auto] gap-2 border-t border-mist bg-white p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:hidden">
          <Link href="/plan" className="btn-main">Check package price now</Link>
          <a href={wa} className="btn-wa px-4" aria-label="Chat on WhatsApp"><WaIcon /></a>
        </div>
      )}
      <a href={wa} className="btn-wa fixed right-6 bottom-6 z-20 hidden shadow-lg md:inline-flex"><WaIcon /> Chat with us</a>
    </>
  );
}
