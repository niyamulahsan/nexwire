# Entry Point

## `main.tsx`

`src/resources/src/main.tsx` bootstraps the Solid UI:

```tsx
import "@/plugins/axios";
import "bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./assets/scss/custom.scss";

import { render } from "@solidjs/web";
import App from "./App";

render(() => <App />, document.getElementById("app")!);
```

### Registration order

| Import / setup                      | Source            | Purpose                                                                    |
| ----------------------------------- | ----------------- | -------------------------------------------------------------------------- |
| `axios` plugin (side-effect import) | `@/plugins/axios` | Configures app `axios` defaults/401 interceptor; exports `{ axios, http }` |
| Bootstrap JS (side-effect import)   | `bootstrap`       | Bootstrap behavior (collapse, modal, dropdown, toast)                      |
| `render(() => <App />, ...)`        | `@solidjs/web`    | Mounts the Solid app into `#app`                                           |

### CSS imports (in order)

1. `bootstrap/dist/css/bootstrap.min.css` — Bootstrap grid, utilities, components
2. `bootstrap-icons/font/bootstrap-icons.min.css` — Icon font
3. `@/assets/scss/custom.scss` — Project-specific overrides, theme variables

## `App.tsx`

The root component mounts the router:

```tsx
import { AppRouter } from "./router";

export default function App() {
  return <AppRouter />;
}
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
    <div id="modal-show"></div>
    <div id="toast-show"></div>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

The `#modal-show` and `#toast-show` elements are portal targets used by the `Modal` and `Toast` components.
