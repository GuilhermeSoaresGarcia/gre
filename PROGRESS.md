# Project Progress — Game Review Frontend (`gre`)

## Completed
- [x] Initialized GitHub repository (`gre`) and scaffolded Vite + React + TypeScript
- [x] Configured Pico CSS, CSS Modules, React Router, and Supabase client SDK
- [x] Created `AGENTS.md` and environment configs (`.env.development` & `.env.production`)

## Next Steps
- [ ] Create TypeScript DTO interfaces (`src/types/`) and typed API client (`src/api/`)
- [ ] Implement `AuthContext` (Supabase Auth login + local `dev-admin` quick login) and `ProtectedRoute`
- [ ] Build public reader pages (Home / Published Reviews feed, Review Detail page with Markdown + PlayEnvironment link, Game Detail page)
- [ ] Build Admin Dashboard (`/admin` — manage Reviews with Base64 image uploader, Games, Publishers, Genres, Platforms, and PlayEnvironments)
- [ ] Deploy to Vercel and add Vercel URL to `CORS_ALLOWED_ORIGINS` on Render
