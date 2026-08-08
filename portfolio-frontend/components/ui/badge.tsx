import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-signal/20 bg-signal/10 text-signal',
        outline: 'border-white/10 bg-white/[0.04] text-muted-foreground',
        signal: 'border-signal/30 bg-signal/10 text-signal',
        solid: 'border-transparent bg-signal text-primary-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
