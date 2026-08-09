'use client';

import { getAbout, updateAbout } from '@/lib/api';
import { SingletonPage } from '@/components/admin/singleton-page';
import type { FieldDef, FormValues } from '@/components/admin/fields';
import type { About } from '@/types';

const FIELDS: FieldDef[] = [
  {
    name: 'headline',
    label: 'Headline',
    type: 'text',
    required: true,
    span: 2,
    placeholder: 'Full-Stack Developer',
    help: 'The large heading on the about page.',
  },
  {
    name: 'bio',
    label: 'Short bio',
    type: 'textarea',
    required: true,
    span: 2,
    help: 'Shown in the hero and as the about intro. Two or three sentences.',
  },
  {
    name: 'image',
    label: 'Profile image',
    type: 'image',
    span: 2,
    help: 'The portrait in the hero and on the about page. Leave empty to fall back to /hachibur.jpg.',
  },
  { name: 'location', label: 'Location', type: 'text', placeholder: 'Dhaka, Bangladesh' },
  {
    name: 'availability',
    label: 'Availability',
    type: 'text',
    placeholder: 'Open to junior roles',
  },
  {
    name: 'highlights',
    label: 'Highlights',
    type: 'tags',
    span: 2,
    placeholder: 'MERN stack, Real-time systems…',
    help: 'The checklist beside the about section.',
  },
  {
    name: 'languages',
    label: 'Languages',
    type: 'tags',
    span: 2,
    placeholder: 'Bengali (Native), English (Professional)…',
    help: 'Listed under the educational background section.',
  },
  {
    name: 'longBio',
    label: 'Full bio paragraphs',
    type: 'list',
    span: 2,
    placeholder: 'One paragraph per block, separated by a blank line.',
    help: 'Only shown on the about page. The first two also appear on the home page.',
  },
];

export default function AdminAboutPage() {
  return (
    <SingletonPage
      title="About"
      description="The bio, portrait, and highlights used across the site."
      fields={FIELDS}
      load={() => getAbout() as Promise<unknown> as Promise<FormValues>}
      save={(v) => updateAbout(v as Partial<About>)}
    />
  );
}
