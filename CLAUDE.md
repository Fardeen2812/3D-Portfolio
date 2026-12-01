# CLAUDE.md

Architecture and conventions for **Fardeen Ali's Portfolio** (`Fardeen2812/3D-Portfolio`), built with **React + TypeScript + Framer Motion + Vite**.

## Repo Layout

- **[`web/`](web)** — Front-end SPA (`index.html`, `src/`, `public/`). All `npm` commands run inside `web/`.

## Commands

```bash
cd web
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # type-check + bundle to dist/
npm run preview    # preview the build output
npm run typecheck  # type-check only (tsc -b)
npm run lint       # ESLint
```

## Architecture

- **Pure front-end SPA**: `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Background**: Fixed scroll-parallax avatar (`public/images/avatar.jpg`) in `src/App.tsx` with edge-feathering in `src/styles.css`.
- **Scroll content**: `Hero` in `src/App.tsx` → `src/ui/Resume.tsx` (experience, education, certifications, social links) → `src/ui/Works.tsx` (horizontal gallery + detail modal).
- **Works data**: `src/data/works.ts` + `src/data/workDocs.ts` + optional `src/content/works/<slug>.md` + section covers in `public/works/covers/`.
