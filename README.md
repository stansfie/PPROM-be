# PPROM Birth Estimator

A web-based clinical calculator providing Kaplan–Meier conditional survival estimates for pregnancies complicated by **preterm prelabour rupture of membranes (PPROM)**.

Given the gestational age at membrane rupture and current gestation, the app estimates the probability of remaining pregnant to clinically significant target gestational ages.

## Important

This is a **research tool only**. Estimates are derived from retrospective audit data and are not validated for clinical decision-making. Individual patient outcomes depend on factors not captured in this model. Always discuss management with the treating clinical team.

&copy; 2026 Dr Scott Stansfield, Monash Health. All rights reserved.  
Contact [scott.stansfield@monashhealth.org](mailto:scott.stansfield@monashhealth.org) for permission to use or adapt this work.

## Repository structure

```
PPROM-be/
├── src/
│   ├── App.vue                  ← root component (demo banner, footer, layout)
│   ├── components/
│   │   ├── CalculatorForm.vue   ← GA inputs
│   │   ├── OutcomeGauges.vue    ← milestone probability display
│   │   ├── ResultsTable.vue     ← full probability table
│   │   ├── SurvivalChart.vue    ← KM curve chart
│   │   └── FeedbackDrawer.vue   ← support/feedback panel
│   └── composables/
│       └── useKMData.js         ← KM data access (data injected at build time)
├── public/
│   └── robots.txt
├── .github/workflows/
│   ├── pages-deploy.yml         ← disabled; builds run from private PPROM_audit repo
│   └── pages-teardown.yml       ← removes gh-pages branch to take site offline
├── LICENSE
└── vite.config.js
```

## How deployment works

This repo contains the app source only. The underlying KM data is held in a private repository and injected at build time — it is never committed here.

Deployment to GitHub Pages is triggered manually from the **private `PPROM_audit` repository** via GitHub Actions. The workflow:
1. Checks out both repos
2. Injects the data into `src/data/` (build-time only, never committed)
3. Builds the app with Vite
4. Pushes the compiled `dist/` to the `gh-pages` branch of this repo

To take the site offline, run the **Take Down GitHub Pages** workflow from `PPROM_audit`.

## Tech stack

- [Vue 3](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) — offline support
