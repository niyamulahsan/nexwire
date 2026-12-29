# Entry Point

## `main.ts`

`src/resources/src/main.ts` bootstraps the Svelte UI:

```ts
import "@/plugins/axios";
import "bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./assets/scss/custom.scss";

import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
```

### Registration order

| Import / setup                      | Source            | Purpose                                                                    |
| ----------------------------------- | ----------------- | -------------------------------------------------------------------------- |
| `axios` plugin (side-effect import) | `@/plugins/axios` | Configures app `axios` defaults/401 interceptor; exports `{ axios, http }` |
| Bootstrap JS (side-effect import)   | `bootstrap`       | Bootstrap behavior (collapse, modal, dropdown, toast)                      |
| `mount(App, ...)`                   | `svelte`          | Mounts the Svelte app into `#app`                                          |

### CSS imports (in order)

1. `bootstrap/dist/css/bootstrap.min.css` — Bootstrap grid, utilities, components
2. `bootstrap-icons/font/bootstrap-icons.min.css` — Icon font
3. `@/assets/scss/custom.scss` — Project-specific overrides, theme variables

## `App.svelte`

The root component mounts the router:

```svelte
<script lang="ts">
import { Router } from "sv-router";
import "./router";
</script>

<Router />
```

## `index.html`

`src/resources/index.html` is the HTML shell:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="./src/assets/images/favicon/favicon.ico">
  </head>

  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```
