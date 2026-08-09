/**
 * Uploaded images are served by the Express API from MongoDB Atlas, so
 * next/image has to be told that host is allowed. Deriving it from the same
 * environment variable the API client reads means there is one place to change
 * when the backend moves, instead of a hostname hard-coded in two files.
 */
function apiPattern() {
  const raw = process.env.NEXT_PUBLIC_API_URL;
  if (!raw) return [];
  try {
    const { protocol, hostname, port } = new URL(raw);
    return [
      {
        protocol: protocol.replace(':', ''),
        hostname,
        ...(port ? { port } : {}),
        pathname: '/api/uploads/**',
      },
    ];
  } catch {
    console.warn(`[next.config] NEXT_PUBLIC_API_URL is not a valid URL: ${raw}`);
    return [];
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Any host listed here is one `next/image` will load. An image whose host
    // is NOT listed does not degrade — it throws during server render and
    // takes the whole page down with it, so a single pasted link can 500 the
    // home page. Uploads avoid this entirely; these entries exist for links
    // pasted before uploads existed.
    remotePatterns: [
      ...apiPattern(),
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'i.ibb.co.com' },
    ],
  },
};

export default nextConfig;
