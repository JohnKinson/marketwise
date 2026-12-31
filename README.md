# Marketwise. It pays to be wise.

TELOS / Insurance · Phase 1 home insurance demonstration

## Run and deploy

Use Node 24 and npm. Run `npm ci` then `npm run dev`. Open http://localhost:3000.
Run `npm run lint`, `npm run check` and `npm run build`. The static export is in
`out/`. Set SITE_URL to the intended HTTPS origin at build time for social metadata.
Serve the contents of out at the root of a static host with HTTPS. Restrict staging
access and set X-Robots-Tag to noindex until approval. Never serve the Git working tree.

For production-build tests, run `python3 -m http.server 4321 -b 127.0.0.1 -d out`
after building. In another terminal run `npm test`. Set CHROME to a local Chromium
executable if it is outside /usr/bin/chromium. Tests run against local files only
with Chromium sandbox disabled in an isolated environment. They exercise validation,
homeowner and renter routes, edits, sorting, filters, documents, back navigation,
reset and viewport overflow at 375, 820 and 1440 pixels. Screenshots go to /tmp.

## Brand and interface

Marketwise Compare uses generated adaptations of the supplied visual reference. The original attachment was unavailable as a file.
Keep any later original immutable and separate from exports. public/brand contains
the generated owl PNG, its optimised WebP, raster logos and wordmarks named by
intended background, 1200 × 630 social artwork, a transparent owl face
favicon and PNG icons. Run `node tests/brand.mjs` to regenerate the responsive logo copies, wordmarks and social image. Rebuild after.
Local DM Sans and Lora files come from Fontsource. app/style.css defines palette,
spacing, radius, elevation, type, focus, invalid and hover states. The Brand component
and catalogue data in app/page.tsx share these styles with app/Journey.tsx.

## Data boundaries

Only fictional scenarios are supported. The UI uses predefined options, no names,
free text, actual addresses or analytics. Saved comparisons hold example answers and a date in localStorage on GitHub Pages. Refreshing clears unsaved answers. Other apps on the same origin can read browser storage. The host may log requests. Legal text is draft. On GitHub Pages support, sign-in,
purchase and all other product lines are unavailable.

- lib/domain.ts defines customer, consent, property, request, product, coverage,
  provider, integration and quote contracts. No customer record is created.
- Journey constructs a request from active answers. Renters use contents only.
  lib/demo.ts supplies four fictional policy summaries. Amounts and a flat claims
  adjustment affect prices. Other fields illustrate the flow. Monthly amounts are
  annual premiums divided by twelve, without finance charges.
- lib/compare.ts checks limits and excess, filters benefits and sorts by user choice.
  Default annual price order implies no recommendation. Ownership and fees do not
  enter the comparator. WARDEN has no integration, underwriting or special treatment.
- For live products replace the direct synchronous demo call with an asynchronous
  server endpoint in a hosted application. Validate requests server-side, obtain
  any required consent and send minimum necessary fields to individual adapters.
  Keep credentials server-side. Normalise premiums, finance costs, exclusions,
  eligibility, excess types, document versions and expiry. Show unavailable providers
  and partial failures. Test contract mappings and ranking independence before launch.
  Add PostgreSQL only for a defined persistence need with retention and deletion rules.

## Commercial launch backlog

1. Confirm name and artwork rights. Determine UK regulatory perimeter and FCA
   permissions or authorised arrangements with qualified counsel. Approve customer
   disclosures, privacy, terms, financial promotions, complaints and contact routes.
2. Contract providers, verify panel coverage and price accuracy, disclose fees,
   commercial interests and TELOS ownership. Test fair outcomes and conflict controls.
3. Complete data protection review, threat modelling, access controls, redaction,
   security testing, incident response and a WCAG 2.2 AA audit with assistive technology.
4. Pilot with monitored provider failures and support. Consider accounts, opt-in
   reminders, saved comparisons and consent-aware analytics only after review.

## GitHub Pages

Run `npm run build:pages` for the /marketwisecompare project path. Publish only
the resulting out directory, including .nojekyll, at the root of gh-pages.
Select gh-pages and / (root) in Settings → Pages. The source stays on main.
This public demo asks crawlers to skip indexing. It has no access control.
Use TEST_URL to point the journey tests at a local Pages-style mount.

## Optional Cloudflare deployment for internal testers

GitHub Pages uses local saves and has no API. The separate Worker serves a root
static build and the D1-backed API on one Cloudflare hostname. Use fictional data.
Saved answers regenerate current demo prices rather than freezing old prices.
The Access integration is for restricted testing. Review consumer identity,
privacy, abuse controls and retention before opening registration.

1. Run `npm ci --prefix backend`. With Node 24, `node backend/test.mjs` exercises
   the SQL with in-memory SQLite, a stub identity and a missing-token test.
   It does not test a real Cloudflare login.
2. Create a D1 database and apply backend/schema.sql. Copy the example config
   to backend/wrangler.json, supply its database ID and add your custom domain
   route. Keep workers.dev and preview URLs disabled.
