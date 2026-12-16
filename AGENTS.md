# Project Rules & Architecture: Game Review Frontend (`gre`)

## Tech Stack
- **Framework:** React 19 + TypeScript + Vite.
- **Routing:** `react-router-dom` (v7+).
- **Authentication:** `@supabase/supabase-js` (Supabase Auth). Sends `Authorization: Bearer <access_token>` to the Spring Boot backend for admin routes.
- **Styling:** Strictly **CSS Modules (`*.module.css`)** + **Pico CSS (`@picocss/pico`)** for clean semantic HTML defaults with a **compact, eye-friendly Dark Minimalist theme** (soft matte dark surfaces `#0f1115` base, `#161920` surface, `#1e222b` elevated; primary text `#e4e4e7`, muted text `#9ca3af`; calm slate-blue accent `#60a5fa`, warm gold score stars `#eab308`; hairline borders `#262a35`, flat cards with zero drop-shadows). **Never use Tailwind CSS.**
- **Content Rendering:** `react-markdown` for rendering review body content, plus `lucide-react` for icons.

## Backend API Contract (`grb`)
- **Base URL:** `import.meta.env.VITE_API_BASE_URL` (`http://localhost:8080/api` in dev, `https://onrender.com` in prod).
- **Public Endpoints:**
  - `GET /reviews`, `GET /reviews/{id}`, `GET /reviews/game/{gameId}`
  - `GET /games`, `GET /games/{id}`, `GET /games/slug/{slug}`
  - `GET /publishers`, `GET /genres`, `GET /platforms`, `GET /play-environments` (all support `/{id}` and `/slug/{slug}`)
  - `GET /images/{id}` (returns raw image binary; render via `<img src={`${API_BASE_URL}/images/${id}`} />`)
- **Admin Endpoints (Require `Authorization: Bearer <JWT>`):**
  - `GET /reviews/admin/all` (includes unpublished drafts)
  - `POST`, `PUT /{id}`, `DELETE /{id}` on `/reviews`, `/games`, `/publishers`, `/genres`, `/platforms`, `/play-environments`
  - `POST /images` (JSON `{ fileName, contentType, base64Data }`), `DELETE /images/{id}`

## Code Conventions
- Folder structure inside `src/`:
  - `api/` (typed `fetch` client wrapper + endpoint modules)
  - `types/` (TypeScript interfaces matching backend DTO records)
  - `context/` (`AuthContext` managing Supabase session & dev token fallback)
  - `components/` (reusable UI components with co-located `.module.css`)
  - `pages/` (public pages + protected `/admin/*` pages)
- Strict TypeScript: define explicit interfaces for all API requests and responses; avoid `any`.
- Keep components focused and modular; place component styles in `ComponentName.module.css`.

## Language & Localization
- **Codebase:** Strictly English for all variables, TypeScript interfaces, component names, CSS classes, and code comments.
- **User-Facing UI Copy:** Strictly **Brazilian Portuguese (`pt-BR`)** for all labels, headings, buttons, placeholders, empty/loading states, error messages, and date formatting (`pt-BR`). Keep universally adopted tech terms in English where natural (`Login`, `Logout`, `Admin`, `Slug`, `Markdown`).
