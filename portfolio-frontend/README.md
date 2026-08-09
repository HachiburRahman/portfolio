# Portfolio — Frontend

Personal portfolio and hidden CMS for **Md. Hachibur Rahman**.

Next.js 14 (App Router) · TypeScript · Tailwind · Framer Motion

The API lives in [`../portfolio-backend`](../portfolio-backend). All content
comes from MongoDB Atlas through it — there is no local database, no seed file
read at runtime, and nothing stored in the browser.

---

## Running it

Start the backend first (see its README), then:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. `.env.local` needs `NEXT_PUBLIC_API_URL` pointing
at the API — every page reads its content from there, so with it unset the site
renders empty.

The admin dashboard lives at **`/hr-9f42-studio`**. Sign in with the account the
backend's `npm run seed` created (`ADMIN_EMAIL` / `ADMIN_PASSWORD` in its
`.env`). There is no sign-up route anywhere.

---

## Design direction

Dark only — deep navy, one cyan signal. Depth comes from three surface levels
(page → section band → card), a hairline top highlight on every panel, and soft
ambient glows behind sections. There is no light variant and no theme toggle:
the palette only reads correctly dark.

| Token          | Value       | Used for                    |
| -------------- | ----------- | --------------------------- |
| `background`   | `#05080f`   | The page                    |
| `elevated`     | `#080d18`   | Alternating section bands   |
| `surface`      | `#0f1629`   | Cards, chips, inputs        |
| `signal`       | `#22d3ee`   | The single accent           |
| `border`       | `white/6%`  | Every hairline              |

- **Type** — Montserrat throughout; JetBrains Mono for code and small labels
- **Radius** — `2xl` (16px) on cards, full pills on buttons and chips
- **Shadow** — `shadow-soft`: a deep drop plus a 1px inner highlight

Reusable pieces live in `app/globals.css` as component classes: `.surface`,
`.surface-hover`, `.heading-gradient`, `.eyebrow-badge`, `.chip`, `.chip-muted`,
`.glow`, `.prose-dark`.

---

## Structure

```
app/
  (public)/          home, about, projects, project detail, contact
  (admin)/           login + dashboard, under a non-obvious segment
components/
  sections/          hero, about, skills, projects, experience, contact
  shared/            navbar, footer, section headings, reveal, illustration
  admin/             dashboard shell, CRUD table/form scaffolding
  ui/                button, input, card, dialog, table…
lib/
  api.ts             the only place that knows the API URL
  auth.ts            session helpers (the JWT itself is an HTTP-only cookie)
  fallbacks.ts       what renders if the API is unreachable
  site.ts            identity, contact details, admin segment
```

### Data layer

`lib/api.ts` is the single boundary. Public pages call it from server
components with `next: { revalidate: 60 }`; the dashboard calls it from client
components with `credentials: 'include'` so the auth cookie travels.

Every public page wraps its reads in `safe()`, so one failing collection
degrades that section instead of 500-ing the page.

### The admin area

`lib/site.ts` → `ADMIN_SEGMENT` controls the URL. It appears in no navigation,
no sitemap, and is `Disallow`ed in robots.txt, and `middleware.ts` adds
`X-Robots-Tag: noindex` to everything under it.

That is obscurity, not security. The real gate is the API verifying the admin
JWT on every write.

---

## Content

Everything on the site is editable from the dashboard — projects, skills,
experience, education, certifications, social links, the about block, and the
CV link. Nothing is hard-coded except the identity constants in `lib/site.ts`.

Images and the CV are uploaded, not linked. Drag files onto the field — several
at once for a project — and the API stores them in MongoDB Atlas and serves them
from `/api/uploads/<id>`. Nothing lands on the server's disk, so uploads survive
a Render redeploy. A project with no image gets a typographic placeholder rather
than a grey box, and the first image is the card cover and the social preview.

Values are stored as the relative `/api/uploads/<id>`, so moving the backend is
an `NEXT_PUBLIC_API_URL` change rather than a database migration; `mediaUrl()` in
`lib/api.ts` prefixes the host at render time. Pasted external URLs still work,
but the host has to be added to `images.remotePatterns` in `next.config.mjs` or
`next/image` rejects it with a 400.

---

## Deploying

Vercel, with two environment variables:

```
NEXT_PUBLIC_API_URL=https://your-api.onrender.com
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Then set `CORS_ORIGIN` on the backend to that site URL, exactly, with no
trailing slash — the auth cookie will not travel otherwise.
