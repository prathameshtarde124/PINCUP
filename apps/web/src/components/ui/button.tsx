import * as React from 'react';
import { cn } from './cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'bg-[#EF623E] text-white hover:bg-[#dc5432] border border-transparent',
      secondary: 'bg-[#18181B] text-[#F8F6F0] hover:bg-[#27272A] border border-[#27272A]',
      outline: 'bg-transparent text-[var(--pc-fg)] hover:bg-[#27272A]/40 border border-[var(--pc-border)]',
      ghost: 'bg-transparent text-[var(--pc-muted)] hover:text-[var(--pc-fg)] hover:bg-[#27272A]/30 border border-transparent',
      danger: 'bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30'
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3 text-xs rounded-lg',
      md: 'h-10 px-4 text-sm rounded-lg',
      lg: 'h-11 px-6 text-sm rounded-xl'
    };
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF623E] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
