'use client';

import * as React from 'react';
import { Check, Loader2, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { deleteMessage, getMessages, markMessageRead } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { AdminPageHeader } from '@/components/admin/page-header';
import type { Message } from '@/types';

type Filter = 'all' | 'unread';

/**
 * Inbox — Section 12/13.
 *
 * Read-only content written by visitors: the admin can mark read and delete,
 * but never edit, which is why this is a bespoke screen rather than a
 * ResourcePage.
 */
export default function AdminMessagesPage() {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<Filter>('all');
  const [deleting, setDeleting] = React.useState<Message | null>(null);

  const load = React.useCallback(async () => {
    try {
      setMessages(await getMessages());
    } catch (err) {
      toast.error('Could not load messages', {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const unreadCount = messages.filter((m) => !m.read).length;
  const shown = filter === 'unread' ? messages.filter((m) => !m.read) : messages;

  async function handleMarkRead(m: Message) {
    try {
      await markMessageRead(m._id);
      await load();
    } catch (err) {
      toast.error('Could not mark read', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMessage(deleting._id);
      await load();
      toast.success('Message deleted');
    } catch (err) {
      toast.error('Could not delete', {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Messages"
        description="Contact form submissions. You can mark them read or delete them — visitors write, you read."
        count={loading ? undefined : messages.length}
        action={
          <div className="flex items-center gap-1 rounded-sm border border-border p-1">
            {(['all', 'unread'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cn(
                  'rounded-sm px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] transition-colors',
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {f === 'all' ? 'All' : `Unread ${unreadCount}`}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2.5 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading inbox…
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-md border border-dashed border-border py-16 text-center">
          <Mail className="mx-auto size-5 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            {filter === 'unread' ? 'Nothing unread.' : 'No messages yet.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((m) => (
            <li
              key={m._id}
              className={cn(
                'rounded-md border p-5 transition-colors',
                m.read ? 'border-border' : 'border-signal/30 bg-signal/[0.03]',
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-medium">{m.name}</p>
                    {!m.read && <Badge variant="signal">New</Badge>}
                  </div>
                  <a
                    href={`mailto:${m.email}`}
                    className="link-underline mt-0.5 inline-block text-[0.8125rem] text-muted-foreground hover:text-foreground"
                  >
                    {m.email}
                  </a>
                </div>

                <time className="font-mono text-label uppercase text-muted-foreground">
                  {formatDateTime(m.createdAt)}
                </time>
              </div>

              <p className="mt-4 max-w-measure whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {m.message}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <a href={`mailto:${m.email}?subject=Re: your message`}>
                    <Reply />
                    Reply
                  </a>
                </Button>

                {!m.read && (
                  <Button variant="ghost" size="sm" onClick={() => handleMarkRead(m)}>
                    <Check />
                    Mark read
                  </Button>
                )}
                {m.read && (
                  <span className="inline-flex items-center gap-1.5 px-2 font-mono text-label uppercase text-muted-foreground">
                    <MailOpen className="size-3.5" />
                    Read
                  </span>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setDeleting(m)}
                >
                  <Trash2 />
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        label={deleting ? `Message from ${deleting.name}` : ''}
        onConfirm={handleDelete}
      />
    </>
  );
}
