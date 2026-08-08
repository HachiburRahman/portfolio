import type { MetadataRoute } from 'next';
import { ADMIN_PATH, siteConfig } from '@/lib/site';

/**
 * Section 16 — allow the public site, disallow the secret admin path.
 *
 * Note that listing the path here technically names it. That is the accepted
 * trade-off: the admin area is also `noindex`-ed via its own metadata, and the
 * real protection is the JWT gate on every write (Section 11). If you would
 * rather not name it at all, drop the disallow and rely on the meta noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [ADMIN_PATH],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
