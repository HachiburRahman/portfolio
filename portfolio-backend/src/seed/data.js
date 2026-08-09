/**
 * Initial content.
 *
 * This runs once, into an empty Atlas database. After that the dashboard is the
 * source of truth — re-running the seed will not clobber your edits unless you
 * pass `--reset`.
 *
 * Everything here is transcribed from CV-HachiburRahman.pdf. The one thing the
 * CV does not state is the project years, marked ESTIMATE below and editable in
 * the dashboard.
 */

export const projects = [
  {
    title: 'PulseChat',
    slug: 'pulsechat',
    category: 'Real-Time',
    year: '2025', // ESTIMATE
    status: 'Shipped',
    description:
      'A real-time messaging platform with rooms, direct messages, live presence, typing indicators and read receipts — plus an AI assistant that streams its replies over the same socket.',
    impact:
      'Authenticated the socket once at the handshake and streamed LLM replies token by token, behind a 46-assertion end-to-end suite that runs with no database and no provider key.',
    techStack: [
      'React 19',
      'Vite',
      'Tailwind CSS 4',
      'Socket.io',
      'Node.js',
      'Express 5',
      'MongoDB',
      'Mongoose 9',
      'JWT',
      'Firebase Storage',
      'Gemini / Groq / OpenAI',
    ],
    images: [],
    githubUrl: 'https://github.com/HachiburRahman/PulseChat',
    liveUrl: 'https://pulse-chat-ten-snowy.vercel.app',
    featured: true,
    order: 0,
    content: `## The problem

Most chat demos stop at "the message appears on the other screen." The interesting engineering starts after that: who is online, who is typing, who has read what, what happens when the same person opens a second tab, and how you keep a WebSocket honest about identity once it is no longer going through your REST middleware.

## What it does

Users join rooms or open direct messages. Messages arrive instantly, presence shows who is connected, typing indicators appear while someone composes, and read receipts move from delivered to seen. History lives in MongoDB and pages in as you scroll.

Built in alongside that is an **AI assistant** that answers in the conversation and **streams its reply token by token** over the same socket, so it reads the way a chat reply should rather than appearing as one finished block.

## How it is built

An Express 5 and Socket.io backend exposes **12 REST endpoints and 13 socket events across 6 handler modules**, paired with a React 19 single-page app of 7 pages and 25 components. Roughly 7,900 lines in total.

## Authenticating the socket once

The realtime layer is secured with a single authenticated handshake: the JWT is verified **once**, in Socket.io middleware, and every handler afterwards reads identity from the verified connection rather than from the payload it was sent.

That distinction is the whole point. A client can put any \`sender\` it likes in a message body; the server never looks at it. Without that rule, spoofing another user is a one-line change in the browser console.

## Presence across devices

Presence is a \`Map<userId, Set<socketId>>\`, and only **empty-to-one** transitions write to the database. That is what makes a page reload behave: the new socket connects before the old one disconnects, and a naive implementation flickers the user offline and back within milliseconds, writing twice for a state that never actually changed.

## Streaming the reply

Responses stream token by token from behind a provider-agnostic service supporting Gemini, Groq and OpenAI. The API key is held server-side and never reaches the browser, and the route is rate-limited per user — a public demo should not be able to drain a quota.

## Keeping history fast

Message history uses **cursor-based pagination on a compound index** instead of \`skip\`. Skip gets slower the further back you scroll and double-counts when a new message lands mid-scroll; a cursor does neither.

## What I took away

The suite is a 46-assertion end-to-end run covering auth, pagination, unread counts, every socket event and the AI failure path — and it runs with **no database and no provider key**, which is the only reason it actually gets run.`,
  },
  {
    title: 'WorkHive',
    slug: 'workhive',
    category: 'Full-Stack',
    year: '2025', // ESTIMATE
    status: 'Shipped',
    description:
      'A three-sided hiring platform giving job seekers, employers and administrators their own role-scoped workspace, from job discovery through to the hiring decision.',
    impact:
      'Blocked duplicate applications with a compound unique index rather than a read-then-write check, and verified numerically that every text and background pair passes WCAG AA in both themes.',
    techStack: [
      'React 18',
      'Vite',
      'React Router',
      'Tailwind CSS 4',
      'daisyUI',
      'Node.js',
      'Express 4',
      'MongoDB',
      'Mongoose 8',
      'JWT',
      'bcrypt',
      'Multer',
      'Helmet',
    ],
    images: [],
    githubUrl: 'https://github.com/HachiburRahman/WorkHive',
    liveUrl: 'https://work-hive-zeta.vercel.app',
    featured: true,
    order: 1,
    content: `## The problem

Job boards look simple from the outside and get complicated fast. Three kinds of people use the same data through completely different lenses: a seeker wants to *find* and *track*, an employer wants to *publish* and *triage*, an administrator wants to *oversee*. Serving all three without three parallel codebases was the actual exercise.

## What it does

**Job seekers** build a profile, browse and filter jobs, apply with a cover letter and a stored résumé, and track every application through to a decision.

**Employers** post and edit jobs, see a live applicant count per posting, open a job to review its applicants, and move each application through its statuses.

**Administrators** get platform-wide figures and the ability to remove a job or suspend a user.

## How it is built

An Express and MongoDB API with **22 endpoints over 3 Mongoose models**, and a React 18 + Vite single-page app with **18 pages, 23 reusable components and 17 role-guarded routes** — around 11,300 lines.

## Testing the contract, not the screen

A **124-assertion end-to-end suite** boots a real MongoDB on an ephemeral port and drives every endpoint over HTTP. The point is where a break surfaces: API contract drift fails the suite immediately, instead of showing up days later as a blank screen in the UI with no obvious cause.

## Hardening against the failures that actually happen

- **Duplicate applications** are blocked by a compound unique index, not a read-then-write check. Two clicks 40ms apart both pass a read-then-write check; only one survives a unique index.
- **Uploaded filenames are generated** server-side, so a crafted filename cannot decide where it lands.
- **Sort fields run through an allow-list**, because a sort parameter is a query the user is writing for you.
- **The user document is re-read per request**, so suspending an account takes effect immediately rather than whenever the existing token happens to expire.

## Contrast, verified rather than eyeballed

The stock themes proved unreadable in dark mode, so the project carries a custom theme pair — and every text and background pair was checked numerically against **WCAG AA in both light and dark**, rather than judged by looking at it.

## Running with no backend at all

An in-browser mock layer sits behind a statically foldable flag, so the SPA runs standalone for a demo. Because the flag folds at build time, the mock code is tree-shaken out of production entirely — 398kB down to 366kB.

## What I took away

Role-based access is easy to describe and easy to get subtly wrong. Being an employer is not the same as being *this job's* employer, and nearly every real bug lived in that gap.`,
  },
  {
    title: 'EventLounge',
    slug: 'event-lounge',
    category: 'Full-Stack',
    year: '2026', // ESTIMATE
    status: 'Shipped',
    description:
      'An event management and ticket booking platform with Stripe checkout, seat inventory management, transactional email, and role-scoped admin and attendee dashboards.',
    impact:
      'Diagnosed five production-only failures after deployment — including a fallback JWT secret that allowed token forgery — and converted each root cause into an automated check.',
    techStack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'NestJS 11',
      'PostgreSQL',
      'TypeORM',
      'Passport-JWT',
      'Stripe',
      'Tailwind CSS',
      'Zod',
      'Jest',
      'Swagger',
    ],
    images: [],
    githubUrl: 'https://github.com/HachiburRahman/Event-Buddy',
    liveUrl: 'https://event-lounge-lyart.vercel.app',
    featured: true,
    order: 2,
    content: `## The problem

Taking money changes what a bug costs. A booking flow that is 99% correct still means someone paid and holds no seat, or holds a seat nobody paid for. Most of the work here was in the failure paths rather than the happy one.

## What it does

Attendees browse events, book seats and pay through Stripe Checkout; administrators publish events, manage seat inventory and watch bookings arrive. Each role gets its own dashboard, and transactional email covers confirmations and password resets.

## How it is built

A NestJS REST API with **25 endpoints across 6 feature modules**, documented with Swagger, and a Next.js 16 App Router frontend with **12 routes** and separate admin and attendee dashboards — about 6,500 lines over PostgreSQL and TypeORM.

## Stripe, end to end

Checkout is implemented all the way through rather than up to the redirect:

- **Webhook-driven reconciliation on raw request bodies** — Stripe signs the exact bytes it sent, so a parsed-and-restringified body fails verification.
- **Session expiry tied to seat holds**, so an abandoned checkout releases its seats instead of holding them forever.
- **Rollback of the booking row when session creation fails**, so a Stripe outage cannot leave a booking behind with no payment attached to it.

## Authentication as a default

JWT authentication is a **global NestJS guard with per-route opt-out**, rather than a decorator remembered on each protected route. Forgetting to opt a route *out* is a visible 401 in development; forgetting to opt one *in* is an open endpoint nobody notices. Role-based authorisation sits on top, and password reset runs on time-limited codes with Handlebars templates over Nodemailer.

## Five failures that only appeared in production

After deployment, five bugs surfaced that local development could not reproduce — among them a **multi-origin CORS misconfiguration**, a **seat-inventory leak from abandoned checkouts**, and a **fallback JWT secret that allowed token forgery** when the environment variable was missing.

Each root cause became an automated check — \`check:cors\`, \`check:routes\`, \`check:retry\` — that issues real HTTP requests against the built app. The fix stops the bug once; the check stops it from reaching users twice.

## What I took away

A default that fails open is not a default, it is a bug waiting for a deployment. The fallback JWT secret was the clearest example: it made local setup convenient and made production forgeable, and nothing in between would have told me.`,
  },
];

