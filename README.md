# Portfolio

Personal portfolio for **Md. Hachibur Rahman** — a Next.js site and a hidden
CMS, backed by an Express API and MongoDB Atlas.

```
portfolio-backend/    Express + Mongoose API — the only thing that talks to Atlas
portfolio-frontend/   Next.js 14 site + admin dashboard
```

No Docker, no local database, and nothing stored in the browser. Every piece of
content lives in Atlas and is edited from the dashboard.

---

## First run

**1. Get a MongoDB Atlas URI**

Create a free M0 cluster at <https://cloud.mongodb.com>, add a database user,
allow your IP under *Network Access*, then copy the connection string from
*Connect → Drivers* and put the database name before the `?`:

```
mongodb+srv://user:pass@cluster0.abcde.mongodb.net/portfolio?retryWrites=true&w=majority
```

**2. Backend**

```bash
cd portfolio-backend
npm install
cp .env.example .env
```

Fill in `MONGODB_URI`, a long random `JWT_SECRET`, and the `ADMIN_*` values —
those become your dashboard login. Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then seed and start it:

```bash
npm run seed
npm run dev
```

**3. Frontend**, in a second terminal:

```bash
cd portfolio-frontend
npm install
cp .env.example .env.local
npm run dev
```

The site is at <http://localhost:3000>, the dashboard at
<http://localhost:3000/hr-9f42-studio>.

---

## Deploying

| Part     | Host   | Notes                                                    |
| -------- | ------ | -------------------------------------------------------- |
| Backend  | Render | Build `npm install`, start `npm start`                    |
| Frontend | Vercel | Set `NEXT_PUBLIC_API_URL` to the Render URL               |
| Database | Atlas  | Allow `0.0.0.0/0` — Render's free-plan IP is not static   |

The two must agree on origins or login will silently fail: the backend's
`CORS_ORIGIN` has to be the exact site URL, no trailing slash. In production the
auth cookie goes out as `SameSite=None; Secure`, which is why that has to match.

Seed the production database once from your machine:

```bash
cd portfolio-backend
MONGODB_URI="<prod uri>" npm run seed
```

---

## Still to replace

Content seeded as a placeholder, all marked `TODO` in
`portfolio-backend/src/seed/data.js` — edit it there before seeding, or from the
dashboard afterwards:

- **Event-Buddy** — the whole entry is invented. WorkHive and PulseChat are real.
- **Experience, education dates, certifications** — plausible guesses.
- **Project cover images** — none set; cards fall back to a typographic panel.
- **`portfolio-frontend/public/cv.pdf`** — a generated placeholder, not the real CV.
- **GitHub username** in `portfolio-frontend/lib/site.ts` — assumed as `hachiburrahman`.
