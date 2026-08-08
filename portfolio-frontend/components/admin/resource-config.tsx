import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatMonthYear, slugify } from '@/lib/utils';
import type { FieldDef, FormValues } from './fields';

/**
 * Every dashboard resource described in one place: the fields its form shows,
 * the columns its table renders, and the defaults for a new row.
 *
 * Adding a resource means adding an entry here and a four-line page — not a
 * new table component and a new form component.
 */
export interface ColumnDef {
  key: string;
  label: string;
  /** Optional custom cell. Falls back to the raw value as a string. */
  render?: (row: FormValues) => ReactNode;
  className?: string;
}

export interface ResourceConfig {
  /** API path segment — /api/{resource}. */
  resource: string;
  singular: string;
  plural: string;
  description: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  defaults: FormValues;
  /** Label shown in the delete prompt and toasts. */
  labelOf: (row: FormValues) => string;
  /** Derive fields from others just before saving, e.g. slug from title. */
  beforeSave?: (values: FormValues) => FormValues;
}

const truncate = (s: unknown, n = 62) => {
  const str = String(s ?? '');
  return str.length > n ? `${str.slice(0, n).trimEnd()}…` : str;
};

const tagCell = (row: FormValues, key: string, max = 3) => {
  const tags = (row[key] as string[]) ?? [];
  if (!tags.length) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {tags.slice(0, max).map((t) => (
        <Badge key={t}>{t}</Badge>
      ))}
      {tags.length > max && <Badge variant="outline">+{tags.length - max}</Badge>}
    </div>
  );
};

/* -------------------------------------------------------------------------- */

export const PROJECTS: ResourceConfig = {
  resource: 'projects',
  singular: 'Project',
  plural: 'Projects',
  description: 'Case studies shown on the home page and the projects index.',
  labelOf: (r) => String(r.title ?? 'this project'),
  beforeSave: (v) => ({
    ...v,
    // A blank slug is derived from the title so the URL is never broken.
    slug: String(v.slug || '').trim() || slugify(String(v.title ?? '')),
  }),
  defaults: {
    title: '',
    slug: '',
    description: '',
    content: '',
    techStack: [],
    images: [],
    githubUrl: '',
    liveUrl: '',
    category: '',
    year: String(new Date().getFullYear()),
    status: 'Shipped',
    featured: false,
    order: 0,
  },
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, placeholder: 'WorkHive' },
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      placeholder: 'workhive',
      help: 'Leave blank to generate from the title.',
    },
    {
      name: 'description',
      label: 'Short description',
      type: 'textarea',
      required: true,
      span: 2,
      placeholder: 'One or two sentences — used on cards and as the meta description.',
    },
    { name: 'category', label: 'Category', type: 'text', placeholder: 'Full-Stack' },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: ['Shipped', 'In progress', 'Archived'],
    },
    { name: 'year', label: 'Year', type: 'text', placeholder: '2025' },
    { name: 'order', label: 'Order', type: 'number', min: 0, help: 'Lower numbers come first.' },
    { name: 'techStack', label: 'Tech stack', type: 'tags', span: 2, placeholder: 'React, Express…' },
    {
      name: 'images',
      label: 'Image URLs',
      type: 'tags',
      span: 2,
      placeholder: 'https://res.cloudinary.com/…',
      help: 'The first image is used as the cover and the OG image.',
    },
    { name: 'githubUrl', label: 'GitHub URL', type: 'url', placeholder: 'https://github.com/…' },
    { name: 'liveUrl', label: 'Live URL', type: 'url', placeholder: 'https://…' },
    { name: 'featured', label: 'Featured on home', type: 'switch' },
    {
      name: 'content',
      label: 'Case study (markdown)',
      type: 'markdown',
      span: 2,
      placeholder: '## The problem\n\n…',
      help: 'Supports headings, lists, links, bold, and fenced code blocks.',
    },
  ],
  columns: [
    { key: 'title', label: 'Title', render: (r) => <span className="font-medium">{String(r.title)}</span> },
    { key: 'techStack', label: 'Stack', render: (r) => tagCell(r, 'techStack') },
    {
      key: 'featured',
      label: 'Featured',
      render: (r) =>
        r.featured ? <Badge variant="signal">★ Yes</Badge> : <span className="text-muted-foreground">No</span>,
    },
    { key: 'order', label: 'Order', className: 'tabular-nums' },
  ],
};

export const SKILLS: ResourceConfig = {
  resource: 'skills',
  singular: 'Skill',
  plural: 'Skills',
  description: 'Grouped by category on the home and about pages.',
  labelOf: (r) => String(r.name ?? 'this skill'),
  defaults: { name: '', category: 'Frontend', proficiency: 70, icon: '', order: 0 },
  fields: [
    { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'React' },
    {
      name: 'category',
      label: 'Category',
      type: 'select',
      required: true,
      options: ['Languages', 'Frontend', 'Backend', 'Database', 'Tools', 'Other'],
    },
    {
      name: 'proficiency',
      label: 'Proficiency',
      type: 'number',
      min: 0,
      max: 100,
      help: '0–100. Drawn as a hairline meter.',
    },
    { name: 'order', label: 'Order', type: 'number', min: 0 },
  ],
  columns: [
    { key: 'name', label: 'Name', render: (r) => <span className="font-medium">{String(r.name)}</span> },
    { key: 'category', label: 'Category', render: (r) => <Badge>{String(r.category)}</Badge> },
    {
      key: 'proficiency',
      label: 'Level',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="h-px w-20 bg-border">
            <div className="h-px bg-signal" style={{ width: `${Number(r.proficiency) || 0}%` }} />
          </div>
          <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
            {String(r.proficiency)}
          </span>
        </div>
      ),
    },
    { key: 'order', label: 'Order', className: 'tabular-nums' },
  ],
};

