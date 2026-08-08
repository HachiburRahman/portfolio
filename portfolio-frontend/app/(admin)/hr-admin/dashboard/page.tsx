'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Award,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  Link2,
  Loader2,
  Mail,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getCertifications,
  getEducation,
  getExperience,
  getMessages,
  getProjects,
  getResume,
  getSkills,
  getSocialLinks,
  safe,
} from '@/lib/api';
import { ADMIN_DASHBOARD_PATH } from '@/lib/site';
import { formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { StatTile } from '@/components/admin/stat-tile';
import { AdminPageHeader } from '@/components/admin/page-header';
import type { Message } from '@/types';

interface Counts {
  projects: number;
  skills: number;
  experience: number;
  education: number;
  certifications: number;
  social: number;
  unread: number;
  cvVersion: number;
}

export default function DashboardOverview() {
  const [counts, setCounts] = React.useState<Counts | null>(null);
  const [recent, setRecent] = React.useState<Message[]>([]);

  const load = React.useCallback(async () => {
    const [projects, skills, experience, education, certifications, social, messages, resume] =
      await Promise.all([
        safe(getProjects, []),
        safe(getSkills, []),
        safe(getExperience, []),
        safe(getEducation, []),
        safe(getCertifications, []),
        safe(getSocialLinks, []),
        safe(getMessages, [] as Message[]),
        safe(getResume, null),
      ]);

    setCounts({
      projects: projects.length,
      skills: skills.length,
      experience: experience.length,
      education: education.length,
      certifications: certifications.length,
      social: social.length,
      unread: messages.filter((m) => !m.read).length,
      cvVersion: resume?.version ?? 0,
    });
    setRecent(messages.filter((m) => !m.read).slice(0, 4));
  }, []);

  React.useEffect(() => {
    void load();
    // Re-read on focus, so returning from another tab does not leave stale
    // counts on screen.
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  if (!counts) {
    return (
      <div className="flex items-center gap-2.5 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading overview…
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="Overview"
        description="Everything currently published, and anything waiting for you."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Projects"
          value={counts.projects}
          icon={FolderKanban}
          href={`${ADMIN_DASHBOARD_PATH}/projects`}
        />
        <StatTile
          label="Skills"
          value={counts.skills}
          icon={Wrench}
          href={`${ADMIN_DASHBOARD_PATH}/skills`}
        />
        <StatTile
          label="Unread messages"
          value={counts.unread}
          icon={Mail}
          href={`${ADMIN_DASHBOARD_PATH}/messages`}
          accent={counts.unread > 0}
        />
        <StatTile
          label="CV version"
          value={`v${counts.cvVersion}`}
          icon={FileText}
          href={`${ADMIN_DASHBOARD_PATH}/resume`}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Experience"
          value={counts.experience}
          icon={Briefcase}
          href={`${ADMIN_DASHBOARD_PATH}/experience`}
        />
        <StatTile
          label="Education"
          value={counts.education}
          icon={GraduationCap}
          href={`${ADMIN_DASHBOARD_PATH}/education`}
        />
        <StatTile
          label="Certifications"
          value={counts.certifications}
          icon={Award}
          href={`${ADMIN_DASHBOARD_PATH}/certifications`}
        />
        <StatTile
          label="Social links"
          value={counts.social}
          icon={Link2}
          href={`${ADMIN_DASHBOARD_PATH}/social`}
        />
      </div>

      {/* ---- Unread inbox preview --------------------------------------- */}
      <section className="mt-12">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 className="eyebrow">Unread messages</h2>
          <Link
            href={`${ADMIN_DASHBOARD_PATH}/messages`}
            className="link-underline text-[0.8125rem] text-muted-foreground hover:text-foreground"
          >
            Open inbox
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="py-10 text-sm text-muted-foreground">Nothing unread. Inbox is clear.</p>
        ) : (
          <ul>
            {recent.map((m) => (
              <li key={m._id} className="border-b border-border py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-sm font-medium">{m.name}</p>
                  <time className="font-mono text-label uppercase text-muted-foreground">
                    {formatDateTime(m.createdAt)}
                  </time>
                </div>
                <p className="mt-1 text-[0.8125rem] text-muted-foreground">{m.email}</p>
                <p className="mt-2 line-clamp-2 max-w-measure text-sm leading-relaxed text-muted-foreground">
                  {m.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---- Refresh ------------------------------------------------------ */}
      <div className="mt-12">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void load().then(() => toast.success('Refreshed from MongoDB'));
          }}
        >
          <RotateCcw />
          Refresh
        </Button>
      </div>
    </>
  );
}
