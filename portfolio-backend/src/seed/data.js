/**
 * Initial content.
 *
 * This runs once, into an empty Atlas database. After that the dashboard is the
 * source of truth — re-running the seed will not clobber your edits unless you
 * pass `--reset`.
 *
 * Anything marked TODO is a placeholder Hachibur still needs to replace.
 */

export const projects = [
  {
    title: 'WorkHive',
    slug: 'workhive',
    category: 'Full-Stack',
    year: '2025',
    status: 'Shipped',
    description:
      'A job board and freelance marketplace where employers post work and seekers apply, with role-based access for seekers, employers, and an admin.',
    impact:
      'Modelled a genuinely relational hiring domain inside MongoDB with ownership checks enforced on every mutation, not just role membership.',
    techStack: [
      'React',
      'Vite',
      'Tailwind CSS',
      'DaisyUI',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
      'JWT',
      'Multer',
    ],
    images: [],
    githubUrl: 'https://github.com/hachiburrahman/workhive',
    liveUrl: '',
    featured: true,
    order: 0,
    content: `## The problem

Job boards look simple from the outside and get complicated fast. Three different kinds of people use the same data through completely different lenses: a seeker wants to *find* and *track*, an employer wants to *publish* and *triage*, an admin wants to *oversee*. Modelling that cleanly — without three parallel codebases — was the actual exercise.

## What it does

**Job seekers** register, build a profile with skills and an hourly rate, upload a PDF résumé, then browse jobs with filters for category, location, type, and salary range. Applying attaches a cover letter and the stored résumé. A dashboard tracks every application through pending → reviewed → accepted → rejected, and jobs can be bookmarked for later.

**Employers** create a company profile, post jobs with a budget and deadline, and edit or close them. Their dashboard lists every posting with a live applicant count; opening a job shows the applicants, lets them change each application's status, and downloads the attached résumé.

**Admins** get platform stats — total users, jobs, applications — plus the ability to remove any job or suspend any user, and a breakdown of jobs per category.

## How it is built

The API is a layered Express app: routes stay thin, controllers hold the business logic, and Mongoose models enforce shape at the database boundary. Three collections carry the whole product — \`users\`, \`jobs\`, and \`applications\` — related by ObjectId references, which is the interesting part: modelling a genuinely relational domain inside a document database without either denormalising everything or turning every read into six queries.

Authorization is two middlewares deep. \`auth.middleware\` verifies the JWT and attaches \`req.user\`; \`role.middleware\` then restricts the route to a specific role. An employer cannot touch another employer's posting, and that rule is enforced on the server rather than by hiding a button.

The job list endpoint carries pagination, full-text search, category and type filters, and sorting — composed into a single Mongoose query rather than filtered in memory, so it stays fast as the collection grows.

## What I took away from it

Role-based access control is easy to *describe* and easy to get subtly wrong. The version I shipped checks ownership at the controller level on every mutation, not just role membership — being an employer is not the same as being *this job's* employer, and that distinction is where most of the real bugs lived.`,
  },
  {
    title: 'PulseChat',
    slug: 'pulsechat',
    category: 'Real-Time',
    year: '2025',
    status: 'Shipped',
    description:
      'A real-time chat and collaboration app with presence, typing indicators, read receipts, and a built-in AI assistant that streams its replies token by token.',
    impact:
      'Authenticated the WebSocket handshake itself and streamed LLM responses token by token without the API key ever reaching the browser.',
    techStack: [
      'React',
      'Socket.io',
      'Node.js',
      'Express',
      'MongoDB',
      'JWT',
      'Firebase',
      'Tailwind CSS',
      'Gemini API',
    ],
    images: [],
    githubUrl: 'https://github.com/hachiburrahman/pulsechat',
    liveUrl: '',
    featured: true,
    order: 1,
    content: `## The problem

Most chat demos stop at "message appears on the other screen." The interesting engineering starts after that: who is online, who is typing, who has read what, what happens across two tabs, and how you keep a WebSocket honest about identity.

## What it does

Users join public rooms or open direct messages. Messages arrive instantly, presence shows a green dot next to whoever is connected, typing indicators appear while someone composes, and read receipts move from delivered to seen. History lives in MongoDB and pages in as you scroll up.

The headline feature is an **AI assistant** built in as a real user with \`isBot: true\`. You can open a direct chat with it, or type \`@ai <question>\` in any room and the answer lands in that room for everyone. The reply **streams token by token** over the socket, so it reads the way ChatGPT does rather than appearing as one block. It remembers the last ~10 messages of the room, so follow-up questions work.

Beyond that: image and file sharing through Firebase Storage, a collaborative notes room several people edit at once, unread badges, emoji reactions, and in-conversation search.

## The architecture decision

Firebase, Express/MongoDB, and the AI provider all overlap if you let them, so each got one non-overlapping job:

- **Socket.io** owns everything real-time — messaging, typing, presence, receipts, AI streaming.
- **MongoDB** owns persistence, so pagination and read receipts stay under my control.
- **JWT** owns authentication, over REST *and* over the socket handshake.
- **Firebase Storage** owns file bytes, because building a file server adds nothing.
- **The Node server** owns the AI call, because the API key must never reach the browser.

Going full-Firebase would have worked and removed a lot of code, but it would also have removed the WebSocket work — which is the part worth talking about.

## Authenticating a WebSocket

The client passes its token in the handshake and the server verifies it once, in \`io.use\`, before any event handler runs:

\`\`\`js
io.use((socket, next) => {
  const { token } = socket.handshake.auth;
  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});
\`\`\`

Every socket is therefore tied to a real user, and no handler ever trusts a client-sent user id — including the AI handler, which would otherwise be an easy way to spend someone else's quota. Presence tracks \`Map<userId, Set<socketId>>\` rather than a single socket, which is what makes multi-tab behave correctly: you only go offline when the *last* tab closes.

## Streaming the AI reply

When a message starting with \`@ai\` arrives, the server saves and broadcasts the user's question, emits \`ai_typing\`, builds a short system prompt plus the last ten messages as context, and calls the provider with streaming on. Each chunk goes out as \`ai_stream\`; the client appends it into a live-growing bubble. When the stream ends, the full answer is saved with \`isAi: true\` and emitted as \`ai_done\`, replacing the placeholder.

The provider sits behind a single \`aiService.js\` with one exported function, so switching between Gemini, Groq, and OpenAI is a one-file change. The route is rate-limited per user and the context length is capped — a public demo should not be able to drain the quota.`,
  },
  {
    // TODO(Hachibur): replace with the real Event-Buddy details.
    title: 'Event-Buddy',
    slug: 'event-buddy',
    category: 'Full-Stack',
    year: '2025',
    status: 'In progress',
    description:
      'An event discovery and booking platform — browse upcoming events, reserve seats, and manage your bookings, with an organiser view for publishing and tracking attendance.',
    impact: 'TODO — replace with the outcome once the project is finished.',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'JWT'],
    images: [],
    githubUrl: 'https://github.com/hachiburrahman/event-buddy',
    liveUrl: '',
    featured: true,
    order: 2,
    content: `## Placeholder

This entry is a stand-in. Replace the description, tech stack, links, and this
case study with the real Event-Buddy details from the admin dashboard.

## Suggested structure

Keep the same shape as the other two case studies, which reads well and is what
a reviewer skims for:

- **The problem** — one paragraph on what was actually hard.
- **What it does** — the feature set, grouped by who uses it.
- **How it is built** — data model, auth, and one decision you had to weigh.
- **What I took away** — the thing you would do differently.`,
  },
];

