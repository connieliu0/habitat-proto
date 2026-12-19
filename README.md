# Habitat prototype

Clickable admin dashboard scaffold. Mock data only; no backend or auth. Edits live in memory and reset on reload.

```sh
npm install
npm run dev
```

- `src/data/` mock data and types
- `src/lib/access.ts` connector status
- `src/store/` in-memory state shared across pages
- `src/components/` `AppLayout`, `StatCard`, `DataTable`, `PageHeader`, `ActionRow`; shadcn/ui in `ui/`
- `src/pages/` one file or folder per route
