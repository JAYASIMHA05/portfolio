# Jayasimha Rao M — Portfolio

Minimal, single-page editorial portfolio built with semantic HTML, modern CSS, and vanilla JavaScript. Zero build step required and directly deployable to Vercel.

## Files

- `index.html` — Single-page structure (Hero, 2 Case Studies, Skills, About, Timeline, Contact) plus SEO and Open Graph meta tags
- `styles.css` — Dark-first design system with a light-mode toggle, restrained accent color, responsive layout, and reduced-motion support
- `script.js` — Theme persistence, accessible mobile drawer, active-section scroll spy, subtle fade-up reveal, copy-to-clipboard email, and form validation
- `og-image.svg` — Open Graph image placeholder (`1200x630`)

## Checklist Before Publishing

Search for `[` in `index.html` and replace every placeholder tag:

1. **Target role & profile links:** Confirm `[CONFIRM TARGET ROLE]`, `[ADD GITHUB]`, `[ADD LINKEDIN]`, and `[ADD RESUME PDF LINK]`.
2. **Case studies (2 max):** Replace project titles, refine problem/decisions copy, insert real metrics (`[ADD METRIC: ...]`), add live/GitHub URLs, and swap each `[ADD ARCHITECTURE DIAGRAM]` block with an exported SVG or PNG diagram.
3. **Education & timeline:** Fill in your college/university name, dates, CGPA, and internship/TA impact metrics.
4. **SEO & Open Graph:** Update `<link rel="canonical">` and `og:url` to your Vercel domain, and export `og-image.svg` to a `1200x630` PNG (`/og-image.png`) for widest social preview support.
5. **Contact form:** Point `#contact-form` to a form backend such as Formspree, Web3Forms, or a Vercel Serverless Function.

## Run Locally

Serve the folder with any static HTTP server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Deploy to Vercel

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

When prompted for framework preset or build command, choose **Other** (no build command; output directory `.`).

### Option B: Git Import

1. Push this directory to a GitHub repository.
2. Import the repository in the Vercel dashboard.
3. Keep **Framework Preset** set to **Other** and deploy.
