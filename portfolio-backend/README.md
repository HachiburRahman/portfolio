# portfolio-backend

Express + Mongoose API for the portfolio site. Every piece of content the site
renders lives in **MongoDB Atlas** — there is no local database, no seed file
being read at runtime, and no Docker anywhere in the setup.

## Getting started

```bash
npm install
cp .env.example .env     # then fill in MONGODB_URI, JWT_SECRET, ADMIN_*
npm run seed
npm run dev
```

The API comes up on `http://localhost:5000`. Check it with:

```bash
curl http://localhost:5000/api/health
```

### Getting a MongoDB Atlas URI

1. Create a free **M0** cluster at <https://cloud.mongodb.com>.
2. **Database Access** → add a user, note the password.
3. **Network Access** → add your IP (or `0.0.0.0/0` while developing).
4. **Connect → Drivers** → copy the `mongodb+srv://…` string, put the real
   password in it, and add the database name before the `?`:

   ```
   mongodb+srv://user:pass@cluster0.abcde.mongodb.net/portfolio?retryWrites=true&w=majority
   ```

## Scripts

| Script               | What it does                                                |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Start with `--watch` (restarts on file change)               |
| `npm start`          | Start once — what Render runs                                |
| `npm run seed`       | Fill any empty collection. Safe to re-run; skips what exists |
| `npm run seed:reset` | Drop content collections and re-insert. Keeps admin + messages |

## API

Everything is under `/api`. Reads are public; writes need the admin cookie.

| Method   | Route                    | Auth   |
| -------- | ------------------------ | ------ |
| `POST`   | `/auth/login`            | public |
| `POST`   | `/auth/logout`           | public |
| `GET`    | `/auth/me`               | admin  |
| `GET`    | `/projects`              | public |
| `GET`    | `/projects/:idOrSlug`    | public |
| `POST`   | `/projects`              | admin  |
| `PUT`    | `/projects/:id`          | admin  |
| `DELETE` | `/projects/:id`          | admin  |
| `GET`    | `/about`, `/resume`      | public |
| `PUT`    | `/about`, `/resume`      | admin  |
| `POST`   | `/messages`              | public |
| `GET`    | `/messages`              | admin  |
| `PUT`    | `/messages/:id/read`     | admin  |
| `DELETE` | `/messages/:id`          | admin  |
| `POST`   | `/uploads`               | admin  |
| `GET`    | `/uploads`               | admin  |
| `GET`    | `/uploads/:id`           | public |
| `DELETE` | `/uploads/:id`           | admin  |

`skills`, `experience`, `education`, `certifications`, and `social` all expose
the same five routes as `projects` (without the slug lookup).

Errors always come back as `{ "message": "…" }`.

## Uploads

`POST /api/uploads` takes multipart form data under the field name `files` —
several at once — and stores the bytes in MongoDB Atlas rather than on disk,
because Render's filesystem is wiped on every deploy. It returns one object per
file:

```json
[{ "_id": "…", "url": "/api/uploads/…", "filename": "shot.png", "size": 20481, "kind": "image" }]
```

Save `url` on the document. It is relative on purpose: the API host is never
written into the database, so moving the backend is an environment change rather
than a migration. The frontend resolves it through `mediaUrl()`.

PNG, JPEG, WebP, GIF, AVIF, and PDF are accepted, up to 8MB and 12 files per
request. SVG is refused — it carries scripts and `next/image` will not optimise
it. Responses are immutable and cached for a year, since replacing a file mints
a new id.

## Auth

One admin account, created by the seed script — there is no sign-up route. On
login the server signs a JWT and puts it in an **HTTP-only cookie**, so page
JavaScript can never read it. The browser sends it back automatically because
the frontend fetches with `credentials: 'include'`.

That means CORS has to be exact: `CORS_ORIGIN` must list the site's origin with
no trailing slash, and in production the cookie goes out as
`SameSite=None; Secure` because the site and the API sit on different domains.

Rate limits: 10 sign-in attempts per 15 minutes, 5 contact messages per hour,
300 requests per 15 minutes overall.

## Deploying to Render

1. New → **Web Service**, point it at this directory.
2. Build `npm install`, start `npm start`.
3. Environment:

   ```
   NODE_ENV=production
   MONGODB_URI=<your Atlas URI>
   JWT_SECRET=<48 random bytes, hex>
   CORS_ORIGIN=https://your-site.vercel.app
   ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD
   ```

4. Atlas → **Network Access** → allow `0.0.0.0/0` (Render's egress IP is not
   static on the free plan).
5. Run the seed once against the production database, from your machine:

   ```bash
   MONGODB_URI="<prod uri>" npm run seed
   ```

Then set `NEXT_PUBLIC_API_URL` on the frontend to the Render URL.
