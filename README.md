# GENLOCK · Connected

Hosted build of GENLOCK that connects to the shared show database (Supabase project `hclwxbhpgdnqaheoeazj`).

- **Leads and operations** sign in individually from the GENLOCK pill (bottom of the screen) and see only the shows they're assigned to.
- **Crew** use the show-specific link a lead creates (`?r=<token>`): it shows the show name and a fault/shortage report form only. The link stops working when the lead turns it off or operations closes the show.
- Released plans are numbered revisions. Substitutions, patch and quantity changes need lead approval before they reach a release.
- RentalWorks confirmations, return exceptions and serial status come from the Airtable base `app5lGZUZI68lRSKB` through the `ops-confirm` function.

Served by GitHub Pages from `main` (root). No build step: `index.html`, `app.js` (GENLOCK) and `gl-connect.js` (shared-show layer).
The publishable Supabase key in `gl-connect.js` is meant to be public; access is enforced by row-level security.
