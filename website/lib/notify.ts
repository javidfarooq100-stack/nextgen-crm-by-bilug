import "server-only";
import nodemailer from "nodemailer";
import { db } from "./db";
import { getCatalog } from "./data";
import { enquiryById, priceText, requirements, siteUrl } from "./enquiries";

type Result = { channel: string; status: "sent" | "failed" | "not set up"; detail: string };

async function email(subject: string, text: string, replyTo: string): Promise<Result> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ENQUIRY_EMAIL_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !ENQUIRY_EMAIL_TO) return { channel: "email", status: "not set up", detail: "" };
  const port = Number(SMTP_PORT || 465);
  await nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 8000, socketTimeout: 10000 })
    .sendMail({ from: SMTP_USER, to: ENQUIRY_EMAIL_TO, replyTo: replyTo || undefined, subject, text });
  return { channel: "email", status: "sent", detail: ENQUIRY_EMAIL_TO };
}

/** Official Cloud API only. Business-started messages must use a template Meta has approved. */
async function whatsapp(channel: string, to: string | undefined, template: string | undefined, params: string[]): Promise<Result> {
  const { WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_API_VERSION = "v23.0", WHATSAPP_TEMPLATE_LANG = "en" } = process.env;
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID || !to || !template) return { channel, status: "not set up", detail: "" };
  const clean = (s: string) => s.replace(/\s+/g, " ").slice(0, 300) || "-"; // Meta rejects line breaks and empty values
  const res = await fetch(`https://graph.facebook.com/${WHATSAPP_API_VERSION}/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: to.replace(/\D/g, ""), type: "template", template: { name: template, language: { code: WHATSAPP_TEMPLATE_LANG }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: clean(text) })) }] } }),
  });
  if (!res.ok) throw new Error(`WhatsApp API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return { channel, status: "sent", detail: "" };
}

/** Runs after the customer has their answer. A failure is recorded and never loses the enquiry. */
export async function notifyNewEnquiry(id: number) {
  const [found, c] = await Promise.all([enquiryById(id), getCatalog()]);
  if (!found) return;
  const { enquiry: e, quote } = found;
  const best = quote.options.find((o) => o.tier === "Recommended") ?? quote.options[0];
  const price = priceText(best);
  const link = `${siteUrl()}/quote/${e.token}`;
  const gaps = [...new Set(quote.options.flatMap((o) => o.gaps))];
  const body = [
    `${e.kind === "tour" ? "Tour" : "Cab"} enquiry ${e.ref}`, "", `Name: ${e.name}`, `WhatsApp: ${e.whatsapp}`, `Email: ${e.email || "-"}`, `City: ${e.city || "-"}`, "",
    ...requirements(e, c).map(([k, v]) => `${k}: ${v}`), `Vehicle: ${quote.vehicles}`, "", ...quote.options.map((o) => `${o.tier} (${o.category}): ${priceText(o)}`),
    ...(gaps.length ? ["", "Rates to add so this prices itself next time:", ...gaps.map((x) => `- ${x}`)] : []), "", `Open in admin: ${siteUrl()}/admin/enquiries/${e.id}`, `Customer's quotation: ${link}`,
  ].join("\n");
  const start = e.travel_date;
  const jobs: [string, Promise<Result>][] = [
    ["email", email(`${e.ref}: ${e.name.replace(/[\r\n]/g, " ")}, ${start}`, body, e.email)],
    ["whatsapp to team", whatsapp("whatsapp to team", process.env.WHATSAPP_TEAM_NUMBER, process.env.WHATSAPP_TEAM_TEMPLATE, [e.ref, e.name, e.whatsapp, start, price])],
    ["whatsapp to customer", whatsapp("whatsapp to customer", e.whatsapp, process.env.WHATSAPP_CUSTOMER_TEMPLATE, [e.name, e.ref, price, link])],
  ];
  for (const [channel, job] of jobs) {
    const r = await job.catch((err): Result => ({ channel, status: "failed", detail: String(err?.message ?? err).slice(0, 400) }));
    await db()`insert into notifications (enquiry_id, channel, status, detail) values (${id}, ${r.channel}, ${r.status}, ${r.detail})`;
  }
}
