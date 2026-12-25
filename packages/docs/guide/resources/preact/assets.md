# Assets & Theme

Assets live in `src/resources/src/assets/`.

## Directory structure

```text
assets/
  css/
  scss/
    custom.scss
    _base.scss
    _layout.scss
    _theme.scss
    _print.scss
    _datatable.scss
    ...
  fonts/
    public-sans/
  images/
```

## Typography

The default UI font is **Public Sans**, self-hosted in `assets/fonts/public-sans/` and wired via SCSS/Bootstrap variables.

## Theme system

The Preact UI uses the same SCSS theme approach as Vue/React (Bootstrap theme variables + app variables).

- Light/dark theme is applied via Bootstrap theme attributes (`data-bs-theme="light" | "dark"`)
- Theme toggle is handled by the admin UI store/layout controls

## Print styles

Print rules are centralized in `assets/scss/_print.scss` and included by `custom.scss`.

- Print background is always forced to light (even in dark mode)
- Non-print layout chrome is hidden (sidebar/header/footer areas as configured)

## Useful CSS variables

| Variable | Purpose |
| --- | --- |
| `--app-bg` | Page background |
| `--app-text` | Default text color |
| `--app-primary` | Brand primary color |
| `--app-skeleton` | Skeleton loader base color |
| `--app-skeleton-hi` | Skeleton loader highlight color |

Both skeleton variables are used by DataTable skeleton loading and adapt to theme.

## Vue vs Preact

| Topic | Vue | Preact |
| --- | --- | --- |
| SCSS structure | `assets/scss/*` | Same |
| Theme mechanism | Bootstrap/data-theme + store toggle | Same |
| Print rules | `_print.scss` included by `custom.scss` | Same |
