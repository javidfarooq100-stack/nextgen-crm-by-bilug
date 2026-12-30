import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/Forms";
import { Logo } from "@/components/site/Shell";
import { currentAdmin } from "@/lib/auth";
export const metadata = { title: "Admin login", robots: { index: false } };
export default async function Login() { if (await currentAdmin()) redirect("/admin"); return <main className="grid min-h-dvh place-items-center bg-snow p-4"><div className="w-full max-w-sm rounded-xl bg-white p-6"><Logo /><h1 className="mt-6 mb-4 text-3xl">Admin login</h1><LoginForm /></div></main>; }
