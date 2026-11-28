# CM SoE Govt UPG +2 HS Ramkanda – website

Website of CM School of Excellence, Ramkanda (Block Ramkanda, District Garhwa, Jharkhand), U-DISE 20010101101.

Built with React + TypeScript + Vite + Tailwind, deployed to GitHub Pages.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Where things live

| Path | What it is |
|------|------------|
| `src/data/schools.ts` | The school's details (`SCHOOL_LIST`) and optional extras (`EXTRAS`: established year, teachers, PIN code, map pin, photos, history, landmarks). |
| `src/data/common.ts` | Government links, schemes, admission guidelines, subjects. |
| `src/pages/` | The site's pages. Sections without real data show "Coming soon". |
| `src/pages/guideline/` | Pages the JEPC website guideline asks for (vision & mission, management committee, mandatory disclosure, houses, holidays, fees, infrastructure, achievements, alumni). They read their content from the school's `EXTRAS` entry. |
| `src/navigation.ts` | The menu, in the order of the JEPC guideline. |
| `public/images/` | Photos. |

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).
Without a custom domain the site is served at `https://<user>.github.io/<repo>/`.
Once `public/CNAME` holds the domain (`cmsoeramkanda.in`), the site is built for the domain root.

## Staff login

The Principal and the website in-charge teacher log in with "Staff login" (top bar) to add notices, results, downloads, photos and teachers, and to change school details (Staff panel → School details).

- Logins are checked by the `school-admin` Cloudflare Worker (folder `cmsoe-admin`). Its URL is the repo variable `VITE_ADMIN_URL`.
- Public changes are committed by the Worker to `public/content.json` and `public/content/files/`, which redeploys the site in about 2 minutes.
- Visitors' questions and scheme-alert sign-ups (with parents' phone numbers) stay private in the Worker's KV storage, never in this repo.
- Because the Worker commits here, run `git pull` before you change code locally.
