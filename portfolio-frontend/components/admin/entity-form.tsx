'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Field, type FieldDef, type FormValues } from './fields';

/**
 * One form for every resource — driven by a list of FieldDefs (Section 13).
 *
 * Validation is intentionally minimal here (required + number range). The API
 * validates properly at its own boundary with Zod/express-validator; this is
 * just fast feedback so the dialog does not round-trip for an empty title.
 */
export function EntityForm({
  fields,
  initial,
  submitLabel = 'Save',
  onSubmit,
  onCancel,
}: {
  fields: FieldDef[];
  initial: FormValues;
  submitLabel?: string;
  onSubmit: (values: FormValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const [values, setValues] = React.useState<FormValues>(initial);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  // Reopening the dialog on a different row must reset the form.
  React.useEffect(() => setValues(initial), [initial]);

  const set = (name: string) => (v: unknown) => {
    setValues((prev) => ({ ...prev, [name]: v }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
  };

  function validate(): boolean {
    const next: Record<string, string> = {};

    for (const f of fields) {
      const v = values[f.name];

      if (f.required) {
        const empty =
          v === undefined ||
          v === null ||
          (typeof v === 'string' && !v.trim()) ||
          (Array.isArray(v) && v.length === 0);
        if (empty) {
          next[f.name] = `${f.label} is required.`;
          continue;
        }
      }

      if (f.type === 'number' && v !== '' && v !== undefined && v !== null) {
        const n = Number(v);
        if (Number.isNaN(n)) next[f.name] = 'Enter a number.';
        else if (f.min !== undefined && n < f.min) next[f.name] = `Minimum is ${f.min}.`;
        else if (f.max !== undefined && n > f.max) next[f.name] = `Maximum is ${f.max}.`;
      }

      if (f.type === 'url' && typeof v === 'string' && v.trim()) {
        const ok = /^(https?:\/\/|mailto:|\/)/i.test(v.trim());
        if (!ok) next[f.name] = 'Use a full URL starting with https://';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await onSubmit(values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <Field
            key={f.name}
            def={f}
            value={values[f.name]}
            onChange={set(f.name)}
            error={errors[f.name]}
          />
        ))}
      </div>

      <DialogFooter className="pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" />}
          {saving ? 'Saving' : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
