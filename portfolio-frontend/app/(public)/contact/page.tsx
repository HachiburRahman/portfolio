import type { Metadata } from 'next';
import { getSocialLinks, safe } from '@/lib/api';
import { PageHero } from '@/components/shared/section-heading';
import { ContactSection } from '@/components/sections/contact-section';

/** SSR — the contact form POSTs to the API, so this page is never cached. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Md. Hachibur Rahman — full-stack developer. Available for junior and mid-level roles and freelance work.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const socials = await safe(getSocialLinks, []);

  return (
    <>
      <PageHero
        icon="✉️"
        eyebrow="Say Hello"
        title="Contact"
        intro="Whether it's a role, a project, or a question about something I've built — the form below reaches me directly, and I answer everything."
      />

      <ContactSection socials={socials} />
    </>
  );
}
