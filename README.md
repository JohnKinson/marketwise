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

The referenced original logo was unavailable. All artwork is provisional.
Keep any later original immutable and separate from exports. public/brand contains
the generated owl PNG, its optimised WebP, raster logos and wordmarks named by
intended background, 1200 × 630 social artwork, a separately drawn vector owl
favicon and PNG icons. Run `node tests/brand.mjs` with the static server running
to regenerate the browser-rendered logos, wordmarks and social image. Rebuild after.
Local DM Sans and Lora files come from Fontsource. app/style.css defines palette,
spacing, radius, elevation, type, focus, invalid and hover states. The Brand component
and catalogue data in app/page.tsx share these styles with app/Journey.tsx.

## Data boundaries

Only fictional scenarios are supported. The UI uses predefined options, no names,
free text, actual addresses, account system, tracking or answer storage. Refreshing
clears answers. The host may log requests. Legal text is draft. Support, sign-in,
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

Run `npm run build:pages` for the /marketwise project path. Publish only
the resulting out directory, including .nojekyll, at the root of gh-pages.
Select gh-pages and / (root) in Settings → Pages. The source stays on main.
This public demo asks crawlers to skip indexing. It has no access control.
Use TEST_URL to point the journey tests at a local Pages-style mount.
