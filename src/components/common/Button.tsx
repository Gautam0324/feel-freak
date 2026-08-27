import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'accent';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = '',
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    // Base classes: standardized 12px border radius, font hierarchy, transitions, active state
    const baseClasses =
      'inline-flex items-center justify-center font-bold font-mono uppercase tracking-wider rounded-xl transition-all duration-200 cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98]';

    // Size variants
    const sizeClasses = {
      xs: 'px-2.5 py-1 text-[10px] gap-1',
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2 text-xs sm:text-sm gap-2',
      lg: 'px-6 py-2.5 text-sm sm:text-base gap-2.5',
    }[size];

    // Color & Style variants
    const variantClasses = {
      primary:
        'bg-[#F4B94D] hover:bg-[#e5aa3d] text-black shadow-sm hover:shadow border border-[#F4B94D] focus:ring-[#F4B94D]/40 font-bold',
      secondary:
        'border border-[var(--color-border)] text-[var(--color-text-primary)] bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] focus:ring-neutral-500/20 shadow-sm',
      outline:
        'border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] focus:ring-neutral-500/20 bg-transparent',
      ghost:
        'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] focus:ring-neutral-500/20 bg-transparent border border-transparent',
      danger:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-sm border border-rose-600 focus:ring-rose-500/40',
      success:
        'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm border border-emerald-600 focus:ring-emerald-500/40',
      accent:
        'bg-[#F4B94D] hover:bg-[#e5aa3d] text-black shadow-sm border border-[#F4B94D] font-black focus:ring-[#F4B94D]/40',
    }[variant];

    const widthClass = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
