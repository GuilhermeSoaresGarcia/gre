# Project Progress — Game Review Frontend (`gre`)

## Completed
- [x] Initialized GitHub repository (`gre`) and scaffolded Vite + React + TypeScript
- [x] Configured Pico CSS, CSS Modules, React Router, and Supabase client SDK
- [x] Created `AGENTS.md` and environment configs (`.env.development` & `.env.production`)
- [x] Implemented Subtle Retro Console Theme (`src/styles/theme.css` + Google Fonts in `index.html` + Pico CSS integration in `src/main.tsx`)
- [x] Implemented TypeScript DTO types (`src/types/api.ts`) matching all backend records
- [x] Implemented Typed API Client (`src/api/client.ts` & `src/api/endpoints.ts`) with Bearer auth support & JSON error parsing
- [x] Implemented Authentication Context (`src/api/supabase.ts`, `src/context/AuthContext.tsx`, and `src/components/ProtectedRoute.tsx`) supporting Supabase Auth and dev admin quick-login bypass
- [x] Implemented reusable Half-Star Rating Component (`src/components/StarRating.tsx` + `StarRating.module.css`) with read-only & interactive hover/click picker modes and monospace numeric readout (`4.5 / 5`)
- [x] Wired up React Router in `App.tsx` with persistent `Navbar`, `LoginPage`, and public reader pages (`HomePage`, `ReviewDetailPage`, `GamesCatalogPage`, `GameDetailPage`) using CSS Modules (`*.module.css`) and retro theme styling
- [x] Implemented User Registration, Canvas Avatar Resizer (`256x256` PNG/JPEG cropping), profile sync in `AuthContext`, and Role-Aware Dashboard (`Dashboard de {username}`) in Brazilian Portuguese (`pt-BR`) with Approvals Queue & Metadata Manager (Publishers, Genres, Platforms, PlayEnvironments).
- [x] Built Full CRUD for Games and Reviews in the Admin Dashboard (`/admin`) with paragraph normalization & rendering, markdown formatting toolbar, and image upload.
- [x] Implemented UX Improvements in Brazilian Portuguese (`pt-BR`):
  * Fixed italic Markdown rendering (`em`, `i`, and toolbar button wrapping selected text cleanly with `*texto*`).
  * Allowed saving partial drafts in `ReviewsManager.tsx` (conditional `required` attributes when published is unchecked and graceful fallback `"Sem jogo vinculado"`).
  * Implemented RAWG API auto-fill in `GamesManager.tsx` (`VITE_RAWG_API_KEY` search dropdown, cover thumbnail, release year, publisher, genres, platforms matching, and metadata creation hints).
- [x] Built reusable `<Pagination />` component in Brazilian Portuguese (`pt-BR`) and integrated client-side pagination across `HomePage` (9 reviews/page), `GamesCatalogPage` (12 games/page with filter resets), `GamesManager` (10 games/page with search title reset), and `ReviewsManager` (10 reviews/page).
- [x] Created public Reviewer Profile page (`ReviewerProfilePage.tsx` & `ReviewerProfilePage.module.css`) at route `/reviewers/:id` in Brazilian Portuguese (`pt-BR`) with top profile header card (circular avatar `72px x 72px`, author username, publication counter, and author bio), back link `"← Voltar para Análises"`, and author's published reviews grid with client-side pagination (`9` reviews/page) and clean empty state.
- [x] Made reviewer chips clickable across `HomePage.tsx`, `GameDetailPage.tsx`, and `ReviewDetailPage.tsx` pointing to `/reviewers/:id` (using `e.stopPropagation()` on review cards).
- [x] Added support for embedding YouTube videos inside Markdown reviews (`src/components/YouTubeEmbed.tsx` & `.module.css`), with custom link rendering in `ReactMarkdown` on `ReviewDetailPage` and `ReviewsManager`, and an editor toolbar button with Portuguese prompt/validation (`pt-BR`).
- [x] Updated `AdminDashboardPage`, `MetadataManager`, `GamesManager`, and `ReviewsManager` in Brazilian Portuguese (`pt-BR`) for updated `ADMIN` vs `REVIEWER` permissions:
  * Showed `Metadados` and `Jogos` tabs to approved `REVIEWER` users while keeping `Aprovações` strictly for `ADMIN`.
  * Restricted Edit and Delete actions on `MetadataManager` and `GamesManager` to `ADMIN` only, while allowing `REVIEWER` users to use the Create forms.
  * Configured clear Portuguese alerts (`window.alert(...)`) when metadata or game deletion fails due to foreign key constraints or backend error messages.
  * Added the `"Autor"` column to `ReviewsManager` table (`review.authorUsername || 'Equipe'`) and enabled Edit/Delete actions for `ADMIN` on all reviews and for `REVIEWER` on their own reviews.

- [x] Verified zero TypeScript or ESLint errors (`npm run lint` & `npm run build`).
- [x] Verified zero TypeScript or ESLint errors (`npm run lint` & `npm run build`).

- [x] Separated the main landing page (`/`) from the full paginated reviews archive (`/reviews`) in Brazilian Portuguese (`pt-BR`):
  * Created `LandingPage.tsx` & `LandingPage.module.css` with container width, dark editorial palette, welcome hero card (`ZERADOS & REVISADOS` badge, `h1` heading, 3-sentence editorial welcome paragraph, and action buttons `"Explorar Todas las Análises"` -> `/reviews` and `"Catálogo de Jogos"` -> `/games`), and Recent Reviews Section taking the 3 most recent published reviews with card grid and reviewer link.
  * Updated routing in `App.tsx` (`path="/"` -> `<LandingPage />`, `path="/reviews"` -> `<HomePage />`).
  * Updated `Navbar.tsx` so the brand links to `"/"`, `"Análises"` links to `"/reviews"`, and `"Jogos"` links to `"/games"`.
- [x] Updated `PROGRESS.md` with these changes.
- [x] Ran `npm run lint` and `npm run build` with zero TypeScript or ESLint errors.
## Next Steps
- [ ] Deploy to Vercel and add Vercel URL to `CORS_ALLOWED_ORIGINS` on Render




