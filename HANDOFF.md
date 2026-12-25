# Handoff - Vue DataTable parity (React/Preact)

## Context
- Previous chat was messy; this chat continued from that point.
- Goal: make React and Preact DataTable components match Vue DataTable features in `template/views/`.
- Scope requested by user: focus on React/Preact datatable components first (do not search broadly).

## What was done in this chat

### 1) Added missing Vue DataTable features to React/Preact
Updated DataTable `index.tsx` for both frameworks to match Vue behavior/features:

- Added `loop?: Row[] | false` prop (Vue-compatible).
- Rows source now matches Vue logic:
  - `const rows: Row[] = loop ? loop : (data?.data ?? []);`
  - (Fixes TS error caused by `loop ?? data?.data ?? []` when `loop` can be `false`.)
- Kept/confirmed support for existing features:
  - `search`, `option`, `removable`, `countable`, `searchable`, `optionable`, `disabled`
  - `filters`, `fetcher`, `loading`, `skeletonRows`, `skeletonCols`, `emptyText`, `emptyColspan`
  - slots/props equivalents: `customhead`, `thead`, `tbody`/`renderRow`, `custombody`, `extra`, `extraTools`, `empty`
  - checkbox selection + bulk remove (`onRemove(ids)`)
  - fetcher mode (`gum.getWith`) and URL mode (`gum.get` with `skipFetch: true`)
  - pagination/footer visibility behavior

### 2) Switched debounce to lodash-es (Vue parity)
- Replaced manual `setTimeout` debounce with `lodash-es` `debounce` in React/Preact DataTable `index.tsx` (same as Vue).
- Removed `useRef` timer logic.

### 3) Fixed SelectOpption behavior to match Vue
- Changed size-change navigation from:
  - `navigate({ page: 1, size: val })`
  - to `navigate({ size: val })`
- This matches Vue `SelectOpption.vue` (no forced page reset).

### 4) Dependency updates (for lodash-es import/types)
Added to package.json files:
- `dependencies.lodash-es = ^4.18.1`
- `devDependencies.@types/lodash-es = ^4.17.12`

Files updated:
- `template/views/react/package.json`
- `template/views/preact/package.json`
- `packages/create-nexwire/frontends/react/package.json`

Note: `packages/create-nexwire/frontends/preact/package.json` was not found in that location during this edit.

### 5) Synced create-nexwire frontend templates
Copied updated datatable files from `template/views/*` to `packages/create-nexwire/frontends/*`:
- `datatable/index.tsx` (React/Preact)
- `datatable/SelectOpption.tsx` (React/Preact)

## Files changed (this chat)
- `template/views/react/src/components/datatable/index.tsx`
- `template/views/preact/src/components/datatable/index.tsx`
- `template/views/react/src/components/datatable/SelectOpption.tsx`
- `template/views/preact/src/components/datatable/SelectOpption.tsx`
- `template/views/react/package.json`
- `template/views/preact/package.json`
- `packages/create-nexwire/frontends/react/src/components/datatable/index.tsx`
- `packages/create-nexwire/frontends/preact/src/components/datatable/index.tsx`
- `packages/create-nexwire/frontends/react/src/components/datatable/SelectOpption.tsx`
- `packages/create-nexwire/frontends/preact/src/components/datatable/SelectOpption.tsx`
- `packages/create-nexwire/frontends/react/package.json`

## Known notes / remaining differences
- Vue `tbody` slot uses scoped slot shape `#tbody="{ td }"`.
  - React/Preact use `tbody={(row, index) => ...}` and also support `renderRow={(row, index) => ...}` (equivalent capability, different API shape).
- Vue component has scoped styles for `.border-custom` and `.no-shrink-table`.
  - React/Preact rely on global SCSS; no SCSS parity changes were made in this chat.
- After adding lodash-es to package.json, user may still need to install deps in the actual frontend project:
  - `npm install` (or `npm install lodash-es && npm install -D @types/lodash-es`)

## Quick verification status
- Confirmed `loop` nullish-coalescing TS issue fixed by using ternary (`loop ? loop : ...`) in template + create-nexwire React/Preact datatable index files.
- Confirmed React/Preact datatable index files now include `loop`, `tbody`/`renderRow`, debounce import, and Vue-like row selection/navigation structure.
