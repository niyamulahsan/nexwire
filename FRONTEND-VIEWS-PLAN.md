# Frontend Views Plan (Nexwire)

## Goal
Allow developers to choose a frontend framework during project creation, while keeping Nexwire engine templates stable.

Target CLI flow:

1. `npm create nexwire@latest myapp`
2. Choose backend engine:
   - Express
   - Hono
   - Fastify
3. Choose frontend:
   - Vue (default/base)
   - React
   - Preact
   - Svelte
   - Solid
   - Qwik

## Current State
- Engine templates live in `template/express`, `template/hono`, `template/fastify`.
- Each engine currently ships a Vue-based UI in `src/resources/`.
- `template/views/vue` contains the Vue base (copied from `F:\framework\vuets`) as a standalone runnable/test view. `template/views/react` exists as placeholder.
- Workflow: develop/test view in `template/views/<frontend>` first, then sync into engine `src/resources/` as default/base when stable.

## Agreed Direction (Discussion)
- **Vue is the default/base frontend** bundled in engine templates (`src/resources/`).
- Frontend bases are developed/tested inside `template/views/<frontend>/` (standalone Vite app) first, then synced into engine `src/resources/` when stable.
- On scaffold, if user selects Vue: keep the engine template default resources (no replacement needed).
- If user selects another frontend: scaffolder copies the selected frontend from `template/views/<frontend>/` and replaces the engine `src/resources/` content, then applies required package/config changes.
- This is possible if we keep the replacement boundary clear and avoid duplicating whole engine templates per frontend.

## Proposed Structure
```text
template/
  express/
  hono/
  fastify/
  views/
    vue/
    react/
    preact/
    svelte/
    solid/
    qwik/
```

Each `template/views/<frontend>/` should contain frontend-specific payload:

```text
<frontend>/
  resources/                # copied into engine src/resources/
    index.html
    vite.config.ts
    tsconfig.json
    src/...
  package.frontend.json     # (recommended) frontend-only deps/scripts manifest
```

Notes:
- `resources/` is the UI payload that maps directly to engine `src/resources/`.
- A frontend manifest is preferred over a full engine `package.json` copy.

## Package.json Strategy (Important)
Do **not** blindly replace the engine root `package.json` (it contains backend/engine scripts and deps).

Recommended:
- Keep engine root `package.json` as base.
- Maintain a small frontend manifest per view (e.g. `package.frontend.json`) with:
  - `dependencies` to add/override
  - `devDependencies` to add/override
  - `scripts` to add/override (e.g. `build:ui`, `typecheck:ui`)
  - optional `removeDependencies` / `removeDevDependencies` / `removeScripts` lists
- Scaffolder merges manifest into the selected engine `package.json` after copying resources.

This avoids maintaining 3 engines x N frontends full package.json files.

## Scaffolder Behavior (Planned)
1. User selects engine.
2. User selects frontend.
3. Copy selected engine template to destination.
4. If frontend != `vue`:
   - remove existing `src/resources/` contents
   - copy `template/views/<frontend>/resources/` to `src/resources/`
   - merge `template/views/<frontend>/package.frontend.json` into root `package.json`
5. Continue normal scaffold steps (env copy, install, etc.).

## `views/vue` (Working Base)
`template/views/vue` is the standalone Vue base (source was `F:\framework\vuets`).

Use it to develop/test the Vue UI, then sync stable result into engine `src/resources/` (default/base).

To test against a Nexwire engine:
1. In engine `.env` set `UI=false` (disable engine-built UI) and start engine backend.
2. In `template/views/vue` set `.env` `APP_URL=http://localhost:3000` (or engine URL), `SOCKET=false/true` as needed.
3. Run `npm install` / `vp install` and `npm run dev` (or `vp dev`) in `template/views/vue`.

When syncing into engine `src/resources/` (or into a view payload), copy:
- `src/`
- `index.html`
- `tsconfig.json`
- `vite.config.ts`

Do NOT copy as engine resources:
- `package.json` (merge into manifest/root strategy instead)
- `package-lock.json`, `node_modules/`
- `.vscode/`, `README.md`, `.env`

## Vite/Config Notes
- Vite config must stay compatible with Nexwire resources location (`src/resources/vite.config.ts`, build out to `../../public`).
- Keep shared behavior across frontends:
  - load env from project root
  - proxy `/api`, `/health`, `/storage` (+ `/socket.io` when enabled)
  - `@` alias to `src`
  - framework-specific plugin only (Vue/React/Svelte/etc.)
- UI typecheck/build scripts differ by frontend (e.g. `vue-tsc`, `tsc`, `svelte-check`).

## Constraints
- Follow Nexwire rule: changes that affect templates/scaffolder must stay in sync across engines where applicable.
- Keep engine-specific differences only where required.
- Prefer one shared scaffolder logic + per-frontend manifests over duplicated template copies.

## Open Items
- Finalize manifest format (`package.frontend.json`) and merge rules.
- Decide whether `views/vue` is a full reference copy or only used when replacing non-defaults.
- Confirm how app-name/title replacement is handled for frontend templates.
- Add React/Preact/Svelte/Solid/Qwik base views (after Vue base is stable).
- Implement scaffolder prompt + merge logic in `packages/create-nexwire`.
