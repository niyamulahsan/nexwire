# Resources (Svelte UI)

The Svelte UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue (API, auth, storage, WebSocket/pulse).

It uses **Svelte 5 + Vite + sv-router + Svelte runes/stores + Bootstrap 5**.

::: tip Svelte frontend
Svelte is a supported alternative frontend in Nexwire (Vue remains the default template). It follows the same backend contract and the same UI component/plugin patterns where applicable.
:::

## Project structure

```text
src/resources/
├── index.html              # HTML shell
├── vite.config.ts          # Vite dev server & build config
├── svelte.config.js        # Svelte compiler config
├── src/
│   ├── main.ts             # App entry — mounts Svelte app
│   ├── App.svelte          # Root component (<Router />)
│   ├── plugins/            # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
│   ├── router/             # sv-router configuration & guards
│   ├── stores/             # `.svelte.ts` rune-based stores (auth, admin-ui)
│   ├── layouts/            # Page layouts (dashboard, auth)
│   ├── pages/              # Route-level page components
│   ├── components/         # Reusable UI components
│   ├── helpers/            # Utility functions (assets, nformatter, utils)
│   └── assets/             # SCSS theme, CSS, images
```

## Quick reference

| Page                                               | What it covers                                          |
| -------------------------------------------------- | ------------------------------------------------------- |
| [Entry Point](/guide/resources/svelte/entry-point) | `main.ts`, `App.svelte`, bootstrap order                |
| [Vite Config](/guide/resources/svelte/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/svelte/router)           | `sv-router` setup, guards, route progress               |
| [Pages](/guide/resources/svelte/pages)             | Page patterns, auth/dashboard examples                  |
| [Layouts](/guide/resources/svelte/layouts)         | Dashboard layout and auth layout                        |
| [Plugins](/guide/resources/svelte/gum)             | Gum, Pulse, Dialog, Axios (Svelte usage)                |
| [Stores](/guide/resources/svelte/stores)           | Rune-based stores (auth, admin-ui)                      |
| [Composables](/guide/resources/svelte/composables) | Hook/helpers notes                                      |
| [Components](/guide/resources/svelte/components)   | Reusable UI components and props                        |
| [Helpers](/guide/resources/svelte/helpers)         | Asset URLs and utility helpers                          |
