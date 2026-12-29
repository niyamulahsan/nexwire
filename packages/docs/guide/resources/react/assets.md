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

## Theme System

The UI uses a custom SCSS theme with light/dark modes.

- Theme is applied via `data-bs-theme` on `<html>` (`light` / `dark`)
- Theme is managed by the `admin-ui` Zustand store (`initTheme()` / `toggleTheme()`)

### Customization

Edit `assets/scss/custom.scss` to override Bootstrap variables and add project-specific styles:

```scss
// Override Bootstrap primary color
$primary: #4f46e5;
```

## CSS variables

The theme exposes app/Bootstrap CSS variables used by components.

| Variable            | Purpose                         |
| ------------------- | ------------------------------- |
| `--app-bg`          | Page background                 |
| `--app-text`        | Default text color              |
| `--app-primary`     | Brand primary color             |
| `--app-backdrop`    | Overlay/dialog backdrop         |
| `--app-skeleton`    | Skeleton loader base color      |
| `--app-skeleton-hi` | Skeleton loader highlight color |

Both `--app-skeleton` and `--app-skeleton-hi` are used by the `DataTableSkeleton` loading state and adapt to light/dark mode.
