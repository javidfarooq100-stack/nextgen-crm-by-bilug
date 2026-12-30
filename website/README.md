# Bilu G Travels Kashmir: website, quotations and admin

Next.js, Tailwind and Postgres (Supabase works). Customers build a trip or a cab booking and get a quotation at once. Staff manage rates, packages and enquiries at `/admin`.

## How prices work

`lib/engine.ts` works out every price from the rates in the admin panel:

1. Rooms for each night, from the season rate for that date or else the all-year rate, plus extra beds and children under each hotel's own age rules
2. Meals not already in the room rate
3. Vehicle day rates, plus fixed fares or km rates for transfers
4. Activities
5. Your margin on each line, then tax

**It never guesses.** If a hotel rate, fare, margin or tax is missing, the customer sees "Price on request", the enquiry is still saved, and the admin panel names the missing rate. Customers never see net rates, margin or missing-rate notes.

## Run it on a computer

Needs Node 20 or newer and Postgres.

```bash
npm install
cp .env.example .env.local     # set DATABASE_URL
npm run db:migrate             # tables, vehicles, packages (no prices)
npm run admin:create           # asks for email and password; run again to reset a password
npm run db:demo-rates          # optional INVENTED rates, local databases only
npm run dev
```

`npm test` checks the engine and `npm run typecheck` checks the code.

## Put it online

1. **Database.** Create a Supabase project in Mumbai (ap-south-1). Copy the *Transaction pooler* connection string.
2. **Hosting.** On Vercel, import this repository and set **Root Directory** to `website`. Add the variables from `.env.example`.
3. **Set up the database.** On a computer, put the same `DATABASE_URL` in `.env.local`, then run `npm run db:migrate` and `npm run admin:create`.
4. **Enter your rates** in `/admin`, in this order: Settings (margin and tax), Hotels and houseboats, Vehicles, Routes and fares, Activities. The overview lists what is still missing.
5. **Test on the Vercel address** before touching the domain. Compare a few quotations with ones you worked out by hand.
6. **Domain.** The present website is on Netlify. Leave that Netlify project in place as a fallback. Add `kashmirtourpackages.info` in Vercel and change the DNS records it shows you. Leave any MX records alone; they carry email. Old addresses redirect to the matching new pages (`next.config.ts`).
7. Submit `https://kashmirtourpackages.info/sitemap.xml` in Google Search Console.

## Email alerts

With Gmail, turn on 2-step verification, create an *App Password*, and use it as `SMTP_PASS`. `SMTP_USER` is the Gmail address.

## WhatsApp

The WhatsApp buttons work without any setup. Automatic messages use Meta's official Cloud API and need a Meta business account, a number for the API, and two approved templates in the *Utility* category:

- `new_enquiry_alert` (to your team): `New enquiry {{1}} from {{2}}, {{3}}. Travel date {{4}}. Price: {{5}}. Open the admin panel to reply.`
- `quotation_ready` (to the customer): `Hello {{1}}, your Kashmir quotation {{2}} is ready. Recommended price: {{3}}. See it here: {{4}} Reply here with any question.`

Check with Meta before using 6006070550 for the API: a number in the normal WhatsApp app may need extra steps or a different number. Each enquiry in the admin panel shows whether its alerts were sent.

## Instagram links

Pages under `/offers/` are made for campaigns: `instagram`, `honeymoon`, `family`, `group`, `cab`, `customized`. Add a tag to tell reels apart, such as `/offers/instagram?utm_campaign=gulmarg-reel`. The admin overview shows enquiries for each tag.

## Competitor prices

Admin, "Competitor prices" holds what other companies advertise, with the web page and the date it was checked. It is for staff only and the quotation engine never reads it. The prices themselves are kept out of this public repository: add them in the admin, or run the private `competitor-rates.sql` file in the Supabase SQL editor after `npm run db:migrate`.

## Hotel supplier APIs

None is connected, and the site does not claim live availability. Checked December 2026:

| Supplier | Position |
| --- | --- |
| Hotelbeds | Free test key; live access needs certification and a contract. The best one to apply to first. |
| Expedia Rapid | Partner approval first, then a launch review. |
| Amadeus | Self-service access closed in July 2026. Enterprise contract only. |
| Booking.com, Agoda | Not confirmed. Ask their partner teams. |

Once a supplier approves you, its rates can go in through `priceStays` in `lib/engine.ts`.
