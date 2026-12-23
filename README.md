# Mohammed Abdul Hameed — Developer Portfolio

Personal developer portfolio built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, and a lazy-loaded **Three.js** optical prism hero scene. Designed around a dark obsidian *Quantum Photonics Lab* aesthetic.

## Features

- **Interactive 3D Hero Stage** — Lazy-loaded Three.js WebGL optical prism with software-WebGL detection, `RoomEnvironment` reflections, `webglcontextlost` fallback, `touch-pan-y` mobile scrolling, arrow-key rotation, `R` reset, and a `3D / CSS` renderer toggle.
- **Shareable Case Study Drawer** — Hash-based deep links (`#case=leafnote`, `#case=mind-hack`, etc.) with Copy Link support, dynamic 3- or 4-stage architecture flows, verified Technical Scope specs, and optional demo video/gallery slots.
- **Command Palette (`Ctrl+K` / `Cmd+K`)** — Keyboard-accessible quick jump across sections, case studies, motion presets, email copy, GitHub, LinkedIn, and résumé PDF.
- **Live Motion Templates** — Switch between compositor-only animation presets (`Optical Precision`, `Prism Glide`, `Aperture Snap`, `Still`) with OS `prefers-reduced-motion` safeguards and copyable CSS tokens.
- **Accessible & Production-Ready** — Reusable modal focus traps with scroll locking, WCAG AA contrast, compressed WebP plates with explicit dimensions, `404.html`, `robots.txt`, and Cloudflare Pages `_headers`.

## Editing Content

All profile details, projects, skills, certifications, education, and timeline items live in:

```text
src/data/projects.ts
```

Project artwork imports live in `src/data/media.ts`. Add verified `repoUrl`, `liveUrl`, `demoVideoUrl`, or `gallery` entries directly on any project item.

## Scripts

```bash
# Install dependencies (repo includes bun.lock; run npm install to generate package-lock.json if deploying with npm)
bun install

# Start dev server on port 3000
npm run dev

# Run pure-logic unit tests
npx tsx --test src/utils/*.test.ts

# Type-check and build for production
npm run lint
npm run build
```

## Static Deployment (Cloudflare Pages)

- **Build command:** `npm run build` (or `bun run build`)
- **Output directory:** `dist`
- **No runtime API keys required** for the static portfolio build (`.env.example` and `metadata.json` are AI Studio template files).
- **Pre-launch checklist:**
  - Replace the placeholder comment in `index.html` with your live absolute `<link rel="canonical">` URL and convert `og:image` / `twitter:image` to absolute URLs.
  - Before sharing widely, replace the linked résumé PDF with a redacted copy (without phone number, date of birth, or nationality) at `public/resume.pdf` and point `PROFILE.resumeUrl` to `'/resume.pdf'`.
  - Add `.aistudio/` to gitignore (already configured) before committing exported archives.