/**
 * Skills — names and grouping straight from the CV's SKILLS section.
 *
 * No levels. The CV states none, nobody can verify one, and a page full of
 * meters says less than the list itself. `order` decides the sequence, and the
 * first two of each category become the hero's chip row.
 */
export const skills = [
  { name: 'JavaScript (ES2022+)', category: 'Languages', icon: '🟨', order: 0 },
  { name: 'TypeScript', category: 'Languages', icon: '📘', order: 1 },
  { name: 'C++', category: 'Languages', icon: '⚙️', order: 2 },
  { name: 'Java', category: 'Languages', icon: '☕', order: 3 },
  { name: 'C#', category: 'Languages', icon: '🎯', order: 4 },
  { name: 'PHP', category: 'Languages', icon: '🐘', order: 5 },
  { name: 'SQL', category: 'Languages', icon: '🗄️', order: 6 },
  { name: 'HTML5', category: 'Languages', icon: '📄', order: 7 },
  { name: 'CSS3', category: 'Languages', icon: '🎨', order: 8 },

  { name: 'React', category: 'Frontend', icon: '⚛️', order: 9 },
  { name: 'Next.js (App Router)', category: 'Frontend', icon: '▲', order: 10 },
  { name: 'Vite', category: 'Frontend', icon: '⚡', order: 11 },
  { name: 'React Router', category: 'Frontend', icon: '🧭', order: 12 },
  { name: 'Tailwind CSS', category: 'Frontend', icon: '💨', order: 13 },
  { name: 'daisyUI', category: 'Frontend', icon: '🌼', order: 14 },
  { name: 'React Hook Form', category: 'Frontend', icon: '📝', order: 15 },
  { name: 'Zod', category: 'Frontend', icon: '🛡️', order: 16 },
  { name: 'Axios', category: 'Frontend', icon: '📡', order: 17 },
  { name: 'Recharts', category: 'Frontend', icon: '📊', order: 18 },

  { name: 'Node.js', category: 'Backend', icon: '🟢', order: 19 },
  { name: 'Express.js', category: 'Backend', icon: '🚀', order: 20 },
  { name: 'NestJS', category: 'Backend', icon: '🐱', order: 21 },
  { name: 'REST API design', category: 'Backend', icon: '🔗', order: 22 },
  { name: 'Socket.io', category: 'Backend', icon: '🔌', order: 23 },
  { name: 'JWT / Passport.js', category: 'Backend', icon: '🔐', order: 24 },
  { name: 'Multer', category: 'Backend', icon: '📎', order: 25 },
  { name: 'Nodemailer', category: 'Backend', icon: '✉️', order: 26 },

  { name: 'MongoDB', category: 'Database', icon: '🍃', order: 27 },
  { name: 'Mongoose', category: 'Database', icon: '📦', order: 28 },
  { name: 'PostgreSQL', category: 'Database', icon: '🐘', order: 29 },
  { name: 'MySQL', category: 'Database', icon: '🐬', order: 30 },
  { name: 'TypeORM', category: 'Database', icon: '🗃️', order: 31 },
  { name: 'Database design', category: 'Database', icon: '📐', order: 32 },

  { name: 'Git & GitHub', category: 'Tools', icon: '🌿', order: 33 },
  { name: 'Docker', category: 'Tools', icon: '🐳', order: 34 },
  { name: 'Jest', category: 'Tools', icon: '🧪', order: 35 },
  { name: 'Swagger / OpenAPI', category: 'Tools', icon: '📗', order: 36 },
  { name: 'Stripe', category: 'Tools', icon: '💳', order: 37 },
  { name: 'Firebase', category: 'Tools', icon: '🔥', order: 38 },
  { name: 'Vercel & Render', category: 'Tools', icon: '☁️', order: 39 },
  { name: 'MongoDB Atlas', category: 'Tools', icon: '🌐', order: 40 },

  { name: 'Object-oriented programming', category: 'Practices', icon: '🧩', order: 41 },
  { name: 'Clean, maintainable code', category: 'Practices', icon: '✨', order: 42 },
  { name: 'Responsive & WCAG-accessible UI', category: 'Practices', icon: '♿', order: 43 },
  { name: 'Authentication & authorisation', category: 'Practices', icon: '🛂', order: 44 },
  { name: 'End-to-end testing', category: 'Practices', icon: '✅', order: 45 },
  { name: 'Team collaboration & code review', category: 'Practices', icon: '🤝', order: 46 },
];

