# Cloudflare Worker Build Minutes Playbook (`IN-97816393`)

## Forensic Root Cause (2–29 Dec 2026: `9,926` billable mins / `$19.63` overage)
Live Cloudflare Workers Builds telemetry confirmed all KV and R2 charges were `$0.00`. The overage came strictly from two causes:

1. **Retired `viva-token-api` auto-deploy trigger (~44% of bill):** Ran **780 builds** (`498` fail, `251` success, `4,390.5` mins, avg `5.63m`) on every push to `main` with `path_includes: ["*"]` and `path_excludes: []`. *(Deleted on 30 Dec 2026 at 17:22 UTC alongside `chess-sync-api`'s 24-build / `142.8`-min trigger.)*
2. **`the-history-revision-hub` build frequency + 4-min git clone (~57% of bill):** Ran **843 builds** (`5,979.7` mins, avg `7.09m/build`, `0` preview/non-main builds). Each build spends **~4m 12s** cloning the `18.43 GiB` git pack, only ~45s in `npm ci` + `vite build`, and ~1m 08s in `wrangler deploy`. Its trigger still uses `path_includes: ["*"]`, so non-web commits (e.g. YouTube/KDP/generator scripts in `scripts/`, `data/`, `docs/`) still launch 7–9 minute builds.

---

## Dashboard Actions to Flip Today

### 1. Tighten Build Watch Paths on `the-history-revision-hub`
In **Cloudflare Dashboard → Workers & Pages → `the-history-revision-hub` → Settings → Builds & Deployments → Build watch paths**:
- Replace `Include paths: *` with this explicit web-only **Include paths** allowlist:
  - `src/*`
  - `index.html`
  - `style.css`
  - `vite.config.js`
  - `package.json`
  - `package-lock.json`
  - `database.json`
  - `public/*`
- Keep / expand **Exclude paths** so R2-offloaded and non-web files never trigger builds:
  - `public/audio/*`
  - `public/pdfs/*`
  - `public/video/*`
  - `public/database.json`
  - `public/sitemap.xml`
  - `scripts/*`
  - `data/*`
  - `docs/*`
  - `.agents/*`
  - `audits/*`
  - `exports/*`
  - `Exports/*`
  - `archive/*`
  - `temp_backups/*`
  - `.github/*`
  - `.husky/*`
  - `*.md`
  - `.gitignore`

### 2. Verify Preview Branch Auto-Builds Stay Disabled
- Confirm **Production branch** is `main` and **Non-production branch builds** remain **disabled** (currently `branch_includes: ["main"]` — `0` preview builds ran in December).

### 3. Add a Usage / Billing Alert Well Below 6,000 Minutes
In **Cloudflare Dashboard → Notifications → Add → Billing → Usage Based Billing**:
- Select **Workers Builds** (or Workers Paid build minutes) and set an email alert at **3,500 minutes** (or 60% of the 6,000-minute monthly allowance) so you get a warning weeks before any overage accrues.

### 4. Optional Zero-Minute Offload (GitHub Actions / Local Wrangler)
- If commit velocity stays high (>30 web pushes/day), pausing Cloudflare Git auto-builds and deploying via `.github/workflows/deploy-cloudflare-manual.yml` (with `fetch-depth: 1` shallow checkout + `PUPPETEER_SKIP_DOWNLOAD=true`) or local `npm run build && npx wrangler deploy` reduces **Cloudflare Worker Build Minutes to `0`/month** and drops deploy time from ~7m to ~1.5m.
