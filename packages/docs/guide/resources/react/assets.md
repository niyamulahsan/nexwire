# Assets & Theme (React)

Assets live in `src/resources/src/assets/`.

## Typical structure

```text
assets/
├── scss/
│   └── custom.scss
├── css/
└── images/
```

## Styling

- Bootstrap 5 is imported in `main.tsx`.
- Project theme overrides live in `assets/scss/custom.scss`.
- Prefer Bootstrap utility classes and existing theme variables/classes before adding custom CSS.

## Icons / Images

- Bootstrap Icons are imported globally in the React view (`bootstrap-icons` CSS).
- Place app images under `assets/images/` and import them from components/pages when needed.