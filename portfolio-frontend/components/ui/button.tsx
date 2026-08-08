import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Pill button. The default is the cyan accent; everything else is a bordered
 * surface, so only one control in a group ever competes for attention.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold transition-all duration-200 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-signal text-primary-foreground hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]',
        outline:
          'border border-white/10 bg-surface text-foreground hover:border-signal/40 hover:text-signal',
        ghost: 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground',
        signal: 'bg-signal text-primary-foreground hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/85',
        link: 'text-signal underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-[0.8125rem]',
        default: 'h-10 px-5',
        lg: 'h-12 px-7 text-[0.9375rem]',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
