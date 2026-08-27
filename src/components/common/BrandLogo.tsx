import React from 'react';

export type LogoVariant = 'full' | 'icon' | 'wordmark' | 'badge';
export type LogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface BrandLogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  color?: string; // e.g. '#b92b27', '#f59e0b', '#ffffff', '#111827', or 'currentColor'
  className?: string;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  size = 'md',
  color = 'currentColor',
  className = '',
  showTagline = false,
}) => {
  // Dimensions & Typography mapping
  const config = {
    xs: { iconSize: 18, textClass: 'text-sm', taglineClass: 'text-[7px]', gap: 'gap-1.5', badgePadding: 'p-1.5' },
    sm: { iconSize: 22, textClass: 'text-base', taglineClass: 'text-[8px]', gap: 'gap-2', badgePadding: 'p-2' },
    md: { iconSize: 28, textClass: 'text-lg sm:text-xl', taglineClass: 'text-[9px]', gap: 'gap-2.5', badgePadding: 'p-2.5' },
    lg: { iconSize: 38, textClass: 'text-2xl sm:text-3xl', taglineClass: 'text-[10px]', gap: 'gap-3', badgePadding: 'p-3.5' },
    xl: { iconSize: 52, textClass: 'text-4xl sm:text-5xl', taglineClass: 'text-xs', gap: 'gap-4', badgePadding: 'p-5' },
  }[size];

  // Pure single-color SVG emblem: Sharp Conviction Flame with Clash Core & Dual Notches
  const Emblem = (
    <svg
      width={config.iconSize}
      height={config.iconSize}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-200 group-hover:scale-105"
      aria-label="FeelFreak Logo Emblem"
    >
      {/* Outer Flame Contour */}
      <path
        d="M20 3C20 3 9 13.5 9 24C9 30.5 13.8 37 20 37C26.2 37 31 30.5 31 24C31 13.5 20 3 20 3Z"
        fill={color}
        fillOpacity="0.15"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner Clashing Lightning Blade (Solid Single Color) */}
      <path
        d="M22 10L14 22H21L18 31L26 19H19L22 10Z"
        fill={color}
      />
    </svg>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        {Emblem}
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div 
        className={`inline-flex items-center justify-center rounded-2xl border transition-all ${config.badgePadding} ${className}`}
        style={{
          borderColor: color === 'currentColor' ? 'var(--color-border)' : `${color}40`,
          backgroundColor: color === 'currentColor' ? 'var(--color-surface)' : `${color}10`,
        }}
      >
        {Emblem}
      </div>
    );
  }

  if (variant === 'wordmark') {
    return (
      <div className={`inline-flex flex-col select-none ${className}`}>
        <span
          className={`font-black font-mono tracking-tight uppercase leading-none ${config.textClass}`}
          style={{ color }}
        >
          <span className="font-medium tracking-normal opacity-90">FEEL</span>
          <span className="font-black tracking-tighter ml-0.5">FREAK</span>
        </span>
        {showTagline && (
          <span
            className={`${config.taglineClass} font-mono tracking-widest uppercase opacity-70 mt-1`}
            style={{ color }}
          >
            High-Conviction Arena
          </span>
        )}
      </div>
    );
  }

  // Full Variant (Emblem + Wordmark)
  return (
    <div className={`group inline-flex items-center select-none ${config.gap} ${className}`}>
      {Emblem}
      <div className="flex flex-col justify-center">
        <span
          className={`font-black font-mono tracking-tight uppercase leading-none flex items-center ${config.textClass}`}
          style={{ color }}
        >
          <span className="font-semibold tracking-normal opacity-90">FEEL</span>
          <span className="font-black tracking-tighter ml-0.5">FREAK</span>
        </span>
        {showTagline && (
          <span
            className={`${config.taglineClass} font-mono tracking-widest uppercase opacity-60 mt-1 leading-none`}
            style={{ color }}
          >
            Debate Platform
          </span>
        )}
      </div>
    </div>
  );
};
