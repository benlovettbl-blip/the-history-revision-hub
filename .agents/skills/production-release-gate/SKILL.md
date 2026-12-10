---
name: Production Release Gate
description: Pre-deployment security, bundle weight, static asset hygiene, provenance register, and classroom-freeze checklist before pushing to production (Cloudflare Pages / origin main).
---

# Production Release & Deployment Hygiene Gate

## Trigger
Activate this skill before executing production deployments, large multi-unit merges, static asset cleanups, Vite/Service Worker modifications, adding any user inputs/third-party embeds/APIs, or re-enabling commercial `/schools/` licensing.

---

## 1. Security, Secrets & GDPR Gate (P0)
1. **Zero Plaintext Passkeys, Forged Digest Tokens, or Desktop Pupil Exposure:**
   - Verify `0` plaintext passkeys exist across `src/`, `functions/`, `public/`, or HTML attributes (`placeholder`, `title`).
   - Never gate destructive cloud/moderation controls (Rankings Reset, Delete, Unlock PIN, School Config, Chess Club Reset) on screen width or `body.staff-mode-active`. Require `hasVerifiedStaffSession()` (`sessionStorage` tab-only session verified against `/api/chess_sync?action=verify_staff_passkey`).
   - Server APIs (`functions/api/chess_sync.js`, `functions/api/school_config.js`) MUST reject pre-computed `digest:` bearer headers and always hash the secret passkey server-side over HTTPS.
   - Run `npm run audit:security` (`node scripts/audit_staff_security_gate.mjs && node scripts/test_school_config_api.mjs`) before every push.
2. **Strict Institutional Neutrality (`0` Leaks):**
   - Run `node scripts/verify_sanitization.cjs` and confirm `0` prohibited school or personal identifiers across the repository.
3. **UK GDPR, PECR & Zero-Ping Privacy Gate (`npm run audit:privacy`):**
   - Never persist pupil surnames, real names, emails, or identifiable cohort records in Cloudflare KV, `localStorage`, or static JSON files.
   - Zero external Google Fonts (`fonts.googleapis.com`/`fonts.gstatic.com`), zero YouTube thumbnail pings (`img.youtube.com` — use local posters + click-to-load `youtube-nocookie.com`), and zero third-party ad/analytics scripts.
   - Keep `/privacy`, `/terms`, and `/copyright` live and linked in the global footer (`index.html`), keep `/privacy` accurate on PECR Regulation 6 (`localStorage`), Art. 21(4) Right to Object, and Art. 13(1)(f) Cloudflare DPA safeguards, and keep public Rankings write endpoints returning `403` on the default portal.
   - **Proactive Warning Rule:** Whenever the user proposes ANY new form/input, server-side student feature, third-party embed/API, or classroom prize on the public site, proactively warn them of UK GDPR / PECR / ICO Children's Code impacts *before* coding.
4. **Commercial Launch Checklist (Mandatory Before Re-Enabling `/schools/` Pricing or Taking Payments):**
   - **Legal Entity & Footer Identity:** Register a Ltd company (or Sole Trader with a virtual business correspondence address — never a home address) and display the legal name, company number, and registered office in the footer, `/privacy` (as legal Data Controller), and `/terms`.
   - **ICO Data Protection Fee:** Check/register with the ICO (~£52/yr tier 1) before collecting B2B teacher/school billing emails and invoices.
   - **B2B Terms of Sale & Licensing:** Add clear annual licence scope, school Purchase Order invoicing, renewal, and refund clauses to `/terms` before enabling Stripe or PO checkouts.
   - **1-Page School DPO Pack:** Publish a concise printable *Privacy & Safeguarding Summary* PDF for MAT DPOs (highlighting zero student accounts for core study, self-hosted assets, and KS2 safeguarding).
   - **Post-Deploy Live Check:** After pushing to `origin main`, wait ~6 minutes for Cloudflare Pages to finish deploying, then verify live URLs directly in incognito (including HTTP status codes & raw HTML).

---

## 2. Bundle Weight, Service Worker & Edge Caching Gate (P0/P1)
1. **Service Worker Install Budget (`public/sw.js`):**
   - `CORE_ASSETS` precached on SW `install` MUST remain lightweight (`< 5 MB` total). Never precache monolithic `/database.json` (`26+ MB`) on install; cache unit JSONs dynamically on-demand.
2. **Vite Chunk Splitting (`vite.config.js`):**
   - Run `npm run build` and inspect `dist/assets/*.js`. Heavy feature zones (Blurt Past Papers, Mock Exam Bank, Chess Hub, Masterpiece Studio) should lazy-load on route activation rather than bloating the initial entry chunk.
3. **Static Directory Hygiene (`public/`):**
   - Keep dev mockups, screenshot comparison dumps, and multi-megabyte uncompressed duplicate plates (`> 5 MB`) out of `public/`.
   - Run `node scripts/verify_images.cjs` and `node scripts/verify_asset_paths.cjs` to guarantee zero 403 HTML-masquerading `.jpg` files and zero broken paths.
4. **Master Provenance & Copyright Register:**
   - Every visual source added or changed must be registered in `scripts/master_rights_database.json` and recompiled via `node scripts/generate_rights_register_pdf.cjs`.

---

## 3. Classroom Reprographics "Zero Disruption" Freeze Check
Before overwriting any `pupil_workbook.html` or `public/pdfs/*.pdf` on `main`:
1. Check `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md` and `VACATION_REPRINT_SPECIFICATION.md` to ensure you are not breaking page/question numbers for booklets physically printed and on pupils' desks mid-term.
2. Verify all PDF link resolvers in `src/workbooks_zone.js`, `src/engine/modals.js`, and `src/verified_pdf_manifest.js` resolve cleanly (`npm run audit:links`).

---

## 4. Turnkey Pre-Push Verification Sequence
```bash
npm run sync:pdfs:r2
npm run audit:security
npm run audit:privacy
node scripts/verify_sanitization.cjs
node scripts/verify_images.cjs
npm run audit:stages
npm run audit:links
npm run build
npm run audit:seo
```