export const skills = [
  { name: 'JavaScript', category: 'Languages', proficiency: 88, icon: '🟨', order: 0 },
  { name: 'TypeScript', category: 'Languages', proficiency: 78, icon: '📘', order: 1 },
  { name: 'Python', category: 'Languages', proficiency: 70, icon: '🐍', order: 2 },
  { name: 'C / C++', category: 'Languages', proficiency: 65, icon: '⚙️', order: 3 },

  { name: 'React', category: 'Frontend', proficiency: 90, icon: '⚛️', order: 4 },
  { name: 'Next.js', category: 'Frontend', proficiency: 80, icon: '▲', order: 5 },
  { name: 'Tailwind CSS', category: 'Frontend', proficiency: 88, icon: '🎨', order: 6 },
  { name: 'React Router', category: 'Frontend', proficiency: 85, icon: '🧭', order: 7 },
  { name: 'Framer Motion', category: 'Frontend', proficiency: 70, icon: '🎬', order: 8 },

  { name: 'Node.js', category: 'Backend', proficiency: 85, icon: '🟢', order: 9 },
  { name: 'Express', category: 'Backend', proficiency: 85, icon: '🚀', order: 10 },
  { name: 'Socket.io', category: 'Backend', proficiency: 78, icon: '🔌', order: 11 },
  { name: 'JWT & bcrypt', category: 'Backend', proficiency: 82, icon: '🔐', order: 12 },
  { name: 'REST API design', category: 'Backend', proficiency: 84, icon: '🔗', order: 13 },

  { name: 'MongoDB', category: 'Database', proficiency: 85, icon: '🍃', order: 14 },
  { name: 'Mongoose', category: 'Database', proficiency: 83, icon: '📦', order: 15 },
  { name: 'MySQL', category: 'Database', proficiency: 68, icon: '🐬', order: 16 },

  { name: 'Git & GitHub', category: 'Tools', proficiency: 86, icon: '🌿', order: 17 },
  { name: 'Firebase', category: 'Tools', proficiency: 75, icon: '🔥', order: 18 },
  { name: 'Postman', category: 'Tools', proficiency: 82, icon: '📮', order: 19 },
  { name: 'Vercel & Render', category: 'Tools', proficiency: 78, icon: '☁️', order: 20 },
  { name: 'Figma', category: 'Tools', proficiency: 62, icon: '🎭', order: 21 },
];

