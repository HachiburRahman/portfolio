import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { SocialLink } from '@/types';
import { siteConfig } from '@/lib/site';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { Reveal } from '@/components/shared/reveal';
import { SocialIcon } from '@/components/shared/social-icon';
import { ContactForm } from './contact-form';

/** Contact — form on the left, direct channels on the right. */
export function ContactSection({ socials }: { socials: SocialLink[] }) {
  return (
    <Section id="contact" tone="elevated">
      <SectionHeading
        icon="✉️"
        eyebrow="Get In Touch"
        title="Let's Build Something"
        intro="Open to junior and mid-level full-stack roles, and to freelance work. The form reaches me directly — or use whichever channel you prefer."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Reveal>
            <div className="surface p-6 sm:p-8">
              <ContactForm />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.08}>
            <div className="space-y-3">
              <Channel
                icon={<Mail className="size-4" />}
                label="Email"
                value={siteConfig.email}
                href={`mailto:${siteConfig.email}`}
              />
              <Channel
                icon={<MessageCircle className="size-4" />}
                label="WhatsApp"
                value={siteConfig.phone}
                href={`https://wa.me/${siteConfig.whatsapp}`}
                external
              />
              <Channel
                icon={<MapPin className="size-4" />}
                label="Location"
                value={siteConfig.location}
              />
            </div>

            {socials.length > 0 && (
              <div className="surface mt-6 p-6">
                <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Elsewhere
                </p>
                <ul className="mt-4 space-y-1">
                  {socials.map((s) => (
                    <li key={s._id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm
                                   font-semibold text-muted-foreground transition-colors
                                   hover:bg-white/[0.03] hover:text-foreground"
                      >
                        <SocialIcon name={s.icon} className="size-4 text-signal" />
                        {s.platform}
                        <ArrowUpRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-70" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

function Channel({
  icon,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const body = (
    <>
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-xl bg-signal/10 text-signal"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.625rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-[0.875rem] font-semibold">{value}</span>
      </span>
    </>
  );

  const shell = 'surface flex items-center gap-4 p-4';

  if (!href) return <div className={shell}>{body}</div>;

  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`${shell} surface-hover transition-colors hover:text-signal`}
    >
      {body}
    </a>
  );
}
