# SedgeScope web

Website and field dashboard for SedgeScope, a graduation project at the Faculty of Computer Science, Nahda University in Beni Suef.

Live site, with sample data: https://mohammedaymanabdel3zez-ui.github.io/sedgescope-web/

## Run it

You need Node.js 22.12 or later.

```bash
npm install
npm run dev
```

The site opens at http://localhost:5173 and the dashboard at http://localhost:5173/dashboard, which opens the first field. It uses sample data until you copy `.env.example` to `.env.local` and set `VITE_API_URL`.

## Send a change

1. Create a branch: `git switch -c your-name/what-you-change`
2. Run `npm run check`
3. Push the branch and open a pull request. Mohamed Ayman reviews and merges it. A merge to `main` also updates the live site.

## Where things are

| Path | What it holds |
|---|---|
| `src/pages/home` | Website |
| `src/pages/dashboard` | Dashboard |
| `src/pages/dashboard/text.ts` | Every word on the dashboard, in English and Arabic |
| `src/api` | Data types, server calls, rules and sample data |
| `docs/API.md` | API proposal for the backend |
| `docs/STEPS.md` | What is done and what is next |
| `docs/design` | Design from Figma |