// TODO(Hachibur): these are placeholders — replace with your real roles.
export const experience = [
  {
    role: 'Full-Stack Developer — Freelance',
    company: 'Independent',
    startDate: '2024-06-01',
    endDate: null,
    location: 'Dhaka, Bangladesh · Remote',
    description:
      'Design and ship full-stack web applications end to end — data modelling in MongoDB, REST APIs in Express with JWT auth, and React front-ends.',
    highlights: [
      'Built and deployed MERN applications from data model through to interface',
      'Implemented JWT authentication and role-based access control',
      'Handled deployment and environment configuration on Vercel and Render',
    ],
    order: 0,
  },
  {
    role: 'Member — AIUB Photography Club',
    company: 'American International University-Bangladesh',
    startDate: '2023-01-01',
    endDate: null,
    location: 'Dhaka, Bangladesh',
    description:
      'Cover university events and shoot portraits. Composition, light, and knowing when an image is finished carry over to interface design more than they should.',
    highlights: [],
    order: 1,
  },
];

// TODO(Hachibur): confirm the dates and degree title.
export const education = [
  {
    degree: 'B.Sc. in Computer Science & Engineering',
    institution: 'American International University-Bangladesh (AIUB)',
    startDate: '2022-01-01',
    endDate: null,
    grade: '',
    order: 0,
  },
];

// TODO(Hachibur): replace with certifications you actually hold.
export const certifications = [
  {
    name: 'Responsive Web Design',
    issuer: 'freeCodeCamp',
    issueDate: '2024-03-01',
    credentialUrl: '',
    order: 0,
  },
  {
    name: 'JavaScript Algorithms and Data Structures',
    issuer: 'freeCodeCamp',
    issueDate: '2024-07-01',
    credentialUrl: '',
    order: 1,
  },
];

export const social = [
  { platform: 'GitHub', url: 'https://github.com/hachiburrahman', icon: 'github', order: 0 },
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
  headline: 'Full-Stack Developer',
  bio: "I build web applications end to end — data model, API, and interface. Most of my work lives in the MERN stack, and the parts I enjoy most are the ones people notice least: a schema that holds up, an auth layer that fails closed, an interface that stays out of the way.",
  highlights: [
    'MERN stack — React, Node.js, Express, MongoDB',
    'Real-time systems with Socket.io and WebSockets',
    'JWT authentication and role-based access control',
    'REST API design with pagination, search, and filtering',
  ],
  image: '/hachibur.jpg',
  location: 'Dhaka, Bangladesh',
  availability: 'Open to junior and mid-level roles',
  stats: [
    { value: '3+', label: 'Projects Built' },
    { value: '20+', label: 'Technologies' },
    { value: '2+', label: 'Years Coding' },
    { value: '24h', label: 'Response Time' },
  ],
  longBio: [
    'I am a Computer Science student at American International University-Bangladesh, and a full-stack developer working mostly in JavaScript. I started with the front end because it was visible, then moved backwards through the stack chasing the reasons things broke — which is how most of what I know arrived.',
    'The projects I keep are the ones that forced a decision. WorkHive made me model a genuinely relational domain inside a document database, and then defend it: being an employer is not the same as being that particular job’s employer, and every real bug lived in that gap. PulseChat made me authenticate a WebSocket handshake and stream an LLM response token by token without ever letting the API key near the browser.',
    'I care about the boring parts. Hashed passwords, HTTP-only cookies, validation at the boundary, rate limits on anything that costs money. None of it demos well, and all of it is the difference between a project and a product.',
    'Outside of code I shoot for the AIUB Photography Club. Composition, light, and knowing when an image is finished turn out to transfer to interface work more directly than I expected.',
  ],
};

export const resume = {
  // Replace with a hosted PDF URL, or keep the copy in the frontend's /public.
  fileUrl: '/cv.pdf',
  version: 1,
  updatedLabel: 'PDF · 1 page',
};
