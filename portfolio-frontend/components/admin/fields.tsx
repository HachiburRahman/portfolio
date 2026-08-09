'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { UploadField } from './upload-field';

/**
 * Field definitions used by EntityForm.
 *
 * Every resource in the dashboard describes itself as a list of these, which
 * is why there is one form component rather than ten near-identical ones.
 */
export type FieldType =
  | 'text'
  | 'url'
  | 'textarea'
  | 'markdown'
  | 'number'
  | 'date'
  | 'switch'
  | 'tags'
  | 'list'
  | 'select'
  /** One uploaded image. Value is a single path string. */
  | 'image'
  /** Many uploaded images, ordered — the first is the cover. Value is string[]. */
  | 'images'
  /** One uploaded PDF. Value is a single path string. */
  | 'file';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  help?: string;
  options?: string[];
  /** Width inside the form's two-column grid. */
  span?: 1 | 2;
  min?: number;
  max?: number;
}

export type FormValues = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Chips input — used for techStack and highlights                            */
/* -------------------------------------------------------------------------- */

function TagsInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = React.useState('');

  const commit = React.useCallback(
    (raw: string) => {
      const next = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        // Case-insensitive de-dupe so "React" and "react" don't both land.
        .filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));
      if (next.length) onChange([...value, ...next]);
      setDraft('');
    },
    [value, onChange],
  );

  return (
    <div>
      <div
        className={cn(
          'flex min-h-10 flex-wrap items-center gap-1.5 rounded-sm border border-input px-2 py-1.5',
          'focus-within:border-foreground',
        )}
      >
        {value.map((tag) => (
          <Badge key={tag} className="gap-1 pr-1">
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              aria-label={`Remove ${tag}`}
              className="rounded-sm p-0.5 transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}

        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              commit(draft);
            } else if (e.key === 'Backspace' && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft && commit(draft)}
          placeholder={value.length ? '' : placeholder}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted-foreground/70"
        />
      </div>
      <p className="mt-1.5 text-[0.75rem] text-muted-foreground">
        Press Enter or comma to add. Backspace removes the last one.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Multi-line list — one item per line, e.g. About → longBio paragraphs        */
/* -------------------------------------------------------------------------- */

function ListInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <Textarea
        id={id}
        rows={7}
        value={value.join('\n\n')}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(
            e.target.value
              .split(/\n{2,}/)
              .map((s) => s.trim())
              .filter(Boolean),
          )
        }
      />
      <p className="mt-1.5 text-[0.75rem] text-muted-foreground">
        Separate entries with a blank line. Currently {value.length}.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Field renderer                                                             */
/* -------------------------------------------------------------------------- */

export function Field({
  def,
  value,
  onChange,
  error,
}: {
  def: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  error?: string;
}) {
  const id = `field-${def.name}`;
  const describedBy = error ? `${id}-error` : def.help ? `${id}-help` : undefined;

  const control = () => {
    switch (def.type) {
      case 'textarea':
        return (
          <Textarea
            id={id}
            rows={4}
            value={(value as string) ?? ''}
            placeholder={def.placeholder}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        );

      case 'markdown':
        return (
          <Textarea
            id={id}
            rows={14}
            value={(value as string) ?? ''}
            placeholder={def.placeholder}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className="font-mono text-[0.8125rem] leading-relaxed"
          />
        );

      case 'switch':
        return (
          <div className="flex h-10 items-center">
            <Switch
              id={id}
              checked={Boolean(value)}
              onCheckedChange={(c) => onChange(c)}
              aria-describedby={describedBy}
            />
          </div>
        );

      case 'images':
        return (
          <UploadField
            id={id}
            multiple
            accept="image"
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={onChange}
            describedBy={describedBy}
            invalid={!!error}
          />
        );

      case 'image':
      case 'file':
        return (
          <UploadField
            id={id}
            accept={def.type === 'file' ? 'document' : 'image'}
            value={typeof value === 'string' ? value : ''}
            onChange={onChange}
            describedBy={describedBy}
            invalid={!!error}
          />
        );

      case 'tags':
        return (
          <TagsInput
            id={id}
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={onChange}
            placeholder={def.placeholder}
          />
        );

      case 'list':
        return (
          <ListInput
            id={id}
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={onChange}
            placeholder={def.placeholder}
          />
        );

      case 'select':
        return (
          <select
            id={id}
            value={(value as string) ?? ''}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 w-full rounded-sm border border-input bg-transparent px-3 text-sm transition-colors focus:border-foreground focus:outline-none"
          >
            <option value="">—</option>
            {def.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );

      case 'number':
        return (
          <Input
            id={id}
            type="number"
            min={def.min}
            max={def.max}
            value={value === undefined || value === null ? '' : String(value)}
            placeholder={def.placeholder}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          />
        );

      case 'date':
        return (
          <Input
            id={id}
            type="date"
            // <input type="date"> only accepts yyyy-MM-dd, so trim any ISO time.
            value={typeof value === 'string' ? value.slice(0, 10) : ''}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value || null)}
          />
        );

      default:
        return (
          <Input
            id={id}
            type={def.type === 'url' ? 'url' : 'text'}
            value={(value as string) ?? ''}
            placeholder={def.placeholder}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div className={cn('space-y-2', def.span === 2 && 'sm:col-span-2')}>
      <Label htmlFor={id}>
        {def.label}
        {def.required && <span className="ml-1 text-signal">*</span>}
      </Label>

      {control()}

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[0.8125rem] text-destructive">
          {error}
        </p>
      ) : def.help ? (
        <p id={`${id}-help`} className="text-[0.75rem] text-muted-foreground">
          {def.help}
        </p>
      ) : null}
    </div>
  );
}
