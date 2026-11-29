# SHREYCRAFT — Demo Projects Portfolio

A responsive, animated portfolio landing page presenting four live website demos with separate admin-dashboard links.

## Included demos
- Maison Café — https://maisoncafe-five.vercel.app/ (`/admin`)
- BrightPath Academy — https://brigthpath-rca1.vercel.app/ (`/admin`)
- Atelier Nova — https://atelier-nova-rust.vercel.app/ (`/admin`)
- Northstar Supply — https://northstar-8sdk.vercel.app/ (`/admin`)

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment
```bash
npm run build
npm run preview
```

Deploy the project to Vercel by importing the repository. Framework preset: Vite. Build command: `npm run build`; output directory: `dist`.

## Customise
- Edit project titles, summaries, tags and URLs in `src/data.js`.
- Update email and social links in `src/App.jsx`.
- Change colors and layout in `src/styles.css`.

Note: Admin links point to each demo's `/admin` route. They are external demo destinations; this portfolio does not authenticate users or host those dashboards.
