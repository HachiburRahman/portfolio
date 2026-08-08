'use client';

import * as React from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createItem, deleteItem, listItems, updateItem } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EntityForm } from './entity-form';
import { DeleteDialog } from './delete-dialog';
import type { ResourceConfig } from './resource-config';
import type { FormValues } from './fields';
import { AdminPageHeader } from './page-header';

/**
 * The generic resource screen — Section 13.
 *
 * Loads a collection, renders it as a table, and exposes + New, edit, and
 * delete. All ten dashboard pages are this component with a different config.
 */
export function ResourcePage({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = React.useState<FormValues[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [editing, setEditing] = React.useState<FormValues | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [deleting, setDeleting] = React.useState<FormValues | null>(null);

  const load = React.useCallback(async () => {
    try {
      const data = await listItems<FormValues>(config.resource);
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(`Could not load ${config.plural.toLowerCase()}`, {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [config.resource, config.plural]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(values: FormValues) {
    const payload = config.beforeSave ? config.beforeSave(values) : values;
    try {
      await createItem(config.resource, payload);
      setCreating(false);
      await load();
      toast.success(`${config.singular} created`, { description: config.labelOf(payload) });
    } catch (err) {
      toast.error('Could not save', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function handleUpdate(values: FormValues) {
    const payload = config.beforeSave ? config.beforeSave(values) : values;
    try {
      await updateItem(config.resource, String(values._id), payload);
      setEditing(null);
      await load();
      toast.success(`${config.singular} updated`, { description: config.labelOf(payload) });
    } catch (err) {
      toast.error('Could not save', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    const label = config.labelOf(deleting);
    try {
      await deleteItem(config.resource, String(deleting._id));
      await load();
      toast.success(`${config.singular} deleted`, { description: label });
    } catch (err) {
      toast.error('Could not delete', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  return (
    <>
      <AdminPageHeader
        title={config.plural}
        description={config.description}
        count={loading ? undefined : rows.length}
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            New {config.singular.toLowerCase()}
          </Button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2.5 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading {config.plural.toLowerCase()}…
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-md border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">
            No {config.plural.toLowerCase()} yet.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setCreating(true)}>
            <Plus />
            Add the first one
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {config.columns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
              ))}
              <TableHead className="w-24 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((row) => (
              <TableRow key={String(row._id)}>
                {config.columns.map((col) => (
                  <TableCell key={col.key} className={col.className}>
                    {col.render ? (
                      col.render(row)
                    ) : (
                      <span>{String(row[col.key] ?? '—')}</span>
                    )}
                  </TableCell>
                ))}

                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(row)}
                      aria-label={`Edit ${config.labelOf(row)}`}
                      className="rounded-sm p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(row)}
                      aria-label={`Delete ${config.labelOf(row)}`}
                      className="rounded-sm p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* ---- Create --------------------------------------------------- */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New {config.singular.toLowerCase()}</DialogTitle>
            <DialogDescription>{config.description}</DialogDescription>
          </DialogHeader>
          <EntityForm
            fields={config.fields}
            initial={config.defaults}
            submitLabel="Create"
            onSubmit={handleCreate}
            onCancel={() => setCreating(false)}
          />
        </DialogContent>
      </Dialog>

      {/* ---- Edit ----------------------------------------------------- */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit {config.singular.toLowerCase()}</DialogTitle>
            <DialogDescription>{editing ? config.labelOf(editing) : ''}</DialogDescription>
          </DialogHeader>
          {editing && (
            <EntityForm
              fields={config.fields}
              // Merge over the defaults so a field added later is not undefined
              // on a document created before it existed.
              initial={{ ...config.defaults, ...editing }}
              submitLabel="Save changes"
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* ---- Delete --------------------------------------------------- */}
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        label={deleting ? config.labelOf(deleting) : ''}
        onConfirm={handleDelete}
      />
    </>
  );
}
