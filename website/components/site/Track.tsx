"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

/** Where this visitor came from. Kept for the browser session and saved with their enquiry. */
export function source(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem("source") ?? "{}"); } catch { return {}; }
}
export function track(name: "page_view" | "whatsapp_click" | "form_start" | "enquiry") {
  const w = window as W;
  if (name === "whatsapp_click") { w.gtag?.("event", "whatsapp_click"); w.fbq?.("track", "Contact"); }
  if (name === "enquiry") { w.gtag?.("event", "generate_lead"); w.fbq?.("track", "Lead"); }
  let visitor = "";
  try { visitor = sessionStorage.getItem("visitor") ?? crypto.randomUUID(); sessionStorage.setItem("visitor", visitor); } catch {}
  const body = JSON.stringify({ name, path: location.pathname.replace(/^\/quote\/.*/, "/quote"), campaign: source().utm_campaign ?? source().landing ?? "", visitor });
  navigator.sendBeacon("/api/event", new Blob([body], { type: "application/json" }));
}

export function Track({ gaId, pixelId }: { gaId: string; pixelId: string }) {
  const path = usePathname();
  useEffect(() => {
    try {
      if (!sessionStorage.getItem("source")) {
        const p = new URLSearchParams(location.search);
        const s: Record<string, string> = { landing: location.pathname.replace(/^\/quote\/.*/, "/quote") };
        for (const k of KEYS) { const v = p.get(k); if (v) s[k] = v.slice(0, 100); }
        if (document.referrer && !document.referrer.startsWith(location.origin)) s.referrer = new URL(document.referrer).hostname;
        sessionStorage.setItem("source", JSON.stringify(s));
      }
    } catch {}
    track("page_view");
  }, [path]);
  useEffect(() => {
    const click = (e: MouseEvent) => { if ((e.target as Element).closest?.('a[href^="https://wa.me/"]')) track("whatsapp_click"); };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  // Quotation links are private, so outside analytics never load on them.
  if (path.startsWith("/quote/")) return null;
  const ga = /^G-[A-Z0-9]+$/.test(gaId) && gaId, px = /^\d{5,20}$/.test(pixelId) && pixelId;
  return (
    <>
      {ga && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} /><Script id="ga">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${ga}')`}</Script></>}
      {px && <Script id="px">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${px}');fbq('track','PageView')`}</Script>}
    </>
  );
}
