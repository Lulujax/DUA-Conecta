# AGENTS.md

Spanish-language app (DUA-Conecta, printable classroom activities editor). Two independent packages, **not** a workspaces monorepo — install separately.

## Layout
- `client/` — SvelteKit 2 + Svelte 5 (runes), own DOM/SVG editor (no canvas library, no fabric).
- `server/` — Express 5 + postgres.js + JWT + nodemailer, run with Bun.
- `specs/` — one folder per feature (`spec.md`, `tareas.md`, sometimes `plan.md`). Read the spec before touching a feature; change the spec first, then the code. `specs/README.md` has the order.
- Root `package.json` only pins `html2canvas`/`jspdf` (duplicated in `client/`); ignore it.

## Commands (Bun)
- Server: from `server/`, `bun run index.ts`. **Never from the repo root**: Bun loads `.env` from the cwd. Port 3000 unless `PORT` is set. `--watch` crashes with Bun 1.2.19.
- Client: `cd client && bun run dev` → http://localhost:5173
- Tests: `cd server && bun test && bun run check`; `cd client && bun run test && bun run check` (keep svelte-check at 0 errors and 0 warnings).
- Seed: `cd server && bun run seed.ts`. Upserts the templates in `server/datos/plantillas.ts` and `server/datos/plantillas-nee.ts` **by name** and never deletes others.

## Vocabulary
- "Actividad" = a sheet the teacher makes. "Plantilla" = the model it starts from. "Ficha" is only the token-economy reward ("¡Gana tu ficha aquí!").
- "Nombre: ______" on sheets stays empty: the child writes it.

## Backend
- `index.ts` → `src/app.ts` (`crearApp`) + `src/contenedor.ts` (wires dependencies). Each module in `src/modules/{cuentas,actividades,plantillas,favoritas,compartidas,pictogramas,imagenes,proyectos}` splits into `rutas` / `servicio` / `repositorio`; tests use the in-memory repositories in `tests/ayudantes.ts`, no database needed.
- **Security:** boot fails if `JWT_SECRET` is missing, <20 chars or the old fallback. Rate limits stay on every route, stricter on auth. Login returns one generic error. `server/.env.example` only has placeholders.
- Schema is created at boot by `asegurarEsquema` (`src/db/esquema.ts`); no migration tool.
- `GET /templates` is paged: `pagina`, `limite` (default 24, max 60), `busqueda`, `categoria`; returns the total and **no** `base_elements`. `GET /templates/:id` returns the sheet content. The catalogue is meant to reach thousands.
- Pictograms: `GET /api/pictogramas` searches ARASAAC (CC BY-NC-SA, **non-commercial only**: ask ARASAAC or replace them before adding ads). Any sheet with a `pictogram` element must show the credit (`CreditoHoja.svelte`), also in the PDF; keep y >= 962 free in templates. Check every pictogram id by eye before using it in a template.
- Sharing: the link code is returned once and only its hash is stored. Shared pages are read-only; others always work on their own copy.
- Saving without `preview_img` keeps the previous miniature (autosave relies on it).
- Image search tries Pixabay and falls back to Pexels. `GET /api/image-proxy` only serves those hosts (SSRF guard) and must keep the app's normal CORS headers: a `*` origin breaks the PDF because the request carries credentials.
- Logger: `src/shared/registro.ts` (`debug/info/warn/error`). Never log emails, names, tokens or bodies.

## Client
- Env: set `VITE_API_URL` and `PUBLIC_API_URL` to the same value (`client/.env.example`). The build fails without `PUBLIC_API_URL`.
- `$lib/api` attaches the stored JWT and returns `{ error, status }` instead of throwing. Only a 401 from the server closes the session.
- Colours live in `src/lib/estilos/variables.css` (light and dark). **The palette is the original one and must not be changed.** The sheet is always white.
- Editor:
  - State: `lib/editor/editor.store.svelte.ts`. Selected tool: `herramienta.svelte.ts`. Zoom: `vista.svelte.ts`.
  - Pure functions with tests: `historial`, `seleccion`, `grupos`, `geometria`, `guias`, `alineacion`, `capas`, `trazos`, `bloques`, `normalizar`, `atajos`, `zoom`.
  - Elements: `{ id, type: 'text'|'image'|'shape'|'drawing', x, y, width, height, z, ... }` in JSONB on a 700×990 sheet. Drawings keep `points` as proportions (0..1) of their box. `locked` blocks changes; `group` ties elements together.
  - `CapaInteraccion.svelte` (drawing, guides, selection box) sits **outside** the captured sheet so it never reaches the PDF.
  - Everything loaded goes through `normalizarElementos`; add new fields there or they are dropped.
- Autosave: `guardadoAutomatico.ts` (4 s after the last change). Unsaved or offline work goes to a local draft (`borrador.ts`), erased on save and on logout.
- `/editor/blanco` opens an empty sheet; it is stored with no template.
- New templates need Luis's approval first (spec 023) and a 520×736 `.webp` in `client/static/miniaturas`; new categories go in `lib/plantillas/catalogo.ts`.
- Uploaded images are resized to 1600px and stored as `data:` URLs in the element.
- PDF (`pdfService.ts` + `capturaHoja.ts`): external images are fetched through the proxy before the capture and restored after; output is Letter, compressed.
- XSS: never inject `element.content` without `sanitizeRichText`, nor SVG colours without `safeColor`.
- Client logger: `lib/editor/registro.ts` (`info`, `aviso`, `error`).

## Deploy (currently offline, runs locally)
- Backend → Render. `server/Dockerfile` (imagen `oven/bun:1`, `CMD bun run index.ts`) + `server/render.yaml` (Blueprint: web service docker, rootDir `server`, health `/health`, env group `dua-conecta-api-env` con todo `sync: false`). El server exige `DATABASE_URL` y `JWT_SECRET`; si `NODE_ENV=production` y `FRONTEND_URL` es localhost, imprime una advertencia. Tras el primer deploy, sembrar plantillas en la DB de producción desde la pestaña Shell de Render: `bun run seed.ts`.
- Frontend → Vercel. `client/vercel.json` (framework sveltekit, build/install con npm; los scripts de `package.json` son npm-compatibles, sin `bun run`). `@sveltejs/adapter-auto` detecta `VERCEL` e instala `adapter-vercel@5` automáticamente en el build. Variables obligatorias en Vercel: `VITE_API_URL` y `PUBLIC_API_URL` (misma URL del backend).
- CORS: dinámico con `ALLOWED_ORIGINS` (lista separada por comas; opcional) y regex para previews de Vercel (`*.dua-conecta.vercel.app`). `FRONTEND_URL` en Render debe ser la URL de Vercel (también se usa en el enlace de "recuperar contraseña").
- Secrets de producción pendientes de rotar (estuvieron en git history): contraseña de aplicación Gmail del SMTP, `PIXABAY_API_KEY`, `PEXELS_API_KEY`, `DATABASE_URL` de Supabase. Los `.env` reales nunca se commitearon (`.gitignore`), y `server/.env.example` ya solo tiene placeholders.

## Conventions
- UI copy, server messages, identifiers in new code and commit messages are in Spanish.
- No comments in new code.