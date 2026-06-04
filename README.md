# PPROM Birth Estimator

A web-based clinical calculator providing Kaplan–Meier conditional survival estimates for pregnancies complicated by **preterm prelabour rupture of membranes (PPROM)**.

Given the gestational age at membrane rupture and current gestation, the app estimates the probability of remaining pregnant to clinically significant target gestational ages.

## Important

This is a **research tool only**. Estimates are derived from retrospective audit data and are not validated for clinical decision-making. Individual patient outcomes depend on factors not captured in this model. Always discuss management with the treating clinical team.

&copy; 2026 Dr Scott Stansfield, Monash Health. All rights reserved.  
Contact [scott.stansfield@monashhealth.org](mailto:scott.stansfield@monashhealth.org) for permission to use or adapt this work.

## How deployment works

This repo contains the app source only. The underlying KM data is held in a private repository and injected at build time — it is never committed here.

## Tech stack

- [Vue 3](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) — offline support
