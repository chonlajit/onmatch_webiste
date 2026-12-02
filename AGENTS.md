# ONMATCH Workspace Rules

## 1. Desktop-First Layout Workflow
- When editing public website templates or layout CSS (`CorporateLandingPage.tsx`, `ProductTemplate.tsx`, `src/styles/components.css`, `src/styles/global.css`), modify **Desktop view only** first.
- Do **not** change Tablet or Mobile `@media` rules until the user explicitly confirms Desktop view is satisfactory and asks to adjust other devices.

## 2. Preserve Admin CMS & Live Preview
- Layout edits to public templates must **never** break Admin CMS modules (`/admin`, `/admin/products`, `/admin/landing`, `/admin/company`, `/admin/news`, `/admin/analytics`) or `LivePreviewFrame`.
- Preserve `previewMode` guards (no analytics events, no `window.scrollTo`, and no navigation side effects inside Live Preview).
- Keep existing component props and data models backward-compatible (any new prop must be optional).
- Scope public CSS under page/component classes (e.g. `.landing-*`, `.cm-*`) and never write broad global element selectors that bleed into `.admin-shell`.

## 3. CSS & Visual Style Guardrails
- Only use CSS custom properties that actually exist in `src/styles/tokens.css` (e.g. do not invent undefined `--space-*` variables); otherwise use explicit `px` values.
- Prefer flat, solid brand colors (`#20201e` Charcoal, `#ffca24` Brand Yellow) without gradients or decorative yellow outer borders unless explicitly requested.

## 4. Verification
- Run `npm run build` (`tsc && vite build`) after code or CSS changes to verify zero TypeScript and build errors.
