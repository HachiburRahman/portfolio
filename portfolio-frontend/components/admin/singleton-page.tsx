'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { EntityForm } from './entity-form';
import { AdminPageHeader } from './page-header';
import type { FieldDef, FormValues } from './fields';

/**
 * Editor for a singleton document — About and Resume (Section 08).
 *
 * There is no table and no create/delete: one document exists and is edited in
 * place, so the form is the whole page.
 */
export function SingletonPage({
  title,
  description,
  fields,
  load,
  save,
  children,
}: {
  title: string;
  description: string;
  fields: FieldDef[];
  load: () => Promise<FormValues>;
  save: (values: FormValues) => Promise<unknown>;
  /** Optional extra content rendered below the form, e.g. a live preview. */
  children?: (values: FormValues) => React.ReactNode;
}) {
  const [values, setValues] = React.useState<FormValues | null>(null);

  const refresh = React.useCallback(async () => {
    try {
      setValues(await load());
    } catch (err) {
      toast.error('Could not load', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }, [load]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleSave(next: FormValues) {
    try {
      await save(next);
      await refresh();
      toast.success(`${title} saved`);
    } catch (err) {
      toast.error('Could not save', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  if (!values) {
    return (
      <div className="flex items-center gap-2.5 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading…
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader title={title} description={description} />
      <EntityForm
        fields={fields}
        initial={values}
        submitLabel="Save changes"
        onSubmit={handleSave}
      />
      {children?.(values)}
    </>
  );
}
