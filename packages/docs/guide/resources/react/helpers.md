# Helpers (React)

Helpers live in `src/resources/src/helpers/**`.

Use helpers for pure utilities (formatting, parsing, small reusable functions) that do not own app state.

Examples:
- date/number/string formatting helpers
- small mapping/normalization utilities

Keep API/stateful logic in stores or page-level hooks, not helpers.