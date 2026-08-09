'use client';

import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  ImageOff,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { mediaUrl, uploadFiles } from '@/lib/api';
import { cn } from '@/lib/utils';

/**
 * File upload control — drag a file in, or click to pick.
 *
 * Replaces the paste-a-URL inputs the dashboard used to have. Files go to the
 * API, which stores the bytes in Atlas and returns `/api/uploads/<id>`; that
 * relative path is what lands on the document. Nothing here ever holds a blob
 * URL in the saved value, so a half-finished upload cannot be saved.
 */

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_FILES = 12;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const DOCUMENT_TYPES = ['application/pdf'];

const prettySize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Filename shown under a stored path, when the original name is long gone. */
const basename = (url: string) => url.split('/').pop() || url;

export function UploadField({
  id,
  value,
  onChange,
  multiple = false,
  accept = 'image',
  describedBy,
  invalid,
}: {
  id: string;
  /** `string[]` when multiple, `string` otherwise. */
  value: string[] | string;
  onChange: (next: string[] | string) => void;
  multiple?: boolean;
  accept?: 'image' | 'document';
  describedBy?: string;
  invalid?: boolean;
}) {
  const [busy, setBusy] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isImage = accept === 'image';
  const allowed = isImage ? IMAGE_TYPES : DOCUMENT_TYPES;
  const items = React.useMemo(
    () => (multiple ? ((value as string[]) ?? []) : value ? [value as string] : []),
    [multiple, value],
  );

  const commit = React.useCallback(
    (next: string[]) => onChange(multiple ? next : (next[0] ?? '')),
    [multiple, onChange],
  );

  /**
   * Reject the obvious failures in the browser. An 8MB limit enforced only on
   * the server means uploading 30MB over a slow connection just to be told no.
   */
  const screen = React.useCallback(
    (files: File[]) => {
      const ok: File[] = [];
      for (const file of files) {
        if (!allowed.includes(file.type)) {
          toast.error(`${file.name} is not supported`, {
            description: isImage ? 'Use PNG, JPEG, WebP, GIF, or AVIF.' : 'Use a PDF.',
          });
        } else if (file.size > MAX_BYTES) {
          toast.error(`${file.name} is too large`, {
            description: `${prettySize(file.size)} — the limit is 8 MB.`,
          });
        } else {
          ok.push(file);
        }
      }
      return ok;
    },
    [allowed, isImage],
  );

  const handleFiles = React.useCallback(
    async (picked: FileList | null) => {
      const chosen = screen(Array.from(picked ?? []));
      if (!chosen.length) return;

      // Single-value fields take the last file dropped, not a silent first-wins.
      const batch = multiple ? chosen.slice(0, MAX_FILES) : chosen.slice(-1);
      if (multiple && chosen.length > MAX_FILES) {
        toast.warning(`Only the first ${MAX_FILES} files were uploaded.`);
      }

      setBusy(true);
      try {
        const uploaded = await uploadFiles(batch);
        commit(multiple ? [...items, ...uploaded.map((u) => u.url)] : [uploaded[0].url]);
        toast.success(uploaded.length === 1 ? 'File uploaded' : `${uploaded.length} files uploaded`);
      } catch (err) {
        toast.error('Upload failed', {
          description: err instanceof Error ? err.message : undefined,
        });
      } finally {
        setBusy(false);
        // Let the same file be picked again after a failure or a removal.
        if (inputRef.current) inputRef.current.value = '';
      }
    },
    [commit, items, multiple, screen],
  );

  const removeAt = (i: number) => commit(items.filter((_, n) => n !== i));

  /** Reordering is what picks the cover image, so it earns real controls. */
  const moveTo = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commit(next);
  };

  return (
    <div className="space-y-3">
      {/* ---- Drop zone ---------------------------------------------------- */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          'relative rounded-sm border border-dashed border-input transition-colors',
          dragging && 'border-signal bg-signal/[0.04]',
          invalid && 'border-destructive',
          busy && 'opacity-60',
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple={multiple}
          accept={allowed.join(',')}
          disabled={busy}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          onChange={(e) => void handleFiles(e.target.files)}
          className="absolute inset-0 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />

        <div className="pointer-events-none flex flex-col items-center gap-2 px-4 py-7 text-center">
          {busy ? (
            <Loader2 className="size-5 animate-spin text-signal" />
          ) : (
            <UploadCloud className={cn('size-5', dragging ? 'text-signal' : 'text-muted-foreground')} />
          )}

          <p className="text-sm">
            {busy ? (
              'Uploading…'
            ) : (
              <>
                <span className="font-medium text-foreground">Click to choose</span>
                <span className="text-muted-foreground"> or drag {multiple ? 'files' : 'a file'} here</span>
              </>
            )}
          </p>

          <p className="font-mono text-[0.6875rem] uppercase tracking-wide text-muted-foreground">
            {isImage ? 'PNG · JPEG · WebP · GIF · AVIF' : 'PDF'} · max 8 MB
            {multiple && ` · up to ${MAX_FILES}`}
          </p>
        </div>
      </div>

      {/* ---- What is already attached ------------------------------------- */}
      {items.length > 0 &&
        (isImage ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((src, i) => (
              <li
                key={`${src}-${i}`}
                className="group relative overflow-hidden rounded-sm border border-border bg-elevated"
              >
                <Thumb src={src} />

                {multiple && i === 0 && (
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-sm bg-background/85 px-1.5 py-0.5 font-mono text-[0.625rem] uppercase text-signal backdrop-blur">
                    <Star className="size-2.5 fill-current" />
                    Cover
                  </span>
                )}

                <div className="flex items-center justify-between gap-1 border-t border-border px-1.5 py-1.5">
                  {multiple ? (
                    <div className="flex gap-0.5">
                      <IconButton
                        label={`Move image ${i + 1} earlier`}
                        onClick={() => moveTo(i, i - 1)}
                        disabled={i === 0}
                      >
                        <ArrowLeft className="size-3.5" />
                      </IconButton>
                      <IconButton
                        label={`Move image ${i + 1} later`}
                        onClick={() => moveTo(i, i + 1)}
                        disabled={i === items.length - 1}
                      >
                        <ArrowRight className="size-3.5" />
                      </IconButton>
                    </div>
                  ) : (
                    <span className="truncate px-1 font-mono text-[0.625rem] text-muted-foreground">
                      {basename(src)}
                    </span>
                  )}

                  <IconButton label={`Remove image ${i + 1}`} onClick={() => removeAt(i)} destructive>
                    <Trash2 className="size-3.5" />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center gap-3 rounded-sm border border-border px-3 py-2.5">
            <FileText className="size-4 shrink-0 text-signal" />
            <a
              href={mediaUrl(items[0])}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate font-mono text-[0.75rem] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {basename(items[0])}
            </a>
            <IconButton label="Remove file" onClick={() => removeAt(0)} destructive>
              <Trash2 className="size-3.5" />
            </IconButton>
          </div>
        ))}

      {multiple && items.length > 1 && (
        <p className="text-[0.75rem] text-muted-foreground">
          {items.length} images. The first is the cover and the social preview — use the arrows to
          reorder.
        </p>
      )}
    </div>
  );
}

/**
 * A stored path can outlive its file — the upload was deleted, or the value was
 * typed in by hand before this control existed. Showing that plainly beats a
 * browser's broken-image glyph.
 */
function Thumb({ src }: { src: string }) {
  const [failed, setFailed] = React.useState(false);

  // A new src deserves a fresh attempt, otherwise reordering keeps the error.
  React.useEffect(() => setFailed(false), [src]);

  if (failed) {
    return (
      <div className="grid aspect-[4/3] place-items-center gap-1 text-muted-foreground">
        <ImageOff className="size-5" />
        <span className="px-2 text-center text-[0.6875rem]">Image missing</span>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3]">
      {/* Plain <img>: these are admin thumbnails behind a login, so routing
          them through the image optimiser buys nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mediaUrl(src)}
        alt=""
        className="size-full object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  destructive,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'rounded-sm p-1 text-muted-foreground transition-colors',
        'hover:bg-foreground/10 hover:text-foreground',
        'disabled:pointer-events-none disabled:opacity-30',
        destructive && 'hover:bg-destructive/15 hover:text-destructive',
      )}
    >
      {children}
    </button>
  );
}
