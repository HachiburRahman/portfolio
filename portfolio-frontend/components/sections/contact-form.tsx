'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { sendMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

/**
 * Contact form — POSTs to /api/messages, which is the one public write endpoint
 * (Section 12). Validation runs here for fast feedback; the API validates again
 * at its own boundary, because client-side checks are a convenience, not a gate.
 */
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'That name is too long.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  message: z
    .string()
    .trim()
    .min(10, 'A little more detail, please — at least 10 characters.')
    .max(2000, 'Please keep it under 2000 characters.'),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const [sent, setSent] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', message: '' },
  });

  async function onSubmit(values: FormValues) {
    try {
      await sendMessage(values);
      setSent(true);
      reset();
      toast.success('Message sent', {
        description: 'Thanks — I’ll get back to you soon.',
      });
    } catch (err) {
      toast.error('Could not send that', {
        description:
          err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            placeholder="Your name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            {...register('name')}
          />
          {errors.name && (
            <p id="name-error" role="alert" className="text-[0.8125rem] text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="text-[0.8125rem] text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          rows={6}
          placeholder="What are you working on?"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? 'message-error' : undefined}
          {...register('message')}
        />
        {errors.message && (
          <p id="message-error" role="alert" className="text-[0.8125rem] text-destructive">
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              Sending
            </>
          ) : (
            <>
              <Send />
              Send message
            </>
          )}
        </Button>

        {/* Polite live region so screen readers hear the outcome too. */}
        <p aria-live="polite" className="text-[0.8125rem] text-muted-foreground">
          {sent && !isSubmitting ? 'Sent — thanks for reaching out.' : ''}
        </p>
      </div>
    </form>
  );
}