export const experience = [
  {
    role: 'Junior Frontend Developer',
    company: 'Byteverse Ltd',
    startDate: '2026-06-01',
    endDate: null,
    location: 'Dhaka, Bangladesh',
    description:
      'Build and maintain responsive, component-driven interfaces in React and Next.js, translating design specifications into reusable, production-ready components.',
    highlights: [
      'Integrate REST APIs into the frontend with typed request and error handling, so failure states surface clearly to users instead of silently breaking the page.',
      'Collaborate with backend and design teammates through code review and issue triage, keeping the codebase consistent in structure, naming and styling conventions.',
      'Tech: React, Next.js, TypeScript, Tailwind CSS, REST APIs, Git.',
    ],
    order: 0,
  },
];

/**
 * Educational background — its own section on the home and about pages.
 * Newest first; `order` drives the sequence, not the dates.
 */
export const education = [
  {
    degree: 'B.Sc. in Computer Science & Engineering',
    institution: 'American International University-Bangladesh (AIUB)',
    startDate: '2022-01-01',
    endDate: '2026-12-31',
    grade: 'CGPA 3.62 / 4.00',
    location: 'Dhaka, Bangladesh',
    description:
      'Software engineering, full-stack web development, database management and machine learning, alongside the object-oriented and data-structure fundamentals the rest of the work rests on.',
    highlights: [],
    order: 0,
  },
  {
    degree: 'Higher Secondary Certificate (Science)',
    institution: 'Amrita Lal Dey College',
    startDate: '2020-01-01',
    endDate: '2020-12-31',
    grade: 'GPA 5.00 / 5.00',
    location: 'Barishal, Bangladesh',
    description: '',
    highlights: [],
    order: 1,
  },
  {
    degree: 'Secondary School Certificate (Science)',
    institution: 'Bakerganj JSU Model High School',
    startDate: '2017-01-01',
    endDate: '2017-12-31',
    grade: 'GPA 5.00 / 5.00',
    location: 'Bakerganj, Barishal',
    description: '',
    highlights: [],
    order: 2,
  },
];

