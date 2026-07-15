# JobFlow — Job Application Tracker

A frontend-only job search workspace built with React, TypeScript, Vite, Tailwind CSS, Zustand, Dexie/IndexedDB, React Hook Form, Zod, Recharts and dnd-kit.

## Run locally

```bash
npm install
npm run dev
```

## Production checks

```bash
npm run lint
npm run build
```

All domain data is stored in IndexedDB in the user's browser. Theme preference is stored in localStorage. No backend or authentication is required.

Use **Settings → Load demo data** to populate the dashboard, pipeline, interviews and tasks.