3. Protect /api/* on that host using Cloudflare Access, restricting access to
   testers. Configure the team issuer (HTTPS, no trailing slash) and application
   AUD. Use the same Access application for all API endpoints. The Worker verifies
   the Access JWT and uses its subject to scope all operations.
4. Build with `NEXT_PUBLIC_CLOUDFLARE_ACCOUNTS=true npm run build` and run
   `npx wrangler deploy --config backend/wrangler.json` using your authorised
   Cloudflare environment. No credentials belong in the client or Git.
5. Verify login, logout, isolation between two users and deletion on staging.
   Local saves remain on the device and are never automatically uploaded.

## Ask Marketwise

The public helper uses a small, local naive Bayes topic classifier and authored
answers in lib/help.json. It does not generate quotes, recommend providers or
read the questionnaire. It can misunderstand ambiguous terms. Review new examples
with compliance before live use. Run node tests/ask.mjs against the test server.

Optional internal Cloudflare mode requires the authenticated Worker above and
NEXT_PUBLIC_WORKERS_AI=true at build time. Keep this off for GitHub Pages.
The browser submits a topic index only when asked. The Worker sends only the
corresponding written answer to Workers AI. Configure Access and rate limits,
verify model availability, costs and data processing terms, and check generated
explanations retain the original meaning before enabling for testers.

## Marketwise Compare release checks

The wordmark is Marketwise Compare. Both build:compare and build:pages target /marketwisecompare/. Never publish
the repository root or a subpath build to a root domain. Include .nojekyll.
Use npm run build:cloudflare for an internal root-domain test with Access and AI.
Run npm ci in backend first and use the pinned Wrangler there. Configure D1,
Access policies, request limits and the custom hostname before deploying.
Verify Access and AI in staging. The static release does not require either.

Run node tests/guide.mjs for guided owner/renter paths, shortfalls, claim costs
and a local calendar event. Like journey, topics and ask tests, set TEST_URL to
the served path including the trailing slash. The reminder contains no answers
and is imported manually by the visitor. Print uses the browser print dialogue.
Policy explanations use arithmetic on the current synthetic quotes.

Run node tests/panel.mjs with Node 24 for the separate server adapter prototype.
backend/panel.ts exercises fictional quote, decline, timeout, malformed offer and
outage handling. It is disconnected from the demo and has no live network endpoint.
Do not connect it directly to customer traffic. Partner-specific schema validation,
fee and instalment normalisation, permitted document hosts, consent and audit
records must follow an agreed integration contract. Never send only the best
response when a panel member times out. Display incomplete coverage explicitly.

## Markets and examples

The homepage and calculators default to UK. On GitHub Pages, Country.is receives
the visitor IP to suggest US or UK. Cloudflare uses same-origin /cdn-cgi/trace.
The browser keeps a manual country choice until local storage is cleared. The
questionnaire locks the market on entry. Old saves default to UK. Review the
third-party lookup and privacy disclosures before production.

Location accepts example locality names or UK postcode and US ZIP formats.
There is no address verification or location rating. Currency values are
independent fictional examples with the same numbers, without FX conversion
or state-specific coverage. Home has a questionnaire. Car, electricity,
broadband, TV and mobile plans use scenario calculators. UK reference guides
and draft legal material need separate US review. Run node tests/market.mjs
and node tests/topics.mjs against the static test server.

## UK household bills

The UK bill pages default to calculators. The US pages and Try example use synthetic scenarios.
Run node tests/bills.mjs against the static server. LIVE=1 also checks Octopus over HTTPS.

The 30 December 2026 snapshot in lib/octopus.json uses the public Octopus Energy products endpoint
for VAR-22-11-01 and OE-FIX-12M-26-12-16. Only GB single-register rates are supported.
Refresh fetches the current product list and two tariff details without user inputs, in memory only.
It retains the last dated data on failure. Recheck provider publication terms, rates, region mapping,
payment eligibility and exit fees before commercial launch. Plans in lib/bills.ts come from the
linked Ofcom social tariff page and Apple UK. These require manual price and date updates.
The calculator supports one price change over 12 months and no account or switching API.

The GB energy comparison opens with an illustrative London household. Its size presets use
2,500 kWh electricity and 9,500 kWh gas from Good Energy’s 18m Fix Jan27 tariff sheet as
a midpoint with illustrative ±40% scenarios. These are not occupancy statistics.
lib/good-energy.json contains electricity unit/day and gas unit/day charges in pence for
the 14 regions, effective 22 December 2026. Update manually from the linked supplier PDF.
Only the Octopus rows refresh. Annual costs exclude exit fees. Users can add one tariff.

### GB energy engine

`lib/bills.ts` converts regional supplier data and optional manual prices to the
`Tariff` model in `lib/energy.ts`. For each fuel, supply VAT-inclusive prices
in pence per kWh and pence per day followed by an optional exit fee in pence.
Unknown fees never count as zero. The engine treats omitted gas as electricity
only and zero gas usage as a connected gas supply with a standing charge.
It rounds a 365-day total to the nearest penny after combining fuels, then
orders by annual cost with tariff code breaking ties. There is no commission input.
Run `node tests/energy.mjs` with Node 24 and `node tests/bills.mjs` against the
built site. Future partner integrations should check address eligibility and
effective dates server-side before passing comparable flat-rate offers to the
engine. Keep API credentials on Cloudflare. No switching or address lookup is enabled.
