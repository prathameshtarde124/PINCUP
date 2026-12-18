import * as React from 'react';
import { cn } from './cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'ember' | 'sage' | 'amber' | 'outline';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-[#18181B] text-[#A1A1AA] border-[#27272A]',
    ember: 'bg-[#EF623E]/15 text-[#EF623E] border-[#EF623E]/30',
    sage: 'bg-[#A9C5A0]/15 text-[#A9C5A0] border-[#A9C5A0]/30',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    outline: 'bg-transparent text-[var(--pc-muted)] border-[var(--pc-border)]'
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
