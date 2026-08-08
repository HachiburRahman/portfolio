'use client';

import { Download, FileText } from 'lucide-react';
import { getResume, updateResume } from '@/lib/api';
import { SingletonPage } from '@/components/admin/singleton-page';
import type { FieldDef, FormValues } from '@/components/admin/fields';
import type { Resume } from '@/types';

const FIELDS: FieldDef[] = [
  {
    name: 'fileUrl',
    label: 'CV file URL',
    type: 'text',
    required: true,
    span: 2,
    placeholder: '/cv.pdf',
    help: 'A path under /public, or the Cloudinary URL returned by POST /api/upload. Changing this bumps the version.',
  },
  {
    name: 'updatedLabel',
    label: 'Label',
    type: 'text',
    placeholder: 'PDF · 1 page',
    help: 'Small text shown next to the download button.',
  },
];

export default function AdminResumePage() {
  return (
    <SingletonPage
      title="Resume / CV"
      description="The file behind every “Download CV” button on the public site."
      fields={FIELDS}
      load={() => getResume() as Promise<unknown> as Promise<FormValues>}
      save={(v) => updateResume(v as Partial<Resume>)}
    >
      {(values) => (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="eyebrow">Current file</h2>

          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-md border border-border p-5">
            <div className="flex size-11 items-center justify-center rounded-sm border border-border">
              <FileText className="size-5 text-signal" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-sm">{String(values.fileUrl || '—')}</p>
              <p className="mt-1 font-mono text-label uppercase text-muted-foreground">
                Version {String(values.version ?? 1)}
              </p>
            </div>

            {typeof values.fileUrl === 'string' && values.fileUrl && (
              <a
                href={values.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-sm border border-input px-4 text-sm font-medium transition-colors hover:border-foreground hover:bg-secondary/50"
              >
                <Download className="size-4" />
                Open
              </a>
            )}
          </div>

          <p className="mt-4 max-w-measure text-[0.8125rem] leading-relaxed text-muted-foreground">
            Until Cloudinary upload is wired up (Section 17), drop the PDF into{' '}
            <code className="rounded-sm bg-secondary px-1 py-0.5 font-mono text-[0.75rem]">
              public/cv.pdf
            </code>{' '}
            and leave the URL as <code className="font-mono">/cv.pdf</code>.
          </p>
        </section>
      )}
    </SingletonPage>
  );
}
