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