export const EXPERIENCE: ResourceConfig = {
  resource: 'experience',
  singular: 'Role',
  plural: 'Experience',
  description: 'Work history shown on the home and about pages.',
  labelOf: (r) => `${r.role} at ${r.company}`,
  defaults: {
    role: '',
    company: '',
    startDate: '',
    endDate: null,
    location: '',
    description: '',
    order: 0,
  },
  fields: [
    { name: 'role', label: 'Role', type: 'text', required: true, placeholder: 'Full-Stack Developer' },
    { name: 'company', label: 'Company', type: 'text', required: true },
    { name: 'startDate', label: 'Start date', type: 'date', required: true },
    { name: 'endDate', label: 'End date', type: 'date', help: 'Leave blank for “Present”.' },
    { name: 'location', label: 'Location', type: 'text', placeholder: 'Dhaka · Remote' },
    { name: 'order', label: 'Order', type: 'number', min: 0 },
    { name: 'description', label: 'Description', type: 'textarea', span: 2 },
  ],
  columns: [
    { key: 'role', label: 'Role', render: (r) => <span className="font-medium">{String(r.role)}</span> },
    { key: 'company', label: 'Company' },
    {
      key: 'startDate',
      label: 'Period',
      render: (r) => (
        <span className="font-mono text-[0.6875rem] uppercase text-muted-foreground">
          {formatMonthYear(r.startDate as string)} — {formatMonthYear(r.endDate as string | null)}
        </span>
      ),
    },
  ],
};

export const EDUCATION: ResourceConfig = {
  resource: 'education',
  singular: 'Qualification',
  plural: 'Education',
  description: 'Degrees and study, shown beside experience.',
  labelOf: (r) => String(r.degree ?? 'this entry'),
  defaults: { degree: '', institution: '', startDate: '', endDate: null, grade: '', order: 0 },
  fields: [
    { name: 'degree', label: 'Degree', type: 'text', required: true, span: 2 },
    { name: 'institution', label: 'Institution', type: 'text', required: true, span: 2 },
    { name: 'startDate', label: 'Start date', type: 'date', required: true },
    { name: 'endDate', label: 'End date', type: 'date', help: 'Leave blank if ongoing.' },
    { name: 'grade', label: 'Grade', type: 'text', placeholder: 'CGPA 3.7' },
    { name: 'order', label: 'Order', type: 'number', min: 0 },
  ],
  columns: [
    { key: 'degree', label: 'Degree', render: (r) => <span className="font-medium">{String(r.degree)}</span> },
    { key: 'institution', label: 'Institution' },
    {
      key: 'startDate',
      label: 'Period',
      render: (r) => (
        <span className="font-mono text-[0.6875rem] uppercase text-muted-foreground">
          {formatMonthYear(r.startDate as string)} — {formatMonthYear(r.endDate as string | null)}
        </span>
      ),
    },
  ],
};

export const CERTIFICATIONS: ResourceConfig = {
  resource: 'certifications',
  singular: 'Certification',
  plural: 'Certifications',
  description: 'Credentials listed on the about page.',
  labelOf: (r) => String(r.name ?? 'this certification'),
  defaults: { name: '', issuer: '', issueDate: '', credentialUrl: '', order: 0 },
  fields: [
    { name: 'name', label: 'Name', type: 'text', required: true, span: 2 },
    { name: 'issuer', label: 'Issuer', type: 'text', required: true },
    { name: 'issueDate', label: 'Issue date', type: 'date', required: true },
    { name: 'credentialUrl', label: 'Credential URL', type: 'url', span: 2 },
    { name: 'order', label: 'Order', type: 'number', min: 0 },
  ],
  columns: [
    { key: 'name', label: 'Name', render: (r) => <span className="font-medium">{String(r.name)}</span> },
    { key: 'issuer', label: 'Issuer' },
    {
      key: 'issueDate',
      label: 'Issued',
      render: (r) => (
        <span className="font-mono text-[0.6875rem] uppercase text-muted-foreground">
          {formatMonthYear(r.issueDate as string)}
        </span>
      ),
    },
  ],
};

export const SOCIAL: ResourceConfig = {
  resource: 'social',
  singular: 'Link',
  plural: 'Social links',
  description: 'Shown in the hero, the footer, and on the contact page.',
  labelOf: (r) => String(r.platform ?? 'this link'),
  defaults: { platform: '', url: '', icon: 'website', order: 0 },
  fields: [
    { name: 'platform', label: 'Platform', type: 'text', required: true, placeholder: 'GitHub' },
    {
      name: 'icon',
      label: 'Icon',
      type: 'select',
      required: true,
      options: [
        'github',
        'linkedin',
        'mail',
        'whatsapp',
        'twitter',
        'instagram',
        'facebook',
        'website',
      ],
    },
    { name: 'url', label: 'URL', type: 'url', required: true, span: 2 },
    { name: 'order', label: 'Order', type: 'number', min: 0 },
  ],
  columns: [
    { key: 'platform', label: 'Platform', render: (r) => <span className="font-medium">{String(r.platform)}</span> },
    {
      key: 'url',
      label: 'URL',
      render: (r) => (
        <span className="font-mono text-[0.75rem] text-muted-foreground">{truncate(r.url, 44)}</span>
      ),
    },
    { key: 'order', label: 'Order', className: 'tabular-nums' },
  ],
};

/** Every list resource, in sidebar order. */
export const RESOURCES = {
  projects: PROJECTS,
  skills: SKILLS,
  experience: EXPERIENCE,
  education: EDUCATION,
  certifications: CERTIFICATIONS,
  social: SOCIAL,
} as const;
