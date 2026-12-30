import Link from "next/link";
import { logoutAction } from "@/lib/admin/actions";
import { MENU, RESOURCES } from "@/lib/admin/resources";
import { requireAdmin } from "@/lib/auth";
export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  const nav: [string, string][] = [["/admin", "Overview"], ["/admin/enquiries", "Enquiries"], ...MENU.map((k) => [`/admin/manage/${k}`, RESOURCES[k].title] as [string, string]), ["/admin/settings", "Settings"]];
  return (
    <div className="min-h-dvh bg-snow lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-ink text-white lg:min-h-dvh">
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto p-2 lg:sticky lg:top-0 lg:flex-col lg:p-4">
          {nav.map(([h, t]) => <Link key={h} href={h} className="shrink-0 rounded-lg px-3 py-2.5 text-lg font-semibold hover:bg-lake">{t}</Link>)}
          <Link href="/" className="shrink-0 rounded-lg px-3 py-2.5 text-lg hover:bg-lake">View website</Link>
          <form action={logoutAction}><button className="shrink-0 rounded-lg px-3 py-2.5 text-left text-lg whitespace-nowrap hover:bg-lake">Log out<span className="hidden text-sm break-all whitespace-normal lg:block">{u.email}</span></button></form>
        </nav>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
