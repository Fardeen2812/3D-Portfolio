<h1 align="center">Fardeen Ali · DevOps & SRE Portfolio</h1>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Framer_Motion-11-0055FF?style=flat&logo=framer&logoColor=white" alt="Framer Motion">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite 5">
</p>

<p align="center"><b>Scroll-driven personal portfolio & résumé for Fardeen Ali — DevOps / SRE Engineer.</b></p>

---

## Quick Start

All front-end source code lives in [`web/`](web).

```bash
git clone https://github.com/Fardeen2812/3D-Portfolio.git
cd 3D-Portfolio/web
npm install
npm run dev        # dev server at http://localhost:5173
```

### Scripts

```bash
npm run build      # type-check + production bundle to dist/
npm run preview    # preview the production build
npm run typecheck  # TypeScript check (tsc -b)
npm run lint       # ESLint
```

**Requirements:** Node.js 20+. Pure front-end SPA — no backend, database, or API keys required.

## Structure

- **Hero / About**: `COPY` and scroll-parallax avatar background in [`web/src/App.tsx`](web/src/App.tsx)
- **Résumé Timeline**: Experience, education, certifications, and social links in [`web/src/ui/Resume.tsx`](web/src/ui/Resume.tsx)
- **Works Gallery**: Projects, Cloud & IaC, Observability & SRE, and Certifications in [`web/src/data/works.ts`](web/src/data/works.ts)
- **Styling**: Layout, typography, and responsive rules in [`web/src/styles.css`](web/src/styles.css)
