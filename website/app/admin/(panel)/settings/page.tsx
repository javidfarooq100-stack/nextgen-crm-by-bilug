import { SettingsForm } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getCatalog } from "@/lib/data";
export default async function Settings() { await requireAdmin(); const c = await getCatalog(); return <><h1 className="mb-6 text-4xl">Settings</h1><SettingsForm pricing={c.pricing} content={c.content} /></>; }
