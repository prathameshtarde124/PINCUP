import * as React from 'react';
import { cn } from './cn';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] px-3 py-2 text-sm text-[var(--pc-fg)] placeholder:text-[var(--pc-muted)] focus:border-[#EF623E] focus:outline-none',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