/**
 * The CV lists no certifications, and inventing credentials is worse than
 * showing none — the section hides itself while this is empty. Add real ones
 * through the dashboard.
 */
export const certifications = [];

export const social = [
  { platform: 'GitHub', url: 'https://github.com/HachiburRahman', icon: 'github', order: 0 },
  {
    platform: 'LinkedIn',
    url: 'https://linkedin.com/in/hachiburrahman-dev',
    icon: 'linkedin',
    order: 1,
  },
  { platform: 'WhatsApp', url: 'https://wa.me/8801650100716', icon: 'whatsapp', order: 2 },
  { platform: 'Email', url: 'mailto:hachiburrahman533@gmail.com', icon: 'mail', order: 3 },
];

export const about = {
  headline: 'Frontend & Full-Stack Developer',
  bio: 'I build web applications end to end — data model, API, and interface. Most of my work is React and Next.js on the front, Node.js, Express and NestJS behind it, and the parts I enjoy most are the ones people notice least: a schema that holds up, an auth layer that fails closed, an interface that stays out of the way.',
  highlights: [
    'React and Next.js interfaces, typed end to end',
    'REST APIs in Express and NestJS',
    'MongoDB, PostgreSQL, and schema design',
    'JWT authentication, role-based access, and Stripe payments',
  ],
  image: '/hachibur.jpg',
  location: 'Dhaka, Bangladesh',
  availability: 'Open to frontend and full-stack roles',
  languages: ['Bengali (Native)', 'English (Professional)'],
  stats: [
    { value: '3', label: 'Shipped Apps' },
    { value: '25k+', label: 'Lines Shipped' },
    { value: '3.62', label: 'CGPA / 4.00' },
    { value: '24h', label: 'Response Time' },
  ],
  longBio: [
    'I am a Computer Science and Engineering student at American International University-Bangladesh, finishing in 2026 with a CGPA of 3.62, and a Junior Frontend Developer at Byteverse Ltd in Dhaka. I started with the front end because it was visible, then moved backwards through the stack chasing the reasons things broke — which is how most of what I know arrived.',
    'The projects I keep are the ones that forced a decision. PulseChat made me verify a JWT once in the socket handshake and never trust a sender field again, then stream an LLM reply token by token without letting the API key near the browser. WorkHive made me replace a read-then-write duplicate check with a compound unique index, because two clicks 40ms apart both pass the first one. EventLounge put money in the loop, which turned five production-only failures — a fallback JWT secret among them — into automated checks that run real HTTP requests against the built app.',
    'I care about the boring parts. Hashed passwords, HTTP-only cookies, validation at the boundary, rate limits on anything that costs money, and contrast checked numerically against WCAG AA rather than judged by eye. None of it demos well, and all of it is the difference between a project and a product.',
    'What I am after now is a team where code review is normal and the reasons behind a decision get written down. I am still much better at some parts of this than others, and the fastest way I have found to fix that is to work next to people who are better at the rest.',
  ],
};

export const resume = {
  // A copy lives at portfolio-frontend/public/cv.pdf. Uploading a PDF from the
  // dashboard replaces this with an `/api/uploads/<id>` path and bumps version.
  fileUrl: '/cv.pdf',
  version: 2,
  updatedLabel: 'PDF · Updated Aug 2026',
};
